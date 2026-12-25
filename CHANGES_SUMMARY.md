# Workout Video & Playback Changes Summary

**Date:** 2026-12-23  
**Project:** `neo-fit-nexus-main`

---

## 1. Videos Added & Where They Are Stored

All source videos remain in the root `videos/` folder. Web-optimized copies (plus auto-generated poster thumbnails) are stored in:

```
neo-fit-nexus-main/public/videos/
```

| Workout Type | Exercise Name | Original Source File | Stored Video Path (served as URL) | Poster Thumbnail Path |
| --- | --- | --- | --- | --- |
| **Bed Workout** | Abdominal Crunch | `videos/Abdominal Crunch.mp4` | `neo-fit-nexus-main/public/videos/abdominal-crunch.mp4` (`/videos/abdominal-crunch.mp4`) | `neo-fit-nexus-main/public/videos/abdominal-crunch.jpg` (`/videos/abdominal-crunch.jpg`) |
| **Bed Workout** | Glute Bridge | `videos/Glute Bridge.mp4` | `neo-fit-nexus-main/public/videos/glute-bridge.mp4` (`/videos/glute-bridge.mp4`) | `neo-fit-nexus-main/public/videos/glute-bridge.jpg` (`/videos/glute-bridge.jpg`) |
| **Bed Workout** | Lying Leg Raise | `videos/Lying Leg Raise.mp4` | `neo-fit-nexus-main/public/videos/lying-leg-raise.mp4` (`/videos/lying-leg-raise.mp4`) | `neo-fit-nexus-main/public/videos/lying-leg-raise.jpg` (`/videos/lying-leg-raise.jpg`) |
| **Strength Workout** | Bodyweight Squat | `videos/Bodyweight Squat.mp4` | `neo-fit-nexus-main/public/videos/bodyweight-squat.mp4` (`/videos/bodyweight-squat.mp4`) | `neo-fit-nexus-main/public/videos/bodyweight-squat.jpg` (`/videos/bodyweight-squat.jpg`) |
| **Strength Workout** | Burpee | `videos/Burpee.mp4` | `neo-fit-nexus-main/public/videos/burpee.mp4` (`/videos/burpee.mp4`) | `neo-fit-nexus-main/public/videos/burpee.jpg` (`/videos/burpee.jpg`) |
| **Strength Workout** | Dumbbell Front Raise | `videos/Dumbbell Front Raise.mp4` | `neo-fit-nexus-main/public/videos/dumbbell-front-raise.mp4` (`/videos/dumbbell-front-raise.mp4`) | `neo-fit-nexus-main/public/videos/dumbbell-front-raise.jpg` (`/videos/dumbbell-front-raise.jpg`) |

*(Poster `.jpg` thumbnails were extracted from each video at `0.5s` using `ffmpeg`.)*

---

## 2. Old Videos Removed from Workouts

### Bed Workout (`BED` in `src/lib/online-plan.ts`)
Removed these 6 old entries from the Bed Workout pool:
- Stomach Crunches
- Bicycle Kicks
- Glute Bridges
- Bed Activation
- Bed Cooldown
- Shadow Stretch

### Strength Workout (`STRENGTH` in `src/lib/online-plan.ts`)
Removed these 6 old entries from the Strength Workout pool:
- Pike Push-Ups
- Tricep Dips
- Bodyweight Squats
- Reverse Lunges
- Wall Sit Hold
- Squat Pulses

> **Note:** Shared CDN asset definitions in `src/lib/clips.ts` and `src/lib/poses.ts` were left untouched because other workout categories (such as Morning Ritual and hero plans) still reference them.

---

## 3. Code Changes Made

### A. `neo-fit-nexus-main/src/lib/online-plan.ts`
- Replaced the `BED` pool with: **Abdominal Crunch**, **Glute Bridge**, and **Lying Leg Raise**, pointing to `/videos/*.mp4` and `/videos/*.jpg`.
- Replaced the `STRENGTH` pool with: **Bodyweight Squat**, **Burpee**, and **Dumbbell Front Raise**, pointing to `/videos/*.mp4` and `/videos/*.jpg`.
- Updated `ROUTINE` indices for all four trainer avatars so they only reference indices `0`, `1`, and `2`:
  - **Bed Workout (`bed`):**
    - `kai`: `[0, 1, 2]`
    - `riya`: `[1, 0, 2]`
    - `arjun`: `[2, 1, 0]`
    - `mira`: `[0, 2, 1]`
  - **Strength Workout (`strength`):**
    - `kai`: `[0, 1, 2]`
    - `riya`: `[2, 1, 0]`
    - `arjun`: `[0, 2, 1]`
    - `mira`: `[1, 0, 2]`
- No other workout types (`morning-ritual`, `yoga`, `dance`) were modified.

### B. `neo-fit-nexus-main/src/lib/voice-sync.ts`
- Added cue timing anchors in `ANCHORS` for the 6 new exercises:
  - `Abdominal Crunch`
  - `Glute Bridge`
  - `Lying Leg Raise`
  - `Bodyweight Squat`
  - `Burpee`
  - `Dumbbell Front Raise`

### C. `neo-fit-nexus-main/src/components/flex/hero-stage.tsx`
- Guarded the look-ahead interpolation video (`ghostRef`) so it skips overlapping seeks while `g.seeking` is true and stays hidden until seeking finishes.
- Disabled the `ghostRef` double-video frame-interpolation layer (`interpOn` initialized and kept `false`). Because the videos are `24fps` and `SMOOTH_FPS_TARGET` is `40`, every video had been triggering a hidden second `<video>` element seeking on every animation frame, causing buffering, decoder stalls, and double-image ghost frames in both Bed and Strength workouts.

---

## 4. Video Optimization (Buffering Fix)

All 6 videos in `neo-fit-nexus-main/public/videos/` were re-encoded with `ffmpeg` using:

```bash
-c:v libx264 -preset fast -crf 23 -g 12 -keyint_min 12 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an
```

- Adds a keyframe every `12` frames (~0.5s) for smooth looping and seeking.
- Moves the `moov` atom to the beginning (`+faststart`) so playback starts immediately.
- Strips unused audio tracks (`-an`) since workout demo clips always play muted.
- Uses `yuv420p` H.264 for broad browser compatibility.

| Stored Video | Original Size | Optimized Size | Original Keyframes | Optimized Keyframes |
| --- | ---: | ---: | ---: | ---: |
| `abdominal-crunch.mp4` | 3.09 MB | 1.75 MB | 1 | 20 |
| `bodyweight-squat.mp4` | 1.24 MB | 0.68 MB | 10 | 20 |
| `burpee.mp4` | 1.34 MB | 0.69 MB | 10 | 20 |
| `dumbbell-front-raise.mp4` | 3.08 MB | 2.99 MB | 1 | 20 |
| `glute-bridge.mp4` | 0.58 MB | 0.25 MB | 9 | 18 |
| `lying-leg-raise.mp4` | 1.00 MB | 0.46 MB | 10 | 20 |

---

## 5. Verification

- Ran `npx tsc --noEmit` in `neo-fit-nexus-main` — passed with exit code `0` (no TypeScript errors).
- Confirmed all 6 MP4 files and 6 JPG poster files exist in `neo-fit-nexus-main/public/videos/`.
