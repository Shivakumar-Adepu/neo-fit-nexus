import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { Booking, BookingStatus } from "./flex-store";
import type { LatLng, TrainerFeed } from "./dispatch";

export type DbBookingRow = Database["public"]["Tables"]["bookings"]["Row"];

export type BookingAddress = {
  flat: string;
  area: string;
  city: string;
  landmark: string;
};

export function dbRowToBooking(row: DbBookingRow): Booking & {
  trainerRecordId?: string | null;
  trainerUserId?: string | null;
  trainerName?: string;
  trainerPhone?: string;
} {
  const addr = (row.address ?? {}) as Partial<BookingAddress> & {
    trainerName?: string;
    trainerPhone?: string;
  };
  return {
    id: row.id,
    mode: row.mode === "now" ? "now" : "schedule",
    workoutId: row.workout_id,
    durationId: row.duration_id,
    participants: row.participants,
    trainerId: row.trainer_record_id ?? "",
    date: row.scheduled_date,
    time: row.scheduled_time,
    address: {
      flat: addr.flat ?? "",
      area: addr.area ?? "",
      city: addr.city ?? "",
      landmark: addr.landmark ?? "",
    },
    total: Number(row.total),
    status: (row.status as BookingStatus) ?? "Pending",
    createdAt: row.created_at,
    acceptedAt: row.accepted_at ?? undefined,
    paymentRef: row.payment_ref ?? undefined,
    paymentMethod: row.payment_method ?? "UPI",
    dest:
      row.dest_lat != null && row.dest_lng != null
        ? { lat: row.dest_lat, lng: row.dest_lng }
        : undefined,
    trainerRecordId: row.trainer_record_id,
    trainerUserId: row.trainer_user_id,
    trainerName: addr.trainerName,
    trainerPhone: addr.trainerPhone,
  };
}

export function dbRowToFeed(row: DbBookingRow): TrainerFeed | null {
  if (row.trainer_lat == null || row.trainer_lng == null) return null;
  return {
    bookingId: row.id,
    pos: { lat: row.trainer_lat, lng: row.trainer_lng },
    at: row.trainer_loc_at ? new Date(row.trainer_loc_at).getTime() : Date.now(),
    source: row.trainer_loc_source === "gps" ? "gps" : "simulated",
  };
}

export async function createCloudBooking(input: {
  id: string;
  traineeId: string;
  trainerRecordId?: string | null;
  trainerUserId?: string | null;
  trainerName?: string;
  trainerPhone?: string;
  mode: "now" | "schedule";
  workoutId: string;
  durationId: string;
  participants: number;
  date: string;
  time: string;
  address: BookingAddress;
  total: number;
  paymentRef: string;
  paymentMethod?: string;
  dest?: LatLng;
}): Promise<DbBookingRow> {
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      id: input.id,
      trainee_id: input.traineeId,
      trainer_record_id: input.trainerRecordId || null,
      trainer_user_id: input.trainerUserId || null,
      mode: input.mode,
      workout_id: input.workoutId,
      duration_id: input.durationId,
      participants: input.participants,
      scheduled_date: input.date,
      scheduled_time: input.time,
      address: {
        ...input.address,
        trainerName: input.trainerName,
        trainerPhone: input.trainerPhone,
      },
      total: input.total,
      status: "Pending",
      payment_ref: input.paymentRef,
      payment_method: input.paymentMethod ?? "UPI",
      dest_lat: input.dest?.lat ?? null,
      dest_lng: input.dest?.lng ?? null,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchCloudBookings(): Promise<DbBookingRow[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function fetchCloudBookingById(id: string): Promise<DbBookingRow | null> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function acceptCloudBooking(bookingId: string, trainerUserId: string) {
  const { data, error } = await supabase
    .from("bookings")
    .update({
      status: "Accepted",
      trainer_user_id: trainerUserId,
      accepted_at: new Date().toISOString(),
    })
    .eq("id", bookingId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function updateCloudBookingStatus(bookingId: string, status: BookingStatus) {
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", bookingId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function pushCloudTrainerLocation(
  bookingId: string,
  pos: LatLng,
  source: "gps" | "simulated",
) {
  const { error } = await supabase
    .from("bookings")
    .update({
      trainer_lat: pos.lat,
      trainer_lng: pos.lng,
      trainer_loc_source: source,
      trainer_loc_at: new Date().toISOString(),
    })
    .eq("id", bookingId);
  if (error) throw new Error(error.message);
}
