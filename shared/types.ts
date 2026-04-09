/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// Ride-sharing specific types
export type UserRole = "rider" | "driver" | "admin";
export type RideStatus = "requested" | "accepted" | "arrived" | "in_progress" | "completed" | "cancelled";
export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export interface FareBreakdown {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgePricing: number;
  subtotal: number;
  tax: number;
  totalFare: number;
}
