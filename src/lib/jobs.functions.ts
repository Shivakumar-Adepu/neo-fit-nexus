import { createServerFn } from "@tanstack/react-start";
import { bookingSchema, feedSchema, idSchema, statusSchema, type CloudJob } from "./jobs.schema";

/**
 * Legacy dispatch server functions retained only for import compatibility.
 *
 * Real-time bookings, trainer availability, and GPS tracking now run directly
 * against RLS-protected Supabase tables (`public.trainers`, `public.bookings`)
 * with Supabase Realtime — see `src/lib/trainers.ts` and `src/lib/bookings-db.ts`.
 */

export const createJob = createServerFn({ method: "POST" })
  .validator((input: unknown) => bookingSchema.parse(input))
  .handler(async () => ({ ok: true }));

export const listJobs = createServerFn({ method: "GET" }).handler(async () => {
  return [] as CloudJob[];
});

export const acceptJob = createServerFn({ method: "POST" })
  .validator((input: unknown) => idSchema.parse(input))
  .handler(async () => ({ ok: true }));

export const pushFeed = createServerFn({ method: "POST" })
  .validator((input: unknown) => feedSchema.parse(input))
  .handler(async () => ({ ok: true }));

export const setJobStatus = createServerFn({ method: "POST" })
  .validator((input: unknown) => statusSchema.parse(input))
  .handler(async () => ({ ok: true }));
