<!-- agent-layout:map:v1 -->
# Agent guide for SalesSquad/rhythmic-foundation-studio

## Purpose and ownership

This guide covers work in `SalesSquad/rhythmic-foundation-studio`.
A browser step sequencer with drum and synth audio.
Start with the project description in [`README.md`](../../README.md).
Confirm the responsible maintainer through the current project assignment or pull request.

## Source map

- Project contents — [`src`](../../src).
- Project definition — [`package.json`](../../package.json), [`index.html`](../../index.html).

## Develop and verify

Read [`README.md`](../../README.md) before selecting a change.
Choose a focused check from [`package.json`](../../package.json) and record the exact command and result.

## Research and handoff

Check prior issues, pull requests, source material and verified results before repeating work. Keep private inputs with their authorized owner. Record the source revision, result, evidence and remaining limits in the current task or pull request.
<!-- agent-layout:map:end sha256=46a68da6e22e0fc3fd3f7cc1a8af5eafa6ad1ca5533c0df36be4497ec3a8e0ce -->


## Project-specific routes

- [`package.json`](../../package.json): declared Vite and TypeScript scripts.
- [`src/main.tsx`](../../src/main.tsx): browser entry and route setup.
- [`src/routes/index.tsx`](../../src/routes/index.tsx): primary product route.

**Verification and limits**

- The source declares `npm run dev` and `npm run build`.
- Use `npm ci`, `npm run build` and `npm test`; follow the README for browser setup. The playback smoke test measures synthesized Web Audio output from the production build.

Confirm transport, tempo and audio in a real browser. Do not assume stem export or persistence.
