import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import defaultTrainerPhoto from "@/assets/trainer1.jpg";

export type PublicTrainer = Database["public"]["Tables"]["trainers"]["Row"];

export type TrainerUpsertInput = {
  user_id: string;
  name: string;
  phone?: string | null;
  gender: "male" | "female" | "other";
  teaches: string[];
  experience: string;
  city: string;
  fee: number;
  certification?: string | null;
  bio?: string | null;
  is_active?: boolean;
  is_available?: boolean;
  lat?: number | null;
  lng?: number | null;
};

export function trainerPhoto(t?: Pick<PublicTrainer, "photo_url"> | null): string {
  return t?.photo_url || defaultTrainerPhoto;
}

export function trainerSpeciality(t?: Pick<PublicTrainer, "teaches"> | null): string {
  if (!t?.teaches?.length) return "Personal Training";
  return t.teaches.join(" · ");
}

/** Fetch ONLY real trainers who are currently active & available. */
export async function fetchActiveTrainers(): Promise<PublicTrainer[]> {
  const { data, error } = await supabase
    .from("trainers")
    .select("*")
    .eq("is_active", true)
    .eq("is_available", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Fetch all active trainers (including temporarily unavailable ones) for lookups. */
export async function fetchAllActiveTrainers(): Promise<PublicTrainer[]> {
  const { data, error } = await supabase
    .from("trainers")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Fetch the currently logged-in trainer's own profile row. */
export async function fetchMyTrainerProfile(userId: string): Promise<PublicTrainer | null> {
  const { data, error } = await supabase
    .from("trainers")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Create or update the trainer's directory row (active & available by default). */
export async function upsertTrainerProfile(input: TrainerUpsertInput): Promise<PublicTrainer> {
  const { data, error } = await supabase
    .from("trainers")
    .upsert(
      {
        user_id: input.user_id,
        name: input.name,
        phone: input.phone ?? null,
        gender: input.gender,
        teaches: input.teaches.length ? input.teaches : ["Personal Training"],
        experience: input.experience || "1 yr",
        city: input.city || "Hyderabad",
        fee: Math.max(1, Math.round(input.fee || 500)),
        certification: input.certification ?? null,
        bio: input.bio ?? null,
        is_active: input.is_active ?? true,
        is_available: input.is_available ?? true,
        lat: input.lat ?? null,
        lng: input.lng ?? null,
      },
      { onConflict: "user_id" },
    )
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/** Toggle live availability (immediately hides/shows trainer on /doorstep & /matching). */
export async function setTrainerAvailability(
  userId: string,
  isAvailable: boolean,
): Promise<PublicTrainer> {
  const { data, error } = await supabase
    .from("trainers")
    .update({ is_available: isAvailable, is_active: true })
    .eq("user_id", userId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Live hook returning ONLY active & available trainers from Supabase, kept
 * instantly in sync via Supabase Realtime when a trainer signs up or toggles status.
 */
export function useActiveTrainers() {
  const [trainers, setTrainers] = useState<PublicTrainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchActiveTrainers();
      setTrainers(list);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load trainers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const channel = supabase
      .channel("public-trainers-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "trainers" },
        () => {
          void load();
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [load]);

  return { trainers, loading, error, refresh: load };
}
