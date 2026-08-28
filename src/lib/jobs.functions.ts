import { createServerFn } from "@tanstack/react-start";
import {
  bookingSchema,
  feedSchema,
  idSchema,
  statusSchema,
  type CloudBooking,
  type CloudJob,
} from "./jobs.schema";

/**
 * Cloud dispatch board.
 *
 * Doorstep bookings used to live only in one browser, so a trainer on another
 * phone never saw them. These server functions persist every booking and the
 * trainer's live position in the shared database — that is what makes both
 * sides of the app work in real time across devices.
 *
 * The table is locked down (no public access); every read/write goes through
 * this narrow, validated server-side surface.
 */

/** Trainee side: publish a paid booking to the shared board. */
export const createJob = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => bookingSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("jobs").upsert({
      id: data.id,
      status: data.status,
      city: data.address.city,
      booking: data,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Both sides: the live board of jobs from the last 24 hours. */
export const listJobs = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const since = new Date(Date.now() - 86400000).toISOString();
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("booking, feed")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as CloudJob[];
});

/** Trainer side: accept a pending job — the trainee sees it within seconds. */
export const acceptJob = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => idSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const at = new Date().toISOString();
    const { data: row, error: readErr } = await supabaseAdmin
      .from("jobs")
      .select("booking")
      .eq("id", data.id)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!row) return { ok: false };
    const booking = { ...(row.booking as unknown as CloudBooking), status: "Accepted", acceptedAt: at };
    const { error } = await supabaseAdmin
      .from("jobs")
      .update({ status: "Accepted", accepted_at: at, booking })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Trainer side: stream the current position for a job. */
export const pushFeed = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => feedSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("jobs").update({ feed: data }).eq("id", data.bookingId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Trainer side: move a job along the timeline (en route, arrived, completed). */
export const setJobStatus = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => statusSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error: readErr } = await supabaseAdmin
      .from("jobs")
      .select("booking")
      .eq("id", data.id)
      .maybeSingle();
    if (readErr) throw new Error(readErr.message);
    if (!row) return { ok: false };
    const booking = { ...(row.booking as unknown as CloudBooking), status: data.status };
    const { error } = await supabaseAdmin
      .from("jobs")
      .update({ status: data.status, booking })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
