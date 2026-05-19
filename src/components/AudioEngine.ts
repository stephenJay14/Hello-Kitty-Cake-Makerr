/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioEngine {
  private ctx: AudioContext | null = null;
  private backgroundInterval: any = null;
  private isBgmPlaying: boolean = false;
  private melodyIndex: number = 0;

  private initCtx() {
    if (!this.ctx) {
      // Lazy initialization of Web Audio API
      // Handles standard global declarations
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Plays a charming high-pitched pastel chime
  public playTap() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Clean sweet pastel chime freq: 880Hz to 1760Hz instantly
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.16);
  }

  // Plays a series of retro 8-bit sweet stars bubbles (baking)
  public playBubble() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const notes = [440, 554, 659, 880];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.08);

        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      }, index * 60);
    });
  }

  // Plays a sweet successful fanfare
  public playSuccess() {
    const ctx = this.initCtx();
    if (!ctx) return;

    const progression = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    progression.forEach((freq, idx) => {
      const timeOffset = idx * 100;
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.26);
      }, timeOffset);
    });
  }

  // Plays a lovely high-sparkle stardust sound (placing toppings)
  public playSparkle() {
    const ctx = this.initCtx();
    if (!ctx) return;

    for (let i = 0; i < 4; i++) {
      const freq = 1200 + Math.random() * 800;
      const delay = i * 40;
      setTimeout(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.07);
      }, delay);
    }
  }

  // Toggle dynamic cute procedurally generated background background music
  public toggleBGM(on: boolean) {
    if (!on) {
      this.isBgmPlaying = false;
      if (this.backgroundInterval) {
        clearInterval(this.backgroundInterval);
        this.backgroundInterval = null;
      }
      return;
    }

    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    const ctx = this.initCtx();
    if (!ctx) return;

    // Sweet pentatonic happy melody loop in F-Major (F, G, A, C, D)
    const melody = [349.23, 392.00, 440.00, 523.25, 587.33, 523.25, 440.00, 392.00];
    const bass = [174.61, 261.63, 196.00, 261.63];

    let step = 0;

    this.backgroundInterval = setInterval(() => {
      if (!this.isBgmPlaying) return;
      const nowCtx = this.initCtx();
      if (!nowCtx) return;

      const osc = nowCtx.createOscillator();
      const gain = nowCtx.createGain();

      // Play soft bell melody notes
      osc.type = 'sine';
      osc.frequency.setValueAtTime(melody[step % melody.length], nowCtx.currentTime);
      gain.gain.setValueAtTime(0.02, nowCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, nowCtx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(nowCtx.destination);
      osc.start();
      osc.stop(nowCtx.currentTime + 0.42);

      // Play matching soft bass note on every beat
      if (step % 2 === 0) {
        const bassOsc = nowCtx.createOscillator();
        const bassGain = nowCtx.createGain();

        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(bass[Math.floor(step / 2) % bass.length], nowCtx.currentTime);
        bassGain.gain.setValueAtTime(0.03, nowCtx.currentTime);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, nowCtx.currentTime + 0.8);

        bassOsc.connect(bassGain);
        bassGain.connect(nowCtx.destination);
        bassOsc.start();
        bassOsc.stop(nowCtx.currentTime + 0.82);
      }

      step++;
    }, 450); // Beating tempo
  }

  public getBgmEnabled() {
    return this.isBgmPlaying;
  }
}

export const sound = new AudioEngine();
