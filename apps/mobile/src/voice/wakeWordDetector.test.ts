import { beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import type { AudioSource, WakeWordEvent } from "./wakeWordDetector";
import { WakeWordDetector as WakeWordDetectorClass } from "./wakeWordDetector";

function makeAudio() {
  let onLevel: ((level: number) => void) | null = null;
  const startMock: Mock<(cb: (level: number) => void) => Promise<void>> = vi.fn(
    (cb) => {
      onLevel = cb;
      return Promise.resolve();
    },
  );
  const stopMock: Mock<() => Promise<void>> = vi.fn(() => {
    onLevel = null;
    return Promise.resolve();
  });
  const audio: AudioSource = {
    startListening: startMock,
    stopListening: stopMock,
  };
  return {
    audio,
    startMock,
    stopMock,
    pushLevel: (level: number) => {
      onLevel?.(level);
    },
  };
}

function makeDetector(audio: AudioSource, options = {}) {
  return new WakeWordDetectorClass(audio, options);
}

function event(recordedAt: number): WakeWordEvent {
  return { type: 'wake-word', recordedAt };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('WakeWordDetector', () => {
  it('arms and reports armed state', () => {
    const { audio } = makeAudio();
    const detector = makeDetector(audio);
    expect(detector.isArmed()).toBe(false);
    detector.arm();
    expect(detector.isArmed()).toBe(true);
  });

  it('disarms and stops listening', async () => {
    const { audio, startMock } = makeAudio();
    const detector = makeDetector(audio);
    detector.arm();
    await detector.startListening();
    expect(startMock).toHaveBeenCalledTimes(1);
    detector.disarm();
    expect(detector.isArmed()).toBe(false);
    expect(audio.stopListening).toHaveBeenCalled();
  });

  it('does not start listening when not armed', async () => {
    const { audio, startMock } = makeAudio();
    const detector = makeDetector(audio);
    await detector.startListening();
    expect(startMock).not.toHaveBeenCalled();
    expect(detector.isListening()).toBe(false);
  });

  it('fires wake word when level exceeds threshold while armed', async () => {
    const { audio, pushLevel } = makeAudio();
    const detector = makeDetector(audio, { threshold: 0.8 });
    const handler = vi.fn();
    detector.onWakeWord(handler);
    detector.arm();
    await detector.startListening();
    pushLevel(0.9);
    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler).toHaveBeenCalledWith(event(expect.any(Number)));
    expect(detector.isListening()).toBe(false);
    expect(audio.stopListening).toHaveBeenCalled();
  });

  it('does not fire when level is below threshold while armed', async () => {
    const { audio, pushLevel } = makeAudio();
    const detector = makeDetector(audio, { threshold: 0.8 });
    const handler = vi.fn();
    detector.onWakeWord(handler);
    detector.arm();
    await detector.startListening();
    pushLevel(0.5);
    expect(handler).not.toHaveBeenCalled();
    expect(detector.isListening()).toBe(true);
  });

  it('does not fire when disarmed even with high level', async () => {
    const { audio, pushLevel } = makeAudio();
    const detector = makeDetector(audio, { threshold: 0.8 });
    const handler = vi.fn();
    detector.onWakeWord(handler);
    detector.arm();
    await detector.startListening();
    detector.disarm();
    pushLevel(0.9);
    expect(handler).not.toHaveBeenCalled();
    expect(detector.isListening()).toBe(false);
  });

  it('startListening is idempotent while already listening', async () => {
    const { audio, startMock } = makeAudio();
    const detector = makeDetector(audio);
    detector.arm();
    await detector.startListening();
    await detector.startListening();
    expect(startMock).toHaveBeenCalledTimes(1);
    expect(detector.isListening()).toBe(true);
  });

  it('stopListening is safe when never started', async () => {
    const { audio } = makeAudio();
    const detector = makeDetector(audio);
    await expect(detector.stopListening()).resolves.toBeUndefined();
    expect(detector.isListening()).toBe(false);
  });

  it('stops listening after a wake word and disarm does not double-stop', async () => {
    const { audio, pushLevel, stopMock } = makeAudio();
    const detector = makeDetector(audio, { threshold: 0.8 });
    const handler = vi.fn();
    detector.onWakeWord(handler);
    detector.arm();
    await detector.startListening();
    pushLevel(0.9); // triggers + stops
    expect(stopMock).toHaveBeenCalledTimes(1);
    detector.disarm(); // already stopped, no extra stop call
    expect(stopMock).toHaveBeenCalledTimes(1);
    expect(detector.isListening()).toBe(false);
  });
});
