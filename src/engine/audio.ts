class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
        this.streamDest = this.ctx.createMediaStreamDestination();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public getRecordingAudioStream(): MediaStream | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.streamDest) return null;
    // Play a tiny silent pulse so MediaRecorder sees an active audio track immediately
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(this.streamDest);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // ignore
    }
    return this.streamDest.stream;
  }

  private tone(
    f1: number,
    f2: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.09,
    delay = 0
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (this.streamDest) {
        gain.connect(this.streamDest);
      }
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch {
      // ignore audio context errors
    }
  }

  public tick() {
    this.tone(900, 600, 0.045, 'square', 0.025);
  }

  public tock() {
    this.tone(240, 90, 0.09, 'triangle', 0.2);
  }

  public pop() {
    this.tone(420, 920, 0.12, 'sine', 0.11);
  }

  public cheer() {
    [523, 659, 784].forEach((f, i) => this.tone(f, f * 1.03, 0.16, 'triangle', 0.09, i * 0.07));
  }

  public win() {
    [523, 659, 784, 1047].forEach((f, i) =>
      this.tone(f, f * 1.01, 0.26, 'triangle', 0.12, i * 0.11)
    );
  }
}

export const studioAudio = new StudioAudioEngine();
