import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Cloud dispatch board.
 *
 * Doorstep bookings used to live only in one browser, so a trainer on another
 * phone never saw them. These server functions persist every booking and the
 * trainer's live position in the shared database, which is what makes the
 * two sides of the app work in real time across devices.
 *
 * The table itself is locked (no public access): all reads/writes go through
 * this narrow, validated server-side surface.
 */

const latLng = z.object({ lat: z.number(), lng: z.number() });

const bookingSchema = z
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
      flat: z.string().max(120),
      area: z.string().max(120),
      city: z.string().max(80),
      landmark: z.string().max(120),
    }),
    total: z.number().min(0).max(1000000),
    status: z.enum(["Pending", "Accepted", "Upcoming", "Completed"]),
    createdAt: z.string().max(40),
    acceptedAt: z.string().max(40).optional(),
    paymentRef: z.string().max(64).optional(),
    paymentMethod: z.string().max(32).optional(),
    dest: latLng.optional(),
  })
  .strict();

export type CloudBooking = z.infer<typeof bookingSchema>;

export type CloudJob = {
  booking: CloudBooking;
  feed: { bookingId: string; pos: { lat: number; lng: number }; at: number; source: "gps" | "simulated" } | null;
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

/** Trainee side: publish a paid booking to the shared board. */
export const createJob = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingSchema.parse(input))
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("jobs").upsert({
      id: data.id,
      status: data.status,
      city: data.address.city,
      booking: data,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Both sides: the live board of recent jobs (last 24h). */
export const listJobs = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const since = new Date(Date.now() - 86400000).toISOString();
  const { data, error } = await db
    .from("jobs")
    .select("booking, feed")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as CloudJob[];
});

/** Trainer side: accept a pending job — the trainee sees it instantly. */
export const acceptJob = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: z.string().max(64) }).parse(input))
  .handler(async ({ data }) => {
    const db = await admin();
    const at = new Date().toISOString();
    const { data: row, error: readErr } = await db
      .from("jobs")
      .select("booking")
      .eq("id", data.id)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!row) return { ok: false };
    const booking = { ...(row.booking as CloudBooking), status: "Accepted", acceptedAt: at };
    const { error } = await db
      .from("jobs")
      .update({ status: "Accepted", accepted_at: at, booking })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Trainer side: stream the current position for a job. */
export const pushFeed = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) =>
    z
      .object({
        bookingId: z.string().max(64),
        pos: latLng,
        at: z.number(),
        source: z.enum(["gps", "simulated"]),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from("jobs").update({ feed: data }).eq("id", data.bookingId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
