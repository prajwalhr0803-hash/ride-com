# On-device wake-word detector that only listens during a ride

**Commit:** 4e451fc · **Date:** 2026-12-27 · **Feature:** wake word (phase-1 prototype)

## What was completed

- `src/voice/wakeWordDetector.ts`: `WakeWordDetector` wraps a mockable `AudioSource` (microphone level input) and detects a wake word from mic level, only while armed during an active ride.
- `arm()` / `disarm()` gate listening to an active ride; disarm stops listening.
- `startListening()` / `stopListening()` are idempotent and safe when not started.
- When mic level exceeds the threshold (default 0.8) while armed, a `WakeWordEvent` (`{ type: 'wake-word', recordedAt }`) is fired via `onWakeWord(callback)`, then listening stops until re-armed.
- `src/voice/wakeWordDetector.test.ts`: 9 tests covering arm/disarm state, armed/not-armed gating, threshold firing, below-threshold suppression, idempotent start, safe stop, and no double-stop.

## How the code works

- `AudioSource` is an injected interface, so the native microphone module (expo-av / expo-device audio) is easy to mock in tests and swap later for a real implementation.
- The detector holds no ride state itself; the caller arms it when a ride starts and disarms when it ends, satisfying the "listens only during a ride" requirement from the architecture doc.
- After a detection, listening stops and the detector must be re-armed to listen again, preventing repeated firing on a single utterance.

## Where it lives

- `apps/mobile/src/voice/wakeWordDetector.ts`
- `apps/mobile/src/voice/wakeWordDetector.test.ts`

## Follow-up (not in this commit)

- Real microphone backing via expo-av / expo-device with foreground service so listening survives the app being backgrounded.
- Wire arm/disarm into ride start/end once ride state exists in the mobile shell.
- Integrate with the assistant (Gemini Live) invocation once the assistant microservice (phase 4) is scaffolded.
