import { celebrationConfig } from "@/config/celebration.config";

/**
 * Party music. Plays an MP3 if `music.musicUrl` is configured and playable,
 * otherwise a lightweight WebAudio synthesizer. Must be started after a user gesture.
 */
class PartyAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private mp3: HTMLAudioElement | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private muted = false;
  playing = false;

  /** Call inside a click / key handler. */
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = celebrationConfig.music.volume;
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate;
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      void this.ctx.resume();
    } catch {
      /* audio unavailable */
    }
  }

  start() {
    if (this.playing) return;
    this.playing = true;
    const url = celebrationConfig.music.musicUrl;
    if (url) {
      const a = new Audio(url);
      a.loop = true;
      a.volume = celebrationConfig.music.volume;
      a.muted = this.muted;
      a.onerror = () => { this.mp3 = null; this.startSynth(); };
      this.mp3 = a;
      a.play().catch(() => { this.mp3 = null; this.startSynth(); });
      return;
    }
    this.startSynth();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.mp3) this.mp3.muted = m;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : celebrationConfig.music.volume, this.ctx.currentTime, 0.01);
  }

  isMuted() { return this.muted; }

  /** Abrupt stop. */
  stop() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.mp3) { this.mp3.pause(); this.mp3 = null; }
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setValueAtTime(0, this.ctx.currentTime);
      // restore volume for a potential next start
      const m = this.master;
      setTimeout(() => { if (!this.playing) m.gain.value = this.muted ? 0 : celebrationConfig.music.volume; }, 400);
    }
  }

  private startSynth() {
    if (!this.ctx || !this.master) return;
    if (this.timer) clearInterval(this.timer);
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.value = this.muted ? 0 : celebrationConfig.music.volume;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.05;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }

  private schedule() {
    if (!this.ctx) return;
    const stepDur = 60 / celebrationConfig.music.bpm / 4;
    while (this.nextTime < this.ctx.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  private playStep(step: number, t: number) {
    const s = step % 16;
    const bar = Math.floor(step / 16);
    const prog = celebrationConfig.music.progression;
    const root = prog[bar % prog.length];
    if (s % 4 === 0) this.kick(t);
    if (s === 4 || s === 12) this.noise(t, 0.12, 1800, 0.35);
    if (s % 4 === 2) this.noise(t, 0.08, 7000, 0.22);
    else if (s % 2 === 1) this.noise(t, 0.03, 9000, 0.07);
    if (s % 2 === 0) this.tone(t, this.freq(root - 12 + (s % 8 === 6 ? 12 : 0)), 0.18, "sawtooth", 0.2, 500);
    const arp = [0, 7, 12, 15, 12, 7, 10, 3];
    if (s % 2 === 0 || s % 4 === 3) this.tone(t, this.freq(root + 12 + arp[(s / 2 + bar) % 8 | 0]), 0.14, "square", 0.08, 2400);
    if (s === 0) this.tone(t, this.freq(root + 24), 0.5, "triangle", 0.1, 3000);
  }

  private freq(m: number) { return 440 * Math.pow(2, (m - 69) / 12); }

  private kick(t: number) {
    if (!this.ctx || !this.master) return;
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.25);
  }

  private noise(t: number, dur: number, hp: number, vol: number) {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(this.master); src.start(t); src.stop(t + dur + 0.02);
  }

  private tone(t: number, f: number, dur: number, type: OscillatorType, vol: number, cutoff: number) {
    if (!this.ctx || !this.master) return;
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = cutoff;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
}

export const partyAudio = new PartyAudio();
