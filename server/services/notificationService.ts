/**
 * Notification Service
 * Handles in-app notifications for ride status updates
 */

import { createNotification } from "../db";

export type NotificationType =
  | "ride_requested"
  | "ride_accepted"
  | "driver_arrived"
  | "ride_started"
  | "ride_completed"
  | "ride_cancelled"
  | "payment_failed"
  | "driver_rated"
  | "rider_rated";

export interface NotificationPayload {
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  rideId?: number;
}

const NOTIFICATION_TEMPLATES: Record<NotificationType, { title: string; message: string }> = {
  ride_requested: {
    title: "Ride Requested",
    message: "Your ride request has been sent to nearby drivers.",
  },
  ride_accepted: {
    title: "Ride Accepted",
    message: "A driver has accepted your ride request.",
  },
  driver_arrived: {
    title: "Driver Arrived",
    message: "Your driver has arrived at the pickup location.",
  },
  ride_started: {
    title: "Ride Started",
    message: "Your ride is now in progress.",
  },
  ride_completed: {
    title: "Ride Completed",
    message: "Your ride has been completed. Please rate your driver.",
  },
  ride_cancelled: {
    title: "Ride Cancelled",
    message: "Your ride has been cancelled.",
  },
  payment_failed: {
    title: "Payment Failed",
    message: "Payment processing failed. Please try again.",
  },
  driver_rated: {
    title: "Rating Submitted",
    message: "Thank you for rating your driver.",
  },
  rider_rated: {
    title: "Rating Received",
    message: "Your rider has rated you.",
  },
};

/**
 * Send a notification to a user
 */
export async function sendNotification(payload: NotificationPayload): Promise<void> {
  try {
    await createNotification(
      payload.userId,
      payload.type,
      payload.title,
      payload.message,
      payload.rideId
    );
  } catch (error) {
    console.error("Error sending notification:", error);
  }
}

/**
 * Send a templated notification
 */
export async function sendTemplatedNotification(
  userId: number,
  type: NotificationType,
  rideId?: number
): Promise<void> {
  const template = NOTIFICATION_TEMPLATES[type];
  if (!template) {
    console.warn(`Unknown notification type: ${type}`);
    return;
  }

  await sendNotification({
    userId,
    type,
    title: template.title,
    message: template.message,
    rideId,
  });
}

/**
 * Send ride status update notifications to both rider and driver
 */
export async function sendRideStatusNotification(
  riderId: number,
  driverId: number,
  status: string,
  rideId: number
): Promise<void> {
  const statusNotifications: Record<string, { rider: NotificationType; driver: NotificationType }> = {
    accepted: { rider: "ride_accepted", driver: "ride_accepted" },
    arrived: { rider: "driver_arrived", driver: "driver_arrived" },
    in_progress: { rider: "ride_started", driver: "ride_started" },
    completed: { rider: "ride_completed", driver: "ride_completed" },
    cancelled: { rider: "ride_cancelled", driver: "ride_cancelled" },
  };

  const notification = statusNotifications[status];
  if (!notification) return;

  await Promise.all([
    sendTemplatedNotification(riderId, notification.rider, rideId),
    sendTemplatedNotification(driverId, notification.driver, rideId),
  ]);
}

/**
 * Send payment failure notification
 */
export async function sendPaymentFailedNotification(
  userId: number,
  rideId: number,
  reason: string
): Promise<void> {
  await sendNotification({
    userId,
    type: "payment_failed",
    title: "Payment Failed",
    message: `Payment processing failed: ${reason}. Please try again.`,
    rideId,
  });
}

/**
 * Send rating notification
 */
export async function sendRatingNotification(
  userId: number,
  rideId: number,
  isDriver: boolean
): Promise<void> {
  const type = isDriver ? "driver_rated" : "rider_rated";
  await sendTemplatedNotification(userId, type, rideId);
}
