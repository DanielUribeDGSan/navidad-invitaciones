// Sonidos navideños sintetizados con Web Audio: villancico, cascabeles del trineo,
// "pop" de regalos y silbido del viento. Sin archivos externos.

type Listener = (on: boolean) => void;

const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'E5' → Hz */
const hz = (note: string) => {
  const octave = Number(note.slice(-1));
  return 440 * 2 ** ((12 * (octave + 1) + SEMITONE[note[0]] - 69) / 12);
};

// "Jingle Bells" completo (dominio público): estrofa + coro. [nota, duración en tiempos]
const VERSE: [string, number][] = [
  ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['G4', 3], ['G4', .5], ['G4', .5],
  ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 4],
  ['A4', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['B4', 4],
  ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['E5', 4],
  ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['G4', 4],
  ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 3], ['A4', 1],
  ['A4', 1], ['F5', 1], ['E5', 1], ['D5', 1], ['G5', 1], ['G5', 1], ['G5', 1], ['G5', 1],
  ['A5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
];
const CHORUS: [string, number][] = [
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5], ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
  ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4],
  ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5], ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
];
// Un acorde por compás: [fundamental, quinta]
const CHORD: Record<string, [string, string]> = { C: ['C3', 'G2'], F: ['F2', 'C3'], G: ['G2', 'D3'], D: ['D3', 'A2'], A: ['A2', 'E3'] };
const VERSE_CHORDS = 'C C C F F G G C C C C F F G G C'.split(' ');
const CHORUS_CHORDS = 'C C C C F C D G C C C C F C G C'.split(' ');
const BEAT = 60 / 126;

interface MusicEvent { beat: number; kind: 'melody' | 'bass' | 'chime' | 'shaker'; freq: number; accent: number }
/** La canción completa como lista de eventos en tiempos; al final, 2 compases de silencio. */
const SONG = (() => {
  const events: MusicEvent[] = [];
  let beat = 0;
  for (const [melody, chords, soft] of [[VERSE, VERSE_CHORDS, true], [CHORUS, CHORUS_CHORDS, false]] as const) {
    let b = beat;
    for (const [note, length] of melody) {
      events.push({ beat: b, kind: 'melody', freq: hz(note), accent: soft ? .8 : 1 });
      b += length;
    }
    chords.forEach((chord, bar) => {
      const [root, fifth] = CHORD[chord];
      const at = beat + bar * 4;
      events.push({ beat: at, kind: 'bass', freq: hz(root), accent: 1 }, { beat: at + 2, kind: 'bass', freq: hz(fifth), accent: .8 });
      [1, 3].forEach((off) => events.push({ beat: at + off, kind: 'chime', freq: hz(root) * 4, accent: 1 }));
      for (let e = 0; e < 8; e += 1) events.push({ beat: at + e / 2, kind: 'shaker', freq: 0, accent: e % 2 === 0 ? 1 : .5 });
    });
    beat += chords.length * 4;
  }
  events.sort((x, y) => x.beat - y.beat);
  return { events, length: beat + 8 };
})();

class ChristmasAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private noise: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private songStart = 0;
  private eventIndex = 0;
  private on = false;
  private listeners = new Set<Listener>();

  get enabled() { return this.on; }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  /** Debe llamarse desde un gesto del usuario (click / tap). */
  enable() {
    if (this.on) return;
    if (!this.ctx) this.setup();
    void this.ctx?.resume();
    this.on = true;
    if (this.master && this.ctx) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(.9, this.ctx.currentTime, .15);
    }
    this.startMusic();
    this.listeners.forEach((fn) => fn(true));
  }

  disable() {
    if (!this.on) return;
    this.on = false;
    this.stopMusic();
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .08);
    this.listeners.forEach((fn) => fn(false));
  }

  toggle() { if (this.on) this.disable(); else this.enable(); }

  private setup() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const compressor = ctx.createDynamicsCompressor();
    this.master.connect(compressor).connect(ctx.destination);

    // Reverb "de sala nevada": respuesta al impulso de ruido con caída exponencial
    const length = ctx.sampleRate * 2.4;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = .32;
    this.reverb.connect(wet).connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = .55;
    this.musicBus.connect(this.master);
    this.musicBus.connect(this.reverb);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = .8;
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(this.reverb);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const n = this.noise.getChannelData(0);
    for (let i = 0; i < n.length; i += 1) n[i] = Math.random() * 2 - 1;
  }

  // ───────── Música ─────────
  private startMusic() {
    if (!this.ctx || this.musicTimer !== null) return;
    this.songStart = this.ctx.currentTime + .15;
    this.eventIndex = 0;
    this.scheduleAhead();
    this.musicTimer = window.setInterval(() => this.scheduleAhead(), 150);
  }

  private stopMusic() {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  private scheduleAhead() {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const { events, length } = SONG;
    for (;;) {
      if (this.eventIndex >= events.length) {
        this.eventIndex = 0;
        this.songStart += length * BEAT;
      }
      const event = events[this.eventIndex];
      const time = this.songStart + event.beat * BEAT;
      if (time > now + .6) break;
      // Si la página se trabó y el reloj se adelantó, se saltan las notas viejas
      // en lugar de dispararlas todas de golpe.
      if (time < now - .05) {
        this.songStart += now + .05 - time;
        continue;
      }
      this.playEvent(event, time);
      this.eventIndex += 1;
    }
  }

  private playEvent(event: MusicEvent, time: number) {
    switch (event.kind) {
      case 'melody': this.bell(event.freq, time, .15 * event.accent, 1.2); break;
      case 'bass': this.pluck(event.freq, time, .2 * event.accent); break;
      case 'chime': this.bell(event.freq, time, .028, .45); break;
      case 'shaker': this.shaker(time, .035 * event.accent, this.musicBus); break;
    }
  }

  private bell(freq: number, time: number, volume: number, decay: number, out: AudioNode | null = this.musicBus, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || !out) return;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(volume, time + .006);
    env.gain.exponentialRampToValueAtTime(.0001, time + decay);
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    env.connect(panner).connect(out);
    // parciales armónicos = timbre de caja de música / celesta afinado
    [[1, 1], [2, .28], [3, .07], [4, .035]].forEach(([ratio, amp]) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = freq * ratio;
      g.gain.value = amp;
      osc.connect(g).connect(env);
      osc.start(time);
      osc.stop(time + decay + .05);
    });
  }

  private pluck(freq: number, time: number, volume: number) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(volume, time + .01);
    env.gain.exponentialRampToValueAtTime(.0001, time + BEAT * 1.8);
    osc.connect(filter).connect(env).connect(this.musicBus);
    osc.start(time);
    osc.stop(time + BEAT * 2);
  }

  private shaker(time: number, volume: number, out: AudioNode | null, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || !out || !this.noise) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    const env = ctx.createGain();
    env.gain.setValueAtTime(volume, time);
    env.gain.exponentialRampToValueAtTime(.0001, time + .07);
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    src.connect(filter).connect(env).connect(panner).connect(out);
    src.start(time, Math.random() * .8, .09);
  }

  // ───────── Efectos ─────────
  /** Sacudida de cascabeles del trineo. pan: -1..1, volume: 0..1 */
  sleighBells(pan: number, volume: number) {
    const ctx = this.ctx;
    if (!this.on || !ctx) return;
    const t = ctx.currentTime;
    const p = Math.max(-1, Math.min(1, pan));
    for (let i = 0; i < 4; i += 1) {
      const time = t + i * .045 + Math.random() * .02;
      this.bell(2400 + Math.random() * 1600, time, .025 * volume, .25, this.sfxBus, p);
      this.shaker(time, .055 * volume, this.sfxBus, p);
    }
  }

  /** Regalo que se abre en chispas */
  pop(pan = 0, volume = 1) {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + .12);
    env.gain.setValueAtTime(.18 * volume, t);
    env.gain.exponentialRampToValueAtTime(.0001, t + .16);
    osc.connect(env).connect(panner).connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + .2);
    // destellos mágicos ascendentes
    // destellos en Do mayor para que no choquen con el villancico
    ['C6', 'E6', 'G6'].forEach((n, i) => this.bell(hz(n), t + .05 + i * .06, .035 * volume, .5, this.sfxBus, pan));
  }

  /** Silbido de viento cuando el trineo pasa cerca */
  whoosh(pan = 0, volume = 1) {
    const ctx = this.ctx;
    if (!this.on || !ctx || !this.noise || !this.sfxBus) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.exponentialRampToValueAtTime(1800, t + .7);
    filter.frequency.exponentialRampToValueAtTime(400, t + 1.6);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(.12 * volume, t + .6);
    env.gain.exponentialRampToValueAtTime(.0001, t + 1.7);
    const panner = ctx.createStereoPanner();
    const p = Math.max(-1, Math.min(1, pan));
    panner.pan.setValueAtTime(-p, t);
    panner.pan.linearRampToValueAtTime(p, t + 1.6);
    src.connect(filter).connect(env).connect(panner).connect(this.sfxBus);
    src.start(t);
    src.stop(t + 1.8);
  }
}

export const christmasAudio = new ChristmasAudio();
