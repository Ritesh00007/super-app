import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, drivers, riders, rides, rideRequests, payments, notifications, earnings } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Rider queries
export async function getRiderProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(riders).where(eq(riders.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createRiderProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(riders).values({ userId });
  return getRiderProfile(userId);
}

// Driver queries
export async function getDriverProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(drivers).where(eq(drivers.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateDriverLocation(driverId: number, latitude: number, longitude: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(drivers).set({
    currentLatitude: latitude,
    currentLongitude: longitude,
    lastLocationUpdate: new Date(),
  }).where(eq(drivers.id, driverId));
}

export async function getActiveDrivers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(drivers).where(eq(drivers.isActive, true));
}

// Ride queries
export async function createRide(riderId: number, pickup: any, dropoff: any) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(rides).values({
    riderId,
    pickupLatitude: pickup.latitude,
    pickupLongitude: pickup.longitude,
    pickupAddress: pickup.address,
    dropoffLatitude: dropoff.latitude,
    dropoffLongitude: dropoff.longitude,
    dropoffAddress: dropoff.address,
    status: "requested",
  });
  return result;
}

export async function getRideById(rideId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(rides).where(eq(rides.id, rideId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateRideStatus(rideId: number, status: string) {
  const db = await getDb();
  if (!db) return undefined;
  const updateData: any = { status, updatedAt: new Date() };
  if (status === "accepted") updateData.acceptedAt = new Date();
  if (status === "arrived") updateData.arrivedAt = new Date();
  if (status === "in_progress") updateData.startedAt = new Date();
  if (status === "completed") updateData.completedAt = new Date();
  if (status === "cancelled") updateData.cancelledAt = new Date();
  
  await db.update(rides).set(updateData).where(eq(rides.id, rideId));
}

export async function acceptRide(rideId: number, driverId: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(rides).set({
    driverId,
    status: "accepted",
    acceptedAt: new Date(),
  }).where(eq(rides.id, rideId));
}

export async function getRiderRideHistory(riderId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(rides).where(eq(rides.riderId, riderId)).limit(limit);
}

export async function getDriverRideHistory(driverId: number, limit = 10) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(rides).where(eq(rides.driverId, driverId)).limit(limit);
}

// Ride request queries
export async function createRideRequest(rideId: number, driverId: number, expiresAt: Date) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(rideRequests).values({
    rideId,
    driverId,
    status: "sent",
    expiresAt,
  });
}

export async function updateRideRequestStatus(rideRequestId: number, status: "sent" | "accepted" | "rejected" | "expired") {
  const db = await getDb();
  if (!db) return undefined;
  await db.update(rideRequests).set({
    status,
    respondedAt: new Date(),
  }).where(eq(rideRequests.id, rideRequestId));
}

// Payment queries
export async function createPayment(rideId: number, userId: number, amount: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(payments).values({
    rideId,
    userId,
    amount: amount.toString(),
    status: "pending",
  });
  return result;
}

export async function updatePaymentStatus(paymentId: number, status: string, stripeChargeId?: string) {
  const db = await getDb();
  if (!db) return undefined;
  const updateData: any = { status, processedAt: new Date() };
  if (stripeChargeId) updateData.stripeChargeId = stripeChargeId;
  await db.update(payments).set(updateData).where(eq(payments.id, paymentId));
}

// Notification queries
export async function createNotification(userId: number, type: string, title: string, message: string, rideId?: number) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(notifications).values({
    userId,
    rideId,
    type,
    title,
    message,
    isRead: false,
  });
}

export async function getUserNotifications(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).where(eq(notifications.userId, userId)).limit(limit);
}

// Earnings queries
export async function createEarnings(driverId: number, rideId: number, grossEarnings: number, platformFee: number) {
  const db = await getDb();
  if (!db) return undefined;
  const netEarnings = grossEarnings - platformFee;
  await db.insert(earnings).values({
    driverId,
    rideId,
    grossEarnings: grossEarnings.toString(),
    platformFee: platformFee.toString(),
    netEarnings: netEarnings.toString(),
  });
}

export async function getDriverEarnings(driverId: number) {
  const db = await getDb();
  if (!db) return { totalEarnings: 0, pendingEarnings: 0, processedEarnings: 0 };
  const result = await db.select().from(earnings).where(eq(earnings.driverId, driverId));
  
  let totalEarnings = 0;
  let pendingEarnings = 0;
  let processedEarnings = 0;
  
  result.forEach((earning) => {
    const net = parseFloat(earning.netEarnings.toString());
    totalEarnings += net;
    if (earning.payoutStatus === "pending") pendingEarnings += net;
    else if (earning.payoutStatus === "processed") processedEarnings += net;
  });
  
  return { totalEarnings, pendingEarnings, processedEarnings };
}
