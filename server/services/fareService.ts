/**
 * Fare Calculation Service
 * Handles transparent pricing calculation for rides
 */

export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgePricing: number;
  subtotal: number;
  tax: number;
  totalFare: number;
}

// Pricing constants
const PRICING = {
  BASE_FARE: 2.50,
  DISTANCE_RATE: 1.50, // per km
  TIME_RATE: 0.35, // per minute
  TAX_RATE: 0.08, // 8% tax
  PLATFORM_FEE_PERCENTAGE: 0.20, // 20% platform fee for drivers
  MIN_FARE: 5.00,
};

/**
 * Calculate fare for a ride
 * @param distanceKm - Distance in kilometers
 * @param durationMinutes - Duration in minutes
 * @param surgePricing - Surge multiplier (default 1.0)
 * @returns Fare breakdown with all components
 */
export function calculateRideFare(
  distanceKm: number,
  durationMinutes: number,
  surgePricing: number = 1.0
): FareBreakdown {
  // Calculate individual components
  const baseFare = PRICING.BASE_FARE;
  const distanceFare = distanceKm * PRICING.DISTANCE_RATE;
  const timeFare = durationMinutes * PRICING.TIME_RATE;

  // Subtotal before surge and tax
  let subtotal = baseFare + distanceFare + timeFare;

  // Apply surge pricing
  subtotal = subtotal * surgePricing;

  // Ensure minimum fare
  subtotal = Math.max(subtotal, PRICING.MIN_FARE);

  // Calculate tax
  const tax = Math.round(subtotal * PRICING.TAX_RATE * 100) / 100;

  // Total fare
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
 * Calculate driver earnings from a ride
 * Deducts platform fee from the fare
 */
export function calculateDriverEarnings(totalFare: number): {
  grossEarnings: number;
  platformFee: number;
  netEarnings: number;
} {
  const platformFee = Math.round(totalFare * PRICING.PLATFORM_FEE_PERCENTAGE * 100) / 100;
  const netEarnings = Math.round((totalFare - platformFee) * 100) / 100;

  return {
    grossEarnings: totalFare,
    platformFee,
    netEarnings,
  };
}

/**
 * Estimate ETA based on distance and typical speed
 * Assumes average speed of 30 km/h in urban areas
 */
export function estimateETA(distanceKm: number): {
  durationMinutes: number;
  durationFormatted: string;
} {
  const AVERAGE_SPEED_KMH = 30;
  const durationMinutes = Math.ceil((distanceKm / AVERAGE_SPEED_KMH) * 60);
  const minutes = durationMinutes % 60;
  const hours = Math.floor(durationMinutes / 60);

  let durationFormatted = "";
  if (hours > 0) {
    durationFormatted += `${hours}h `;
  }
  durationFormatted += `${minutes}m`;

  return { durationMinutes, durationFormatted };
}

/**
 * Format price for display
 */
export function formatPrice(amount: number, currency: string = "USD"): string {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  });
  return formatter.format(amount);
}

/**
 * Get pricing breakdown as human-readable text
 */
export function getPriceBreakdownText(breakdown: FareBreakdown): string {
  return `
Base Fare: ${formatPrice(breakdown.baseFare)}
Distance (${(breakdown.distanceFare / PRICING.DISTANCE_RATE).toFixed(1)} km): ${formatPrice(breakdown.distanceFare)}
Time: ${formatPrice(breakdown.timeFare)}
Subtotal: ${formatPrice(breakdown.subtotal)}
Tax (8%): ${formatPrice(breakdown.tax)}
---
Total: ${formatPrice(breakdown.totalFare)}
  `.trim();
}
