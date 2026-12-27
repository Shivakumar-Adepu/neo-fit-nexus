import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, Download, MapPin, Navigation } from "lucide-react";
import { toast } from "sonner";
import { Chip, FlexButton, GlassCard } from "@/components/flex/ui";
import { getBookings, inr, type Booking } from "@/lib/flex-store";
import { haptic } from "@/lib/haptics";
import { DURATIONS, WORKOUT_MAP } from "@/lib/flex-data";
import { useActiveTrainers } from "@/lib/trainers";
import { UPI_ID, UPI_PAYEE } from "@/lib/dispatch";

export const Route = createFileRoute("/receipt/$bookingId")({
  head: () => ({
    meta: [
      { title: "Payment Receipt — Genki" },
      {
        name: "description",
        content:
          "Your Genki doorstep session receipt: amount paid, UPI transaction ID, trainer, slot and address details.",
      },
      { property: "og:title", content: "Payment Receipt — Genki" },
      { property: "og:description", content: "Amount paid, UPI Txn ID and full booking details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Receipt,
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-xs tracking-wide text-muted-foreground uppercase">{label}</span>
      <span className="max-w-[60%] text-right text-sm font-semibold break-words">{value}</span>
    </div>
  );
}

function Receipt() {
  const navigate = useNavigate();
  const { bookingId } = useParams({ from: "/receipt/$bookingId" });
  const [booking, setBooking] = useState<Booking | null>(null);
  const [missing, setMissing] = useState(false);
  const { trainers: liveTrainers } = useActiveTrainers();

  useEffect(() => {
    const found = getBookings().find((b) => b.id === bookingId) ?? null;
    setBooking(found);
    setMissing(!found);
  }, [bookingId]);

  if (missing) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-2xl uppercase">Receipt not found</h1>
        <p className="text-sm text-muted-foreground">
          This booking is no longer stored on this device.
        </p>
        <FlexButton onClick={() => navigate({ to: "/bookings" })}>Go to bookings</FlexButton>
      </main>
    );
  }

  if (!booking) return null;

  const workout = WORKOUT_MAP[booking.workoutId];
  const trainer = liveTrainers.find((t) => t.id === (booking.trainerRecordId ?? booking.trainerId));
  const trainerName = trainer?.name ?? booking.trainerName ?? "Assigned Trainer";
  const duration = DURATIONS.find((d) => d.id === booking.durationId);
  const txn = booking.paymentRef ?? "—";
  const paidAt = new Date(booking.createdAt);
  const addr = booking.address;

  const copy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    haptic();
    toast.success(`${label} copied`);
  };

  const share = async () => {
    haptic();
    const text = `Genki booking receipt\nAmount: ${inr(booking.total)}\nUPI Txn ID: ${txn}\nSession: ${workout?.name ?? "Session"} with ${trainerName}\nWhen: ${booking.date} at ${booking.time}`;
    try {
      if (navigator.share) await navigator.share({ title: "Genki receipt", text });
      else {
        await navigator.clipboard?.writeText(text);
        toast.success("Receipt copied to clipboard");
      }
    } catch {
      /* user dismissed the share sheet */
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-36">
      <header className="mb-5 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: "/bookings" })}
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-success uppercase">
            Payment successful
          </p>
          <h1 className="truncate font-display text-xl uppercase">Receipt</h1>
        </div>
      </header>

      <GlassCard glow className="text-center">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 16 }}
          className="mx-auto grid size-16 place-items-center rounded-full bg-success/15 ring-1 ring-success/40"
        >
          <Check className="size-8 text-success" />
        </motion.span>
        <p className="mt-3 text-xs tracking-[0.2em] text-muted-foreground uppercase">Amount paid</p>
        <motion.p
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="font-display text-5xl text-grad"
        >
          {inr(booking.total)}
        </motion.p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Chip tone="green">Paid via {booking.paymentMethod ?? "UPI"}</Chip>
          <Chip tone={booking.status === "Completed" || booking.status === "Arrived" ? "green" : "red"}>
            {booking.status === "Pending"
              ? "Awaiting trainer"
              : booking.status === "EnRoute"
                ? "En Route"
                : booking.status}
          </Chip>
        </div>
        <button
          type="button"
          onClick={() => copy(txn, "UPI Txn ID")}
          className="tap mt-4 inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm"
        >
          <Copy className="size-3.5 text-crimson" /> Txn ID {txn}
        </button>
      </GlassCard>

      <section className="mt-5">
        <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
          Payment details
        </p>
        <GlassCard className="divide-y divide-white/5 py-1">
          <Row label="UPI Txn ID" value={txn} />
          <Row label="Paid to" value={UPI_PAYEE} />
          <Row label="UPI ID" value={UPI_ID} />
          <Row label="Method" value={booking.paymentMethod ?? "UPI"} />
          <Row
            label="Paid on"
            value={`${paidAt.toLocaleDateString("en-IN")} · ${paidAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`}
          />
        </GlassCard>
      </section>

      <section className="mt-5">
        <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
          Booking details
        </p>
        <GlassCard className="divide-y divide-white/5 py-1">
          <Row label="Booking ID" value={booking.id} />
          <Row label="Session" value={workout?.name ?? booking.workoutId} />
          <Row label="Trainer" value={trainerName} />
          <Row label="Duration" value={duration?.label ?? booking.durationId} />
          <Row label="Participants" value={`${booking.participants}`} />
          <Row label="Mode" value={booking.mode === "now" ? "Instant" : "Scheduled"} />
          <Row label="Slot" value={`${booking.date} · ${booking.time}`} />
        </GlassCard>
      </section>

      <section className="mt-5">
        <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
          Address
        </p>
        <GlassCard>
          <p className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-crimson" />
            <span>
              {[addr?.flat, addr?.area, addr?.city].filter(Boolean).join(", ") ||
                "Address on file"}
              {addr?.landmark ? (
                <span className="block text-muted-foreground">
                  Near {addr.landmark.replace(/^near\s+/i, "").trim()}
                </span>
              ) : null}
            </span>
          </p>
        </GlassCard>
      </section>

      <button
        type="button"
        onClick={share}
        className="tap mt-4 flex w-full items-center justify-center gap-2 rounded-2xl glass px-4 py-3 text-sm font-semibold"
      >
        <Download className="size-4 text-crimson" /> Share / save receipt
      </button>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          <FlexButton
            onClick={() => {
              haptic();
              navigate({ to: "/track/$bookingId", params: { bookingId: booking.id } });
            }}
          >
            <Navigation className="size-4" /> Track your trainer
          </FlexButton>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Receipt saved to your bookings.
          </p>
        </div>
      </div>
    </main>
  );
}
