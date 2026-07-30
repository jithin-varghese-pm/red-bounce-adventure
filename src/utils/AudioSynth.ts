/**
 * AudioSynth
 * ----------
 * All game sound is generated on the fly with the Web Audio API - there are
 * no audio files, so nothing is copyrighted. Each effect is a short envelope
 * over one or two oscillators. A single AudioContext is lazily created and
 * resumed on the first user gesture (browsers block audio before that).
 */

export type SoundName = 'jump' | 'collect' | 'switch' | 'goal' | 'gameover' | 'bounce';

export class AudioSynth {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;

  /** Create/resume the context. Must be called from a user-gesture handler. */
  unlock(): void {
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  toggleMuted(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(name: SoundName): void {
    if (this.muted || !this.ctx || !this.master) return;
    switch (name) {
      case 'jump':
        this.blip(420, 620, 0.14, 'square', 0.22);
        break;
      case 'bounce':
        this.blip(260, 180, 0.09, 'sine', 0.12);
        break;
      case 'collect':
        this.arp([660, 880, 1180], 0.07, 'triangle', 0.2);
        break;
      case 'switch':
        this.blip(180, 500, 0.18, 'sawtooth', 0.2);
        break;
      case 'goal':
        this.arp([523, 659, 784, 1046], 0.13, 'triangle', 0.28);
        break;
      case 'gameover':
        this.blip(360, 90, 0.5, 'sawtooth', 0.25);
        break;
    }
  }

  /** A single tone that glides from `from` Hz to `to` Hz. */
  private blip(
    from: number,
    to: number,
    dur: number,
    type: OscillatorType,
    vol: number,
  ): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master!);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  /** A quick upward run of notes (used for pickups / fanfares). */
  private arp(
    freqs: number[],
    step: number,
    type: OscillatorType,
    vol: number,
  ): void {
    const ctx = this.ctx!;
    freqs.forEach((f, i) => {
      const t0 = ctx.currentTime + i * step;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + step * 1.4);
      osc.connect(gain).connect(this.master!);
      osc.start(t0);
      osc.stop(t0 + step * 1.5);
    });
  }
}
