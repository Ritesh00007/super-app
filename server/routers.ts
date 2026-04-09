import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getRiderProfile,
  createRiderProfile,
  getDriverProfile,
  updateDriverLocation,
  getActiveDrivers,
  createRide,
  getRideById,
  updateRideStatus,
  acceptRide,
  getRiderRideHistory,
  getDriverRideHistory,
  createRideRequest,
  updateRideRequestStatus,
  createPayment,
  updatePaymentStatus,
  createNotification,
  getUserNotifications,
  createEarnings,
  getDriverEarnings,
  getUserByOpenId,
  upsertUser,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    updateProfile: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        profilePicture: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Update user profile in database
        // This would typically be done through a database update
        return { success: true };
      }),
  }),

  // Rider procedures
  rider: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return await getRiderProfile(ctx.user.id);
    }),

    createProfile: protectedProcedure.mutation(async ({ ctx }) => {
      return await createRiderProfile(ctx.user.id);
    }),

    requestRide: protectedProcedure
      .input(z.object({
        pickupLatitude: z.number(),
        pickupLongitude: z.number(),
        pickupAddress: z.string(),
        dropoffLatitude: z.number(),
        dropoffLongitude: z.number(),
        dropoffAddress: z.string(),
        estimatedDistance: z.number().optional(),
        estimatedDuration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const riderProfile = await getRiderProfile(ctx.user.id);
        if (!riderProfile) {
          throw new Error("Rider profile not found");
        }

        const ride = await createRide(riderProfile.id, {
          latitude: input.pickupLatitude,
          longitude: input.pickupLongitude,
          address: input.pickupAddress,
        }, {
          latitude: input.dropoffLatitude,
          longitude: input.dropoffLongitude,
          address: input.dropoffAddress,
        });

        return ride;
      }),

    cancelRide: protectedProcedure
      .input(z.object({ rideId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await updateRideStatus(input.rideId, "cancelled");
        await createNotification(
          ctx.user.id,
          "ride_cancelled",
          "Ride Cancelled",
          "Your ride has been cancelled.",
          input.rideId
        );
        return { success: true };
      }),

    getRideHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ ctx, input }) => {
        const riderProfile = await getRiderProfile(ctx.user.id);
        if (!riderProfile) return [];
        return await getRiderRideHistory(riderProfile.id, input.limit);
      }),

    getRideDetails: protectedProcedure
      .input(z.object({ rideId: z.number() }))
      .query(async ({ input }) => {
        return await getRideById(input.rideId);
      }),

    getActiveRide: protectedProcedure.query(async ({ ctx }) => {
      const riderProfile = await getRiderProfile(ctx.user.id);
      if (!riderProfile) return null;
      
      const rides = await getRiderRideHistory(riderProfile.id, 1);
      const activeRide = rides.find(r => 
        ["requested", "accepted", "arrived", "in_progress"].includes(r.status)
      );
      return activeRide || null;
    }),

    rateDriver: protectedProcedure
      .input(z.object({
        rideId: z.number(),
        rating: z.number().min(1).max(5),
        review: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Update ride with rating
        return { success: true };
      }),
  }),

  // Driver procedures
  driver: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return await getDriverProfile(ctx.user.id);
    }),

    toggleAvailability: protectedProcedure
      .input(z.object({ isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        const driverProfile = await getDriverProfile(ctx.user.id);
        if (!driverProfile) {
          throw new Error("Driver profile not found");
        }
        // Update driver availability in database
        return { success: true };
      }),

    updateLocation: protectedProcedure
      .input(z.object({
        latitude: z.number(),
        longitude: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const driverProfile = await getDriverProfile(ctx.user.id);
        if (!driverProfile) {
          throw new Error("Driver profile not found");
        }
        await updateDriverLocation(driverProfile.id, input.latitude, input.longitude);
        return { success: true };
      }),

    acceptRide: protectedProcedure
      .input(z.object({ rideId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const driverProfile = await getDriverProfile(ctx.user.id);
        if (!driverProfile) {
          throw new Error("Driver profile not found");
        }
        await acceptRide(input.rideId, driverProfile.id);
        return { success: true };
      }),

    rejectRide: protectedProcedure
      .input(z.object({ rideRequestId: z.number() }))
      .mutation(async ({ input }) => {
        await updateRideRequestStatus(input.rideRequestId, "rejected");
        return { success: true };
      }),

    updateRideStatus: protectedProcedure
      .input(z.object({
        rideId: z.number(),
        status: z.enum(["accepted", "arrived", "in_progress", "completed"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateRideStatus(input.rideId, input.status);
        
        // Create notification for rider
        const ride = await getRideById(input.rideId);
        if (ride) {
          const statusMessages: Record<string, string> = {
            accepted: "Driver Accepted",
            arrived: "Driver Arrived",
            in_progress: "Ride Started",
            completed: "Ride Completed",
          };
          await createNotification(
            ctx.user.id,
            `ride_${input.status}`,
            statusMessages[input.status],
            `Your ride status has been updated to ${input.status}.`,
            input.rideId
          );
        }
        return { success: true };
      }),

    getRideHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ ctx, input }) => {
        const driverProfile = await getDriverProfile(ctx.user.id);
        if (!driverProfile) return [];
        return await getDriverRideHistory(driverProfile.id, input.limit);
      }),

    getEarnings: protectedProcedure.query(async ({ ctx }) => {
      const driverProfile = await getDriverProfile(ctx.user.id);
      if (!driverProfile) return { totalEarnings: 0, pendingEarnings: 0, processedEarnings: 0 };
      return await getDriverEarnings(driverProfile.id);
    }),

    getAvailableRides: protectedProcedure
      .input(z.object({
        latitude: z.number(),
        longitude: z.number(),
        radiusKm: z.number().default(5),
      }))
      .query(async ({ input }) => {
        // Get nearby rides within radius
        // This would typically query rides with status "requested" within the radius
        return [];
      }),
  }),

  // Ride procedures
  ride: router({
    getNearbyDrivers: protectedProcedure
      .input(z.object({
        latitude: z.number(),
        longitude: z.number(),
        radiusKm: z.number().default(5),
      }))
      .query(async () => {
        const drivers = await getActiveDrivers();
        return drivers;
      }),

    calculateFare: protectedProcedure
      .input(z.object({
        distanceKm: z.number(),
        durationMinutes: z.number(),
        surgePricing: z.number().default(1.0),
      }))
      .query(async ({ input }) => {
        const baseFare = 2.50;
        const distanceRate = 1.50;
        const timeRate = 0.35;

        const distanceFare = input.distanceKm * distanceRate;
        const timeFare = input.durationMinutes * timeRate;
        const subtotal = baseFare + distanceFare + timeFare;
        const totalFare = subtotal * input.surgePricing;

        return {
          baseFare,
          distanceFare,
          timeFare,
          surgePricing: input.surgePricing,
          totalFare: Math.round(totalFare * 100) / 100,
        };
      }),

    getRideDetails: protectedProcedure
      .input(z.object({ rideId: z.number() }))
      .query(async ({ input }) => {
        return await getRideById(input.rideId);
      }),

    completeRide: protectedProcedure
      .input(z.object({
        rideId: z.number(),
        actualDistance: z.number(),
        actualDuration: z.number(),
      }))
      .mutation(async ({ input }) => {
        await updateRideStatus(input.rideId, "completed");
        return { success: true };
      }),
  }),

  // Payment procedures
  payment: router({
    createPaymentIntent: protectedProcedure
      .input(z.object({
        rideId: z.number(),
        amount: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const payment = await createPayment(input.rideId, ctx.user.id, input.amount);
        return payment;
      }),

    confirmPayment: protectedProcedure
      .input(z.object({
        paymentId: z.number(),
        stripeChargeId: z.string(),
      }))
      .mutation(async ({ input }) => {
        await updatePaymentStatus(input.paymentId, "succeeded", input.stripeChargeId);
        return { success: true };
      }),

    getPaymentHistory: protectedProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ ctx }) => {
        // Get user's payment history
        return [];
      }),
  }),

  // Notification procedures
  notification: router({
    getNotifications: protectedProcedure
      .input(z.object({ limit: z.number().default(20) }))
      .query(async ({ ctx, input }) => {
        return await getUserNotifications(ctx.user.id, input.limit);
      }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async () => {
        // Mark notification as read
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
