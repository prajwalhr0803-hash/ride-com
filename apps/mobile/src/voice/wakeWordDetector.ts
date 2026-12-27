/** On-device wake-word detector that only listens during an active ride. */

export interface WakeWordEvent {
  type: 'wake-word';
  /** Device time, ms since epoch, when the wake word was detected. */
  recordedAt: number;
}

/** Minimal microphone/audio input the detector reads from. Easy to mock in tests. */
export interface AudioSource {
  startListening(onLevel: (level: number) => void): Promise<void>;
  stopListening(): Promise<void>;
}

/** Options for the wake-word detector. */
export interface WakeWordOptions {
  /** Audio level (0-1) above which a wake word is assumed detected. Default 0.8. */
  threshold?: number;
}

/** Detects a wake word from microphone level, only while armed (during a ride). */
export class WakeWordDetector {
  private armed = false;
  private listening = false;
  private wakeWordHandler?: (event: WakeWordEvent) => void;

  constructor(
    private readonly audio: AudioSource,
    private readonly options: WakeWordOptions = {},
  ) {}

  /** Arm the detector (only during an active ride). */
  arm(): void {
    this.armed = true;
  }

  /** Disarm the detector (ride ended or wake word disabled). Stops listening. */
  disarm(): void {
    this.armed = false;
    void this.stopListening();
  }

  /** Whether the detector is armed (listening is permitted). */
  isArmed(): boolean {
    return this.armed;
  }

  /** Whether the detector is currently listening to the microphone. */
  isListening(): boolean {
    return this.listening;
  }

  /** Register the handler invoked when a wake word is detected. */
  onWakeWord(callback: (event: WakeWordEvent) => void): void {
    this.wakeWordHandler = callback;
  }

  /** Start listening to the microphone if armed. Safe to call when already listening. */
  async startListening(): Promise<void> {
    if (!this.armed || this.listening) return;
    this.listening = true;
    await this.audio.startListening((level) => this.onAudioLevel(level));
  }

  /** Stop listening to the microphone. Safe to call when not listening. */
  async stopListening(): Promise<void> {
    if (!this.listening) return;
    this.listening = false;
    await this.audio.stopListening();
  }

  private onAudioLevel(level: number): void {
    if (!this.armed) {
      void this.stopListening();
      return;
    }
    if (level >= (this.options.threshold ?? 0.8)) {
      this.trigger();
    }
  }

  private trigger(): void {
    const handler = this.wakeWordHandler;
    if (!handler) return;
    const event: WakeWordEvent = { type: 'wake-word', recordedAt: Date.now() };
    handler(event);
    // Stop listening after detection; re-arm to listen again.
    void this.stopListening();
  }
}
