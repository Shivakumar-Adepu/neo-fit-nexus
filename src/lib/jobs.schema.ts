import { z } from "zod";

/** Shared validation for the cloud dispatch board (client-safe: no secrets). */

export const latLng = z.object({ lat: z.number(), lng: z.number() });

export const bookingSchema = z
  .object({
    id: z.string().min(3).max(64),
    mode: z.enum(["now", "schedule"]),
    workoutId: z.string().max(64),
    durationId: z.string().max(64),
    participants: z.number().int().min(1).max(20),
    trainerId: z.string().max(64),
    date: z.string().max(40),
    time: z.string().max(40),
    address: z.object({
      flat: z.string().max(160),
      area: z.string().max(160),
      city: z.string().max(80),
      landmark: z.string().max(160),
    }),
    total: z.number().min(0).max(1000000),
    status: z.enum(["Pending", "Accepted", "EnRoute", "Arrived", "Upcoming", "Completed"]),
    createdAt: z.string().max(40),
    acceptedAt: z.string().max(40).optional(),
    paymentRef: z.string().max(64).optional(),
    paymentMethod: z.string().max(32).optional(),
    dest: latLng.optional(),
  })
  .strict();

export const feedSchema = z.object({
  bookingId: z.string().max(64),
  pos: latLng,
  at: z.number(),
  source: z.enum(["gps", "simulated"]),
});

export const idSchema = z.object({ id: z.string().max(64) });

export const statusSchema = z.object({
  id: z.string().max(64),
  status: z.enum(["Pending", "Accepted", "EnRoute", "Arrived", "Upcoming", "Completed"]),
});

export type CloudBooking = z.infer<typeof bookingSchema>;
export type CloudFeed = z.infer<typeof feedSchema>;
export type CloudJob = { booking: CloudBooking; feed: CloudFeed | null };
