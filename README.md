# Rhythmic Foundation Studio

A proper browser-based music studio starting from a strong rhythmic idea.

## Features
- 16-step multi-track sequencer
- Drum tracks: kick, snare, hi-hat, clap (synthesized with Tone.js)
- Melodic synth track
- Play / Stop transport
- BPM control
- Visual current-step indicator
- Adaptive-ready UI
- TanStack Router

## Run
```bash
npm ci
npm run dev
```

Click **Play** to start the AudioContext (browser requirement).

## Tech
- React + Vite
- Tone.js (Web Audio)
- TanStack Router

## Related
- Visuals: https://github.com/SalesSquad/rhythmic-foundation-visuals
- Concept: https://github.com/SalesSquad/rhythmic-foundation
- UI experiments: https://github.com/SalesSquad/rhythmic-foundation-ui

This is the foundation for a full in-browser DAW. Expand with samples, effects, piano roll, export, or AI-generated patterns.

## Verify a clean build
```bash
npm ci
npm run build
npx playwright install chromium
npm test
```

The build generates TanStack's route tree before checking TypeScript. The
Chromium test runs the production build and checks synthesized Web Audio output
in-memory; it does not capture microphones or play recordings. Use
`CHROMIUM_PATH=/path/to/chromium npm test` with an existing Chromium binary.
