import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, Check, Copy, Loader2, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Chip, Field, FlexButton, FlexInput, GlassCard } from "@/components/flex/ui";
import { addBooking, inr } from "@/lib/flex-store";
import { useSession } from "@/lib/auth";
import { createCloudBooking } from "@/lib/bookings-db";
import { haptic } from "@/lib/haptics";
import type { Draft } from "./doorstep";
import { WORKOUT_MAP } from "@/lib/flex-data";
import {
  DEFAULT_DEST,
  UPI_APPS,
  UPI_ID,
  upiAppUri,
  upiUri,
  type LatLng,
} from "@/lib/dispatch";
import { searchAddress } from "@/lib/geocode";

export const Route = createFileRoute("/payment")({
  head: () => ({
    meta: [
      { title: "UPI Payment — Genki" },
      {
        name: "description",
        content:
          "Pay for your Genki doorstep session instantly with PhonePe, Google Pay, Paytm, BHIM or any UPI QR scan.",
      },
      { property: "og:title", content: "UPI Payment — Genki" },
      { property: "og:description", content: "Scan the QR or pay directly from your UPI app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Payment,
});

function Payment() {
  const navigate = useNavigate();
  const { session } = useSession();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [qr, setQr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dest, setDest] = useState<LatLng>(DEFAULT_DEST);
  const [utr, setUtr] = useState("");

  const ref = useMemo(() => `FLX${Date.now().toString().slice(-9)}`, []);
  const note = draft ? `Genki ${WORKOUT_MAP[draft.workoutId]?.name ?? "session"}` : "Genki session";

  useEffect(() => {
    const raw = window.sessionStorage.getItem("flex.draft");
    if (!raw) {
      navigate({ to: "/home" });
      return;
    }
    setDraft(JSON.parse(raw) as Draft);
  }, [navigate]);

  useEffect(() => {
    if (!draft) return;
    const query = [draft.address.area, draft.address.city].filter(Boolean).join(", ");
    if (!query) return;
    let cancelled = false;
    void searchAddress(query)
      .then((rows) => {
        if (cancelled || !rows.length) return;
        setDest({ lat: rows[0].lat, lng: rows[0].lng });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [draft]);

  useEffect(() => {
    if (!draft) return;
    QRCode.toDataURL(upiUri(draft.total, note, ref), {
      margin: 1,
      width: 512,
      color: { dark: "#0b0b0d", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => setQr(""));
  }, [draft, note, ref]);

  function openApp(uri: string, name: string) {
    haptic();
    window.location.href = uri;
    toast.info(`Opening ${name}...`, {
      description: "Complete the payment, enter your UTR below (optional), then tap Payment Done.",
    });
  }

  async function confirm() {
    if (!draft || submitting) return;
    setSubmitting(true);
    haptic();
    const id = `flx-${Date.now()}`;
    const paymentRef = utr.trim() || ref;
    const booking = {
      ...draft,
      id,
      status: "Pending" as const,
      createdAt: new Date().toISOString(),
      paymentRef,
      paymentMethod: "UPI",
      dest,
    };

    if (session?.accountId) {
      try {
        await createCloudBooking({
          id,
          traineeId: session.accountId,
          trainerRecordId: draft.trainerRecordId ?? draft.trainerId ?? null,
          trainerUserId: draft.trainerUserId ?? null,
          trainerName: draft.trainerName,
          trainerPhone: draft.trainerPhone,
          mode: draft.mode,
          workoutId: draft.workoutId,
          durationId: draft.durationId,
          participants: draft.participants,
          date: draft.date,
          time: draft.time,
          address: draft.address,
          total: draft.total,
          paymentRef,
          paymentMethod: "UPI",
          dest,
        });
      } catch (err) {
        setSubmitting(false);
        toast.error(
          err instanceof Error ? err.message : "Could not save booking to database. Try again.",
        );
        return;
      }
    } else {
      toast.info("Booking saved on this device", {
        description: "Sign in to sync bookings live with trainers across devices.",
      });
    }

    addBooking(booking);
    window.sessionStorage.removeItem("flex.draft");
    toast.success("Booking confirmed · receipt generated");
    navigate({ to: "/receipt/$bookingId", params: { bookingId: id } });
  }

  if (!draft) return null;

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-6 pb-36">
      <header className="mb-5 flex items-center gap-3">
        <button
          onClick={() => navigate({ to: "/doorstep" })}
          aria-label="Go back"
          className="tap grid size-11 shrink-0 place-items-center rounded-2xl glass"
        >
          <ArrowLeft className="size-5" />
        </button>
        <div className="min-w-0">
          <p className="text-[10px] font-bold tracking-[0.2em] text-crimson uppercase">
            Secure UPI checkout
          </p>
          <h1 className="truncate font-display text-xl uppercase">Pay by UPI</h1>
        </div>
      </header>

      <GlassCard glow className="text-center">
        <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">Amount payable</p>
        <motion.p
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="font-display text-5xl text-grad"
        >
          {inr(draft.total)}
        </motion.p>
        <p className="mt-1 text-sm text-muted-foreground">
          {WORKOUT_MAP[draft.workoutId]?.name} · {draft.trainerName ?? "Trainer"} · {draft.date}{" "}
          {draft.time}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Chip tone="red">Ref {ref}</Chip>
          <Chip>UPI Direct</Chip>
        </div>
      </GlassCard>

      <section className="mt-5">
        <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
          Pay from your app
        </p>
        <div className="grid grid-cols-4 gap-3">
          {UPI_APPS.map((app, i) => (
            <motion.button
              key={app.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => openApp(upiAppUri(app, draft.total, note, ref), app.name)}
              className="tap flex flex-col items-center gap-2 rounded-2xl glass p-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span
                className="grid size-11 place-items-center rounded-xl font-display text-lg text-white"
                style={{ background: app.tint }}
              >
                {app.name[0]}
              </span>
              <span className="text-[10px] leading-tight font-semibold">{app.name}</span>
            </motion.button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => openApp(upiUri(draft.total, note, ref), "your UPI app")}
          className="tap mt-3 flex w-full items-center justify-center gap-2 rounded-2xl glass px-4 py-3 text-sm font-semibold"
        >
          <Smartphone className="size-4 text-crimson" /> Any other UPI app
        </button>
      </section>

      <section className="mt-6">
        <p className="mb-3 text-xs font-bold tracking-[0.15em] text-muted-foreground uppercase">
          Or scan the QR
        </p>
        <GlassCard className="flex flex-col items-center">
          <div className="relative overflow-hidden rounded-3xl bg-white p-3">
            {qr ? (
              <img src={qr} alt="UPI payment QR code" width={220} height={220} className="size-52" />
            ) : (
              <div className="grid size-52 place-items-center">
                <Loader2 className="size-6 animate-spin text-black/40" />
              </div>
            )}
            <motion.span
              aria-hidden
              initial={{ y: 0 }}
              animate={{ y: [0, 206, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute top-3 inset-x-3 z-10 h-0.5 rounded-full bg-crimson shadow-[0_0_18px_#ff1e3c]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(UPI_ID);
              haptic();
              toast.success("UPI ID copied");
            }}
            className="tap mt-4 flex items-center gap-2 rounded-full glass px-4 py-2 text-sm"
          >
            <Copy className="size-3.5 text-crimson" /> {UPI_ID}
          </button>
          <div className="mt-4 w-full">
            <Field label="UPI UTR / Ref (optional)" hint="Paste the 12-digit UTR from your payment app">
              <FlexInput
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder={`Default: ${ref}`}
                className="h-12"
              />
            </Field>
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> Amount is locked to this booking
          </p>
        </GlassCard>
      </section>

      <div className="fixed inset-x-0 bottom-0 mx-auto w-full max-w-md px-5 pb-5">
        <div className="glass-strong rounded-3xl p-3">
          <AnimatePresence mode="wait">
            {submitting ? (
              <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <FlexButton disabled>
                  <Loader2 className="size-4 animate-spin" /> Confirming booking...
                </FlexButton>
              </motion.div>
            ) : (
              <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <FlexButton className="animate-glowpulse" onClick={() => void confirm()}>
                  <Check className="size-4" /> Payment Done
                </FlexButton>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Tap only after your UPI app confirms the transfer.
          </p>
        </div>
      </div>
    </main>
  );
}
