/**
 * Frontend fare calculation utilities
 * Mirrors backend logic for instant feedback
 */

import type { FareBreakdown } from "@shared/types";

const PRICING = {
  BASE_FARE: 2.50,
  DISTANCE_RATE: 1.50,
  TIME_RATE: 0.35,
  TAX_RATE: 0.08,
  MIN_FARE: 5.00,
};

/**
 * Calculate fare breakdown
 */
export function calculateFare(
  distanceKm: number,
  durationMinutes: number,
  surgePricing: number = 1.0
): FareBreakdown {
  const baseFare = PRICING.BASE_FARE;
  const distanceFare = distanceKm * PRICING.DISTANCE_RATE;
  const timeFare = durationMinutes * PRICING.TIME_RATE;

  let subtotal = baseFare + distanceFare + timeFare;
  subtotal = subtotal * surgePricing;
  subtotal = Math.max(subtotal, PRICING.MIN_FARE);

  const tax = Math.round(subtotal * PRICING.TAX_RATE * 100) / 100;
  const totalFare = Math.round((subtotal + tax) * 100) / 100;

  return {
    baseFare: Math.round(baseFare * 100) / 100,
    distanceFare: Math.round(distanceFare * 100) / 100,
    timeFare: Math.round(timeFare * 100) / 100,
    surgePricing,
    subtotal: Math.round(subtotal * 100) / 100,
    tax,
    totalFare,
  };
}

/**
 * Format price for display
 */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/**
 * Estimate ETA in minutes
 */
export function estimateETA(distanceKm: number): number {
  const AVERAGE_SPEED_KMH = 30;
  return Math.ceil((distanceKm / AVERAGE_SPEED_KMH) * 60);
}

/**
 * Format duration as readable string
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

/**
 * Format distance with unit
 */
export function formatDistance(km: number): string {
  return `${km.toFixed(1)} km`;
}
