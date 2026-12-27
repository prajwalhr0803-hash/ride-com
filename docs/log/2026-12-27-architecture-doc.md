# Architecture and feasibility document

**Commit:** `b594d4d` · **Date:** 2026-12-27 · **Feature:** project planning

## What was completed

Added the draft architecture and feasibility analysis for the group ride
app: motorcycle rides of 2–30 riders on Android and iOS. Covers provider
decisions (Mapbox over Google for offline maps), the three-tier tracking
transport, separation-alert spec, SOS/pullover behaviour, spectator mode,
voice assistant pipeline, data model, API surface and build order.

## How the code works

No code. This document is the source of truth the monorepo follows: its
build order sequences the work, its data model becomes the Prisma schema,
and its numeric specs (2 km alert / 1.5 km clear / 20 s hold / 30 s stale)
are locked as tested constants in `packages/shared/src/constants/ride.ts`.

## Where it lives

- `Group ride app architecture and feasibility.md` — repo root, canonical draft.
