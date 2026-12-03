import { storyState } from "./storyState";

export class StoryAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private padOscA: OscillatorNode | null = null;
  private padOscB: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private rafId = 0;

  async start(): Promise<void> {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    await ctx.resume();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.8);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340;

    const oscA = ctx.createOscillator();
    oscA.type = "triangle";
    oscA.frequency.value = 110;

    const oscB = ctx.createOscillator();
    oscB.type = "sine";
    oscB.frequency.value = 164.81;

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(master);
    master.connect(ctx.destination);

    oscA.start();
    oscB.start();

    this.ctx = ctx;
    this.master = master;
    this.padOscA = oscA;
    this.padOscB = oscB;
    this.filter = filter;

    const modulate = () => {
      if (!this.ctx || !this.filter || !this.padOscB) return;
      const p = storyState.p;
      this.filter.frequency.setTargetAtTime(280 + p * 680, this.ctx.currentTime, 0.15);
      this.padOscB.frequency.setTargetAtTime(164.81 + p * 55, this.ctx.currentTime, 0.2);
      this.rafId = requestAnimationFrame(modulate);
    };
    this.rafId = requestAnimationFrame(modulate);
  }

  stop(): void {
    cancelAnimationFrame(this.rafId);
    if (this.master && this.ctx) {
      try {
        this.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.12);
      } catch {
        // Ignore if context is already closing
      }
    }
    const ctx = this.ctx;
    const oscA = this.padOscA;
    const oscB = this.padOscB;
    this.ctx = null;
    this.master = null;
    this.padOscA = null;
    this.padOscB = null;
    this.filter = null;

    setTimeout(() => {
      try {
        oscA?.stop();
        oscB?.stop();
        void ctx?.close();
      } catch {
        // Ignore cleanup errors
      }
    }, 180);
  }
}
