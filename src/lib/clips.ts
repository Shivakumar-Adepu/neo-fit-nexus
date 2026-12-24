// Per-exercise superhero demonstration LOOPS (5s seamless video, CDN hosted).
// Keys mirror POSE in "@/lib/poses" so every still has a matching animation.
import blazeWarmup from "@/assets/clips/blaze-ignition-warmup.mp4.asset.json";
import blazeJacks from "@/assets/clips/blaze-jumping-jacks.mp4.asset.json";
import blazeClimbers from "@/assets/clips/blaze-mountain-climbers.mp4.asset.json";
import blazeBurpee from "@/assets/clips/blaze-burpee.mp4.asset.json";
import blazeKnees from "@/assets/clips/blaze-high-knees.mp4.asset.json";
import blazeCool from "@/assets/clips/blaze-cool-down.mp4.asset.json";

import titanWarmup from "@/assets/clips/titan-iron-warmup.mp4.asset.json";
import titanPushup from "@/assets/clips/titan-pushup.mp4.asset.json";
import titanSquat from "@/assets/clips/titan-squat.mp4.asset.json";
import titanLunge from "@/assets/clips/titan-reverse-lunge.mp4.asset.json";
import titanPlank from "@/assets/clips/titan-plank.mp4.asset.json";
import titanCool from "@/assets/clips/titan-steel-cooldown.mp4.asset.json";

import shadowWarmup from "@/assets/clips/shadow-phantom-warmup.mp4.asset.json";
import shadowSkater from "@/assets/clips/shadow-lateral-skater.mp4.asset.json";
import shadowFeet from "@/assets/clips/shadow-fast-feet.mp4.asset.json";
import shadowTap from "@/assets/clips/shadow-shoulder-tap.mp4.asset.json";
import shadowSprawl from "@/assets/clips/shadow-sprawl.mp4.asset.json";
import shadowStretch from "@/assets/clips/shadow-stretch.mp4.asset.json";

import ariaBreath from "@/assets/clips/aria-seated-breath.mp4.asset.json";
import ariaCatCow from "@/assets/clips/aria-cat-cow.mp4.asset.json";
import ariaWarrior from "@/assets/clips/aria-warrior.mp4.asset.json";
import ariaDog from "@/assets/clips/aria-downward-dog.mp4.asset.json";
import ariaFold from "@/assets/clips/aria-forward-fold.mp4.asset.json";
import ariaSavasana from "@/assets/clips/aria-savasana.mp4.asset.json";

import novaWarmup from "@/assets/clips/nova-guardian-warmup.mp4.asset.json";
import novaPulse from "@/assets/clips/nova-squat-pulse.mp4.asset.json";
import novaBridge from "@/assets/clips/nova-glute-bridge.mp4.asset.json";
import novaLunge from "@/assets/clips/nova-step-through-lunge.mp4.asset.json";
import novaWall from "@/assets/clips/nova-wall-sit.mp4.asset.json";
import novaCool from "@/assets/clips/nova-guardian-cooldown.mp4.asset.json";
import novaBicycle from "@/assets/clips/nova-bicycle-kicks.mp4.asset.json";
import novaCrunch from "@/assets/clips/nova-stomach-crunch.mp4.asset.json";

import stormWarmup from "@/assets/clips/storm-beat-warmup.mp4.asset.json";
import stormStep from "@/assets/clips/storm-step-touch.mp4.asset.json";
import stormGrape from "@/assets/clips/storm-grapevine.mp4.asset.json";
import stormJack from "@/assets/clips/storm-jack-pulse.mp4.asset.json";
import stormSway from "@/assets/clips/storm-hip-sway.mp4.asset.json";
import stormCool from "@/assets/clips/storm-cooldown.mp4.asset.json";

/**
 * Demonstration clips live on the remote asset CDN. The pointer files store a
 * host-relative path, which only resolves when the app is served from that origin.
 * On any other host (Vercel, custom domain, local build) that path 404s and the
 * hero stops moving — so resolve every clip against an absolute CDN origin.
 * Override with VITE_ASSET_BASE_URL if the assets are ever re-hosted.
 */
const ASSET_BASE = (
  import.meta.env['VITE_ASSET_BASE_URL'] ?? "https://neo-fit-nexus.lovable.app"
).replace(/\/$/, "");

const u = (a: { url: string }) =>
  a.url.startsWith("http") ? a.url : `${ASSET_BASE}${a.url}`;


export const CLIP = {
  blazeWarmup: u(blazeWarmup),
  blazeJacks: u(blazeJacks),
  blazeClimbers: u(blazeClimbers),
  blazeBurpee: u(blazeBurpee),
  blazeKnees: u(blazeKnees),
  blazeCool: u(blazeCool),
  titanWarmup: u(titanWarmup),
  titanPushup: u(titanPushup),
  titanSquat: u(titanSquat),
  titanLunge: u(titanLunge),
  titanPlank: u(titanPlank),
  titanCool: u(titanCool),
  shadowWarmup: u(shadowWarmup),
  shadowSkater: u(shadowSkater),
  shadowFeet: u(shadowFeet),
  shadowTap: u(shadowTap),
  shadowSprawl: u(shadowSprawl),
  shadowStretch: u(shadowStretch),
  ariaBreath: u(ariaBreath),
  ariaCatCow: u(ariaCatCow),
  ariaWarrior: u(ariaWarrior),
  ariaDog: u(ariaDog),
  ariaFold: u(ariaFold),
  ariaSavasana: u(ariaSavasana),
  novaWarmup: u(novaWarmup),
  novaPulse: u(novaPulse),
  novaBridge: u(novaBridge),
  novaLunge: u(novaLunge),
  novaWall: u(novaWall),
  novaCool: u(novaCool),
  novaBicycle: u(novaBicycle),
  novaCrunch: u(novaCrunch),
  stormWarmup: u(stormWarmup),
  stormStep: u(stormStep),
  stormGrape: u(stormGrape),
  stormJack: u(stormJack),
  stormSway: u(stormSway),
  stormCool: u(stormCool),
};

/** Every generated demonstration loop is a 5 second seamless take. */
export const CLIP_LOOP_SECONDS = 5;
/** Crossfade window between two exercise loops (seconds). */
export const CLIP_TRANSITION_SECONDS = 0.9;
