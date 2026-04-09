/**
 * Ride Matching Service
 * Handles real-time matching of riders with nearby available drivers
 */

import { getActiveDrivers, getRideById, createRideRequest } from "../db";

interface Location {
  latitude: number;
  longitude: number;
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(loc1: Location, loc2: Location): number {
  const R = 6371; // Earth's radius in km
  const dLat = (loc2.latitude - loc1.latitude) * Math.PI / 180;
  const dLon = (loc2.longitude - loc1.longitude) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(loc1.latitude * Math.PI / 180) * Math.cos(loc2.latitude * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

interface DriverWithDistance {
  id: number;
  distance: number;
  userId: number;
  currentLatitude: number | null;
  currentLongitude: number | null;
  isActive: boolean;
  isVerified: boolean;
  averageRating: number;
}

/**
 * Find nearby drivers for a ride request
 * Returns top 3 drivers within the specified radius, sorted by distance
 */
export async function findNearbyDrivers(
  pickupLocation: Location,
  radiusKm: number = 5,
  maxDrivers: number = 3
): Promise<DriverWithDistance[]> {
  const drivers = await getActiveDrivers();

  const driversWithDistance = drivers
    .filter(driver => driver.currentLatitude && driver.currentLongitude)
    .map(driver => ({
      ...driver,
      distance: calculateDistance(pickupLocation, {
        latitude: driver.currentLatitude!,
        longitude: driver.currentLongitude!,
      }),
    }))
    .filter(driver => driver.distance <= radiusKm)
    .sort((a, b) => {
      // Sort by distance first, then by rating
      if (a.distance !== b.distance) {
        return a.distance - b.distance;
      }
      return b.averageRating - a.averageRating;
    })
    .slice(0, maxDrivers);

  return driversWithDistance;
}

/**
 * Match a ride with nearby drivers
 * Sends requests to top 3 drivers with 30-second timeout
 */
export async function matchRideWithDrivers(
  rideId: number,
  pickupLocation: Location,
  radiusKm: number = 5
): Promise<{ success: boolean; driversMatched: number }> {
  try {
    const ride = await getRideById(rideId);
    if (!ride) {
      throw new Error("Ride not found");
    }

    const nearbyDrivers = await findNearbyDrivers(pickupLocation, radiusKm);

    if (nearbyDrivers.length === 0) {
      console.log(`No drivers found within ${radiusKm}km for ride ${rideId}`);
      return { success: false, driversMatched: 0 };
    }

    // Send ride requests to top 3 drivers
    const expiresAt = new Date(Date.now() + 30 * 1000); // 30 seconds from now

    for (const driver of nearbyDrivers) {
      await createRideRequest(rideId, driver.id, expiresAt);
    }

    console.log(`Matched ride ${rideId} with ${nearbyDrivers.length} drivers`);
    return { success: true, driversMatched: nearbyDrivers.length };
  } catch (error) {
    console.error("Error matching ride with drivers:", error);
    return { success: false, driversMatched: 0 };
  }
}

/**
 * Calculate surge pricing multiplier based on demand
 * Simple algorithm: more active rides = higher multiplier
 */
export function calculateSurgePricing(activeRideCount: number): number {
  // Base multiplier is 1.0x
  // For every 5 active rides, increase by 0.2x (up to 3.0x max)
  const multiplier = 1.0 + (Math.floor(activeRideCount / 5) * 0.2);
  return Math.min(multiplier, 3.0);
}

/**
 * Get driver availability score (0-100)
 * Higher score = more likely to accept rides
 * Based on: acceptance rate, rating, response time
 */
export function getDriverAvailabilityScore(driver: any): number {
  let score = 50; // Base score

  // Rating bonus (up to 30 points)
  if (driver.averageRating) {
    score += (driver.averageRating / 5) * 30;
  }

  // Active status bonus (20 points)
  if (driver.isActive) {
    score += 20;
  }

  return Math.min(score, 100);
}
