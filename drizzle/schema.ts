import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, float, date, boolean, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  profilePicture: text("profilePicture"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["rider", "driver", "admin"]).default("rider").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Driver profile table
export const drivers = mysqlTable("drivers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  licenseNumber: varchar("licenseNumber", { length: 50 }).notNull().unique(),
  licenseExpiry: date("licenseExpiry").notNull(),
  vehicleType: varchar("vehicleType", { length: 50 }).notNull(), // sedan, suv, xl
  vehicleMake: varchar("vehicleMake", { length: 50 }).notNull(),
  vehicleModel: varchar("vehicleModel", { length: 50 }).notNull(),
  vehicleYear: int("vehicleYear").notNull(),
  licensePlate: varchar("licensePlate", { length: 20 }).notNull().unique(),
  insuranceProvider: varchar("insuranceProvider", { length: 100 }),
  insuranceExpiry: date("insuranceExpiry"),
  isVerified: boolean("isVerified").default(false).notNull(),
  isActive: boolean("isActive").default(false).notNull(),
  currentLatitude: float("currentLatitude"),
  currentLongitude: float("currentLongitude"),
  lastLocationUpdate: timestamp("lastLocationUpdate"),
  totalRides: int("totalRides").default(0).notNull(),
  averageRating: float("averageRating").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("drivers_userId_idx").on(table.userId),
  isActiveIdx: index("drivers_isActive_idx").on(table.isActive),
}));

export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = typeof drivers.$inferInsert;

// Rider profile table
export const riders = mysqlTable("riders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  emergencyContact: varchar("emergencyContact", { length: 100 }),
  emergencyPhone: varchar("emergencyPhone", { length: 20 }),
  preferredPaymentMethod: varchar("preferredPaymentMethod", { length: 50 }),
  homeAddress: text("homeAddress"),
  workAddress: text("workAddress"),
  totalRides: int("totalRides").default(0).notNull(),
  averageRating: float("averageRating").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("riders_userId_idx").on(table.userId),
}));

export type Rider = typeof riders.$inferSelect;
export type InsertRider = typeof riders.$inferInsert;

// Rides table - core ride records
export const rides = mysqlTable("rides", {
  id: int("id").autoincrement().primaryKey(),
  riderId: int("riderId").notNull(),
  driverId: int("driverId"),
  pickupLatitude: float("pickupLatitude").notNull(),
  pickupLongitude: float("pickupLongitude").notNull(),
  pickupAddress: text("pickupAddress").notNull(),
  dropoffLatitude: float("dropoffLatitude").notNull(),
  dropoffLongitude: float("dropoffLongitude").notNull(),
  dropoffAddress: text("dropoffAddress").notNull(),
  status: mysqlEnum("status", ["requested", "accepted", "arrived", "in_progress", "completed", "cancelled"]).default("requested").notNull(),
  estimatedDistance: float("estimatedDistance"),
  estimatedDuration: int("estimatedDuration"),
  actualDistance: float("actualDistance"),
  actualDuration: int("actualDuration"),
  baseFare: decimal("baseFare", { precision: 10, scale: 2 }),
  distanceFare: decimal("distanceFare", { precision: 10, scale: 2 }),
  timeFare: decimal("timeFare", { precision: 10, scale: 2 }),
  surgePricing: decimal("surgePricing", { precision: 5, scale: 2 }).default("1.00"),
  totalFare: decimal("totalFare", { precision: 10, scale: 2 }),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 100 }),
  riderRating: int("riderRating"),
  riderReview: text("riderReview"),
  driverRating: int("driverRating"),
  driverReview: text("driverReview"),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  acceptedAt: timestamp("acceptedAt"),
  arrivedAt: timestamp("arrivedAt"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  cancelledAt: timestamp("cancelledAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  riderIdIdx: index("rides_riderId_idx").on(table.riderId),
  driverIdIdx: index("rides_driverId_idx").on(table.driverId),
  statusIdx: index("rides_status_idx").on(table.status),
}));

export type Ride = typeof rides.$inferSelect;
export type InsertRide = typeof rides.$inferInsert;

// Ride requests - for matching drivers to rides
export const rideRequests = mysqlTable("rideRequests", {
  id: int("id").autoincrement().primaryKey(),
  rideId: int("rideId").notNull(),
  driverId: int("driverId").notNull(),
  status: mysqlEnum("status", ["sent", "accepted", "rejected", "expired"]).default("sent").notNull(),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  rideIdIdx: index("rideRequests_rideId_idx").on(table.rideId),
  driverIdIdx: index("rideRequests_driverId_idx").on(table.driverId),
  statusIdx: index("rideRequests_status_idx").on(table.status),
}));

export type RideRequest = typeof rideRequests.$inferSelect;
export type InsertRideRequest = typeof rideRequests.$inferInsert;

// Payments table
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  rideId: int("rideId").notNull(),
  userId: int("userId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 100 }).unique(),
  stripeChargeId: varchar("stripeChargeId", { length: 100 }),
  status: mysqlEnum("status", ["pending", "succeeded", "failed", "refunded"]).default("pending").notNull(),
  failureReason: text("failureReason"),
  processedAt: timestamp("processedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  rideIdIdx: index("payments_rideId_idx").on(table.rideId),
  userIdIdx: index("payments_userId_idx").on(table.userId),
  stripePaymentIntentIdIdx: index("payments_stripePaymentIntentId_idx").on(table.stripePaymentIntentId),
}));

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// Notifications table
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  rideId: int("rideId"),
  type: varchar("type", { length: 50 }).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("notifications_userId_idx").on(table.userId),
  rideIdIdx: index("notifications_rideId_idx").on(table.rideId),
  isReadIdx: index("notifications_isRead_idx").on(table.isRead),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// Earnings table
export const earnings = mysqlTable("earnings", {
  id: int("id").autoincrement().primaryKey(),
  driverId: int("driverId").notNull(),
  rideId: int("rideId").notNull(),
  grossEarnings: decimal("grossEarnings", { precision: 10, scale: 2 }).notNull(),
  platformFee: decimal("platformFee", { precision: 10, scale: 2 }).notNull(),
  netEarnings: decimal("netEarnings", { precision: 10, scale: 2 }).notNull(),
  payoutStatus: mysqlEnum("payoutStatus", ["pending", "processed", "failed"]).default("pending").notNull(),
  payoutDate: timestamp("payoutDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  driverIdIdx: index("earnings_driverId_idx").on(table.driverId),
  rideIdIdx: index("earnings_rideId_idx").on(table.rideId),
}));

export type Earnings = typeof earnings.$inferSelect;
export type InsertEarnings = typeof earnings.$inferInsert;