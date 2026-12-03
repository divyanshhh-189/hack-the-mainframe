// Procedural Web Audio API synthesizer for futuristic UI, hacking, and Sentinel ambience.
// No external audio files required — works immediately in any browser after user interaction.

class SoundSystem {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.4;
  private droneOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAmbient();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(
        0.04 * this.volume,
        this.ctx.currentTime,
        0.1
      );
    }
  }

  public startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || this.droneOsc) return;

    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.value = 55; // Low A1 cyber hum

    sub.type = "sine";
    sub.frequency.value = 110.2;

    filter.type = "lowpass";
    filter.frequency.value = 180;
    filter.Q.value = 3;

    gain.gain.value = 0.04 * this.volume;

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    sub.start();

    this.droneOsc = osc;
    this.droneGain = gain;
  }

  public stopAmbient() {
    if (this.droneOsc) {
      try {
        this.droneOsc.stop();
        this.droneOsc.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.droneOsc = null;
      this.droneGain = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    gainLevel = 0.15,
    slideTo?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(gainLevel * this.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  public playClick() {
    this.playTone(780, 0.045, "triangle", 0.12, 980);
  }

  public playTerminalOpen() {
    this.playTone(320, 0.12, "sine", 0.15, 640);
    setTimeout(() => this.playTone(880, 0.14, "triangle", 0.12), 70);
  }

  public playHackSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.18, "triangle", 0.16), idx * 75);
    });
  }

  public playHackError() {
    this.playTone(190, 0.16, "sawtooth", 0.18, 120);
    setTimeout(() => this.playTone(140, 0.22, "sawtooth", 0.18, 95), 110);
  }

  public playPickup() {
    this.playTone(660, 0.1, "sine", 0.14, 1320);
    setTimeout(() => this.playTone(1320, 0.16, "sine", 0.12), 80);
  }

  public playJump() {
    this.playTone(160, 0.12, "sine", 0.1, 340);
  }

  public playPulse() {
    this.playTone(440, 0.28, "sine", 0.14, 140);
  }

  public playAlert() {
    this.playTone(880, 0.12, "square", 0.12, 620);
  }
}

export const soundSystem = new SoundSystem();
