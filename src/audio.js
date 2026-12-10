(function (root) {
  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * One musical theme per lesson, with varied keys, chord progressions,
   * lead instruments, and rhythmic feels.
   * Each `melody` has 8 entries (for the 8 half-beats in a 4/4 bar) of MIDI offsets
   * relative to the current bar's chord root, or `null` for silence.
   */
  const LESSON_THEMES = {
    'lesson-1': {
      // C Major Steady March
      roots: [48, 48, 43, 48], // C3, C3, G2, C3
      melody: [12, null, 16, null, 19, null, 16, null],
      leadWave: 'triangle',
      bassWave: 'triangle',
      leadGain: 0.09,
      shaker: false,
      padHold: false,
    },
    'lesson-2': {
      // F Major Bouncy Toybox
      roots: [53, 50, 46, 48], // F3, D3, Bb2, C3
      melody: [12, null, 19, 16, null, 19, 24, null],
      leadWave: 'sine',
      bassWave: 'triangle',
      leadGain: 0.095,
      shaker: false,
      padHold: false,
    },
    'lesson-3': {
      // A Minor Mystery Detective
      roots: [45, 45, 41, 40], // A2, A2, F2, E2
      melody: [null, 15, 12, null, 19, null, 15, null],
      leadWave: 'triangle',
      bassWave: 'sine',
      leadGain: 0.09,
      shaker: false,
      padHold: false,
    },
    'lesson-4': {
      // G Major Funky Backbeat (accents on beats 2 & 4)
      roots: [43, 48, 45, 50], // G2, C3, A2, D3
      melody: [null, null, 16, 19, null, null, 19, 14],
      leadWave: 'sawtooth',
      bassWave: 'triangle',
      leadGain: 0.055,
      shaker: true,
      padHold: false,
    },
    'lesson-5': {
      // D Major Bright Pop
      roots: [50, 45, 47, 43], // D3, A2, B2, G2
      melody: [12, 16, 19, null, 24, null, 19, 16],
      leadWave: 'sine',
      bassWave: 'triangle',
      leadGain: 0.095,
      shaker: true,
      padHold: false,
    },
    'lesson-6': {
      // E Minor Arcade Chiptune
      roots: [40, 43, 45, 47], // E2, G2, A2, B2
      melody: [12, 15, 19, 15, 24, 19, 15, 12],
      leadWave: 'square',
      bassWave: 'triangle',
      leadGain: 0.042,
      shaker: true,
      padHold: false,
    },
    'lesson-7': {
      // Bb Major Crisp Stop-Time
      roots: [46, 51, 48, 53], // Bb2, Eb3, C3, F3
      melody: [12, 19, null, null, 16, 24, null, null],
      leadWave: 'triangle',
      bassWave: 'sawtooth',
      leadGain: 0.085,
      shaker: true,
      padHold: false,
    },
    'lesson-8': {
      // C Major Sunny Island Kalimba
      roots: [48, 45, 41, 43], // C3, A2, F2, G2
      melody: [16, null, 19, 24, null, 19, 16, 14],
      leadWave: 'sine',
      bassWave: 'sine',
      leadGain: 0.1,
      shaker: true,
      padHold: false,
    },
    'lesson-9': {
      // G Major Call & Response (alternates phrase on odd/even bars)
      roots: [43, 43, 48, 50],
      melody: [12, 16, 19, 24, null, null, null, null],
      altMelody: [null, null, null, null, 19, 16, 14, 12],
      leadWave: 'triangle',
      bassWave: 'triangle',
      leadGain: 0.09,
      shaker: false,
      padHold: false,
    },
    'lesson-10': {
      // A Minor Synthwave Runner (driving 8th bass & shimmering arp)
      roots: [45, 41, 48, 43], // A2, F2, C3, G2
      melody: [12, 19, 24, 19, 15, 19, 24, 19],
      leadWave: 'sawtooth',
      bassWave: 'square',
      leadGain: 0.045,
      shaker: true,
      padHold: false,
    },
    'lesson-11': {
      // Eb Major Candy Pop
      roots: [51, 48, 44, 46], // Eb3, C3, Ab2, Bb2
      melody: [null, 19, 16, null, 24, 22, 19, null],
      leadWave: 'sine',
      bassWave: 'triangle',
      leadGain: 0.095,
      shaker: true,
      padHold: false,
    },
    'lesson-12': {
      // F Major Ceremonial Half-Note Anthem (warm 2-beat sustained chords)
      roots: [53, 48, 50, 46], // F3, C3, D3, Bb2
      melody: [12, null, null, null, 19, null, null, null],
      leadWave: 'triangle',
      bassWave: 'sine',
      leadGain: 0.09,
      shaker: false,
      padHold: true,
    },
    'lesson-13': {
      // D Minor Dramatic Contrast
      roots: [50, 46, 48, 45], // D3, Bb2, C3, A2
      melody: [12, null, null, null, 15, 19, 24, 19],
      leadWave: 'triangle',
      bassWave: 'triangle',
      leadGain: 0.085,
      shaker: true,
      padHold: true,
    },
    'lesson-14': {
      // G Major 12-Bar Adventure Quest (3-section chord journey)
      roots: [43, 47, 48, 50, 45, 43, 48, 50, 47, 45, 48, 50],
      melody: [12, 16, 19, 16, 24, 19, 16, 14],
      altMelody: [19, 24, 26, 24, 19, 16, 14, 12],
      leadWave: 'triangle',
      bassWave: 'triangle',
      leadGain: 0.085,
      shaker: true,
      padHold: false,
    },
    'lesson-15': {
      // E Minor Hyper-Speed Runner
      roots: [40, 48, 47, 43, 45, 43, 42, 47],
      melody: [12, 19, 15, 24, 19, 15, 19, 12],
      leadWave: 'square',
      bassWave: 'sawtooth',
      leadGain: 0.04,
      shaker: true,
      padHold: false,
    },
    'lesson-16': {
      // C Japanese Matsuri Festival Finale (Yo pentatonic scale)
      roots: [48, 48, 41, 43, 45, 41, 43, 48],
      melody: [12, 14, 17, 19, 24, 19, 17, 14],
      altMelody: [19, 24, 26, 24, 19, 17, 14, 12],
      leadWave: 'triangle',
      bassWave: 'triangle',
      leadGain: 0.095,
      shaker: true,
      padHold: false,
    },
    'lesson-17': {
      roots: [50, 45, 48, 43],
      melody: [12, null, 16, 19, null, 16, 12, null],
      leadWave: 'triangle',
      bassWave: 'sine',
      leadGain: 0.08,
      shaker: false,
      padHold: false,
    },
    'lesson-18': {
      roots: [43, 48, 41, 46],
      melody: [12, 15, 19, 15, 12, 19, 22, 19],
      leadWave: 'sawtooth',
      bassWave: 'triangle',
      leadGain: 0.045,
      shaker: false,
      padHold: false,
    },
    'lesson-19': {
      roots: [48, 43, 46, 41],
      melody: [12, 19, 12, 16, 19, 12, 16, 19],
      leadWave: 'square',
      bassWave: 'triangle',
      leadGain: 0.04,
      shaker: false,
      padHold: false,
    },
    'lesson-20': {
      roots: [51, 46, 48, 44],
      melody: [12, null, 16, 19, 24, null, 19, 16],
      leadWave: 'sine',
      bassWave: 'triangle',
      leadGain: 0.085,
      shaker: false,
      padHold: false,
    },
    'lesson-21': {
      roots: [48, 43, 41, 46],
      melody: [null, 16, 19, null, null, 16, 12, null],
      leadWave: 'sine',
      bassWave: 'sine',
      leadGain: 0.09,
      shaker: false,
      padHold: false,
    },
    'lesson-22': {
      roots: [45, 48, 43, 41],
      melody: [null, 12, 19, 16, null, 19, 16, 12],
      leadWave: 'sawtooth',
      bassWave: 'triangle',
      leadGain: 0.048,
      shaker: false,
      padHold: false,
    },
    'lesson-23': {
      roots: [40, 47, 45, 43],
      melody: [12, 19, 15, 24, 19, 15, 12, 19],
      leadWave: 'square',
      bassWave: 'sawtooth',
      leadGain: 0.038,
      shaker: false,
      padHold: false,
    },
    'lesson-24': {
      roots: [48, 43, 46, 41, 45, 48, 43, 50, 46, 41, 48, 43],
      melody: [12, 16, 19, 16, 24, 19, 16, 12],
      altMelody: [19, null, 16, 24, 19, 16, 12, null],
      leadWave: 'triangle',
      bassWave: 'sawtooth',
      leadGain: 0.07,
      shaker: false,
      padHold: false,
    },
  };

  const LESSON_GROOVES = {
    'lesson-1': 'march',
    'lesson-2': 'bell',
    'lesson-3': 'noir',
    'lesson-4': 'funk',
    'lesson-5': 'pop',
    'lesson-6': 'chip',
    'lesson-7': 'stop',
    'lesson-8': 'reggae',
    'lesson-9': 'echo',
    'lesson-10': 'edm',
    'lesson-11': 'latin',
    'lesson-12': 'pad',
    'lesson-13': 'orchestra',
    'lesson-14': 'rock',
    'lesson-15': 'dnb',
    'lesson-16': 'matsuri',
    'lesson-17': 'jazz',
    'lesson-18': 'shuffle',
    'lesson-19': 'drumline',
    'lesson-20': 'bossa',
    'lesson-21': 'dub',
    'lesson-22': 'disco',
    'lesson-23': 'trance',
    'lesson-24': 'finale',
  };

  const GROOVE_LABELS = {
    march: '進行曲',
    bell: '音樂盒',
    noir: '黑夜',
    funk: '放克',
    pop: '流行',
    chip: '街機',
    stop: '停頓',
    reggae: '雷鬼',
    echo: '一問一答',
    edm: '電子舞曲',
    latin: '拉丁',
    pad: '合唱',
    orchestra: '管弦樂',
    rock: '搖滾',
    dnb: '碎拍',
    matsuri: '祭典太鼓',
    jazz: '爵士',
    shuffle: '搖擺',
    drumline: '鼓隊',
    bossa: '巴薩諾瓦',
    dub: '迴響低音',
    disco: '迪斯科',
    trance: '電音琶音',
    finale: '祭典搖滾',
  };

  /**
   * Each groove changes WHERE the bass and melody speak, not only a hat on top.
   * Adjacent lessons use different ids so the backing actually changes.
   */
  const GROOVE_RECIPES = {
    march: { bass: [0, 4], gate: 'all', dur: 0.18 },
    bell: { bass: [], gate: 'all', dur: 0.34, oct: 12 },
    noir: { bass: [0], gate: 'noir', dur: 0.28 },
    funk: { bass: [0, 3, 6], gate: 'all', dur: 0.07 },
    pop: { bass: [0, 4], gate: 'all', dur: 0.16 },
    chip: { bass: [0, 4], gate: 'all', dur: 0.06, wave: 'square' },
    stop: { bass: [0, 4], gate: 'down', dur: 0.1 },
    reggae: { bass: [2, 6], gate: 'off', dur: 0.11 },
    echo: { bass: [0, 4], gate: 'all', dur: 0.2, echo: 0.16 },
    edm: { bass: [0, 2, 4, 6], gate: 'all', dur: 0.09, oct: 12 },
    latin: { bass: [0, 6], gate: 'all', dur: 0.13 },
    pad: { bass: [0, 4], gate: 'all', dur: 0.46, pad: true },
    orchestra: { bass: [0, 4], gate: 'all', dur: 0.34, pad: true, padEvery: true },
    rock: { bass: [0, 2, 4, 6], gate: 'all', dur: 0.1 },
    dnb: { bass: [0, 5], gate: 'all', dur: 0.07 },
    matsuri: { bass: [0, 4], gate: 'all', dur: 0.15 },
    jazz: { bass: [], gate: 'jazz', dur: 0.18, walk: true },
    shuffle: { bass: [0, 3, 4], gate: 'all', dur: 0.09 },
    drumline: { bass: [], gate: 'none', dur: 0.08 },
    bossa: { bass: [0, 6], gate: 'bossa', dur: 0.16 },
    dub: { bass: [2, 6], gate: 'off', dur: 0.24, echo: 0.22, bassLong: true },
    disco: { bass: [0, 2, 4, 6], gate: 'off', dur: 0.08, oct: 12 },
    trance: { bass: [0, 2, 4, 6], gate: 'arp', dur: 0.1, oct: 12 },
    finale: { bass: [0, 2, 4, 6], gate: 'all', dur: 0.13, pad: true },
  };

  const ARP = [0, 4, 7, 12, 7, 4, 0, 3];

  function melodyAllowed(gate, halfInBar) {
    if (gate === 'none') return false;
    if (gate === 'off') return halfInBar % 2 === 1;
    if (gate === 'down') return halfInBar === 0 || halfInBar === 4;
    if (gate === 'noir') return halfInBar === 2 || halfInBar === 5 || halfInBar === 6;
    if (gate === 'jazz') return halfInBar === 0 || halfInBar === 3 || halfInBar === 5;
    if (gate === 'bossa') return halfInBar === 0 || halfInBar === 3 || halfInBar === 4 || halfInBar === 7;
    return true;
  }

  class TaikoAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;

      this.metronomeEnabled = true;
      this.backingEnabled = true;
      this.subdivisionTickEnabled = false;

      this._timerId = null;
      this._clock = null;
      this._nextHalfBeat = -8;
      this._totalHalfBeats = 0;
      this._lessonId = 'lesson-1';
      this._onHalfBeatScheduled = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureContext();
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_) {
        // Ignore if already unlocked
      }
    }

    _createNoiseBuffer(ctx) {
      const length = Math.floor(ctx.sampleRate * 0.2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    currentTime() {
      return this.ctx ? this.ctx.currentTime : 0;
    }

    playTaikoHit(when = null) {
      const ctx = this.ensureContext();
      const t = when !== null ? when : ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(158, t);
      osc.frequency.exponentialRampToValueAtTime(56, t + 0.14);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.95, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.24);

      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(240, t);
      over.frequency.exponentialRampToValueAtTime(115, t + 0.06);
      overGain.gain.setValueAtTime(0.35, t);
      overGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      over.connect(overGain);
      overGain.connect(this.masterGain);
      over.start(t);
      over.stop(t + 0.085);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1150, t);
        filter.Q.setValueAtTime(1.4, t);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.45, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(t);
        noise.stop(t + 0.04);
      }
    }

    playMetronomeClick(when, isBeatOne, isSubdivision = false) {
      const ctx = this.ensureContext();
      const t = when;

      if (isSubdivision) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1450, t);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.045);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isBeatOne ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(isBeatOne ? 1050 : 760, t);
      osc.frequency.exponentialRampToValueAtTime(isBeatOne ? 880 : 650, t + 0.045);

      gain.gain.setValueAtTime(isBeatOne ? 0.34 : 0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.075);
    }

    playBackingHalfBeat(when, beatPos, lessonId) {
      if (!this.backingEnabled || beatPos < 0) return;
      const ctx = this.ensureContext();

      const theme = LESSON_THEMES[lessonId] || LESSON_THEMES['lesson-1'];
      const groove = LESSON_GROOVES[lessonId] || 'march';
      const recipe = GROOVE_RECIPES[groove] || GROOVE_RECIPES.march;
      const halfIdx = Math.round(beatPos * 2);
      const barIdx = Math.floor(beatPos / 4);
      const halfInBar = ((halfIdx % 8) + 8) % 8;
      const rootMidi = theme.roots[barIdx % theme.roots.length];
      const rootFreq = midiToFreq(rootMidi);

      if (recipe.bass.includes(halfInBar)) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = recipe.wave === 'square' ? 'square' : (theme.bassWave || 'triangle');
        const freq = halfInBar === 0 ? rootFreq : rootFreq * (groove === 'reggae' || groove === 'dub' ? 1.0 : 1.498);
        bass.frequency.setValueAtTime(freq, when);
        const bassDur = recipe.bassLong || recipe.pad ? 0.55 : 0.22;
        const bassVol = bass.type === 'square' || bass.type === 'sawtooth' ? 0.05 : 0.13;
        bGain.gain.setValueAtTime(0.001, when);
        bGain.gain.linearRampToValueAtTime(bassVol, when + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.001, when + bassDur);
        bass.connect(bGain);
        bGain.connect(this.masterGain);
        bass.start(when);
        bass.stop(when + bassDur + 0.03);
      }

      if (recipe.walk && halfInBar % 2 === 0) {
        const steps = [0, 4, 7, 2];
        this._tone(ctx, when, midiToFreq(rootMidi + steps[halfInBar / 2]), 0.28, 'triangle', 0.09);
      }

      const padOn = recipe.pad && (recipe.padEvery ? halfInBar % 2 === 0 : halfInBar === 0 || halfInBar === 4);
      if (padOn) {
        for (const off of [12, 16, 19]) {
          this._tone(ctx, when, midiToFreq(rootMidi + off), recipe.padEvery ? 0.34 : 0.7, 'sine', 0.028);
        }
      }

      const useAlt = theme.altMelody && barIdx % 2 === 1;
      const pattern = useAlt ? theme.altMelody : theme.melody;
      const offset = recipe.gate === 'arp' ? ARP[halfInBar] : pattern[halfInBar];
      if (melodyAllowed(recipe.gate, halfInBar) && offset !== null && offset !== undefined) {
        const freq = midiToFreq(rootMidi + offset + (recipe.oct || 0));
        const wave = recipe.wave || theme.leadWave || 'sine';
        const gain = theme.leadGain || 0.085;
        this._tone(ctx, when, freq, recipe.dur, wave, gain);
        if (recipe.echo) {
          this._tone(ctx, when + recipe.echo, freq, recipe.dur * 0.8, wave, gain * 0.45);
        }
      }

      this._playGroove(ctx, when, halfInBar, groove, rootFreq);

      const grooveOwnsPerc = !['march', 'bell', 'noir', 'pad', 'echo', 'orchestra'].includes(groove);
      if (theme.shaker && !grooveOwnsPerc && halfInBar % 2 === 1 && this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(5500, when);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.032, when);
        sGain.gain.exponentialRampToValueAtTime(0.001, when + 0.03);
        src.connect(hp);
        hp.connect(sGain);
        sGain.connect(this.masterGain);
        src.start(when);
        src.stop(when + 0.035);
      }
    }

    _tone(ctx, when, freq, dur, type, vol) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), when);
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(vol, when + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, when + Math.max(0.03, dur));
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(when);
      osc.stop(when + dur + 0.02);
    }

    _hat(ctx, when, gain = 0.03, dur = 0.03, freq = 6000) {
      if (!this.noiseBuffer) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(freq, when);
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + dur);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.masterGain);
      src.start(when);
      src.stop(when + dur + 0.01);
    }

    _kick(ctx, when) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, when);
      osc.frequency.exponentialRampToValueAtTime(46, when + 0.09);
      g.gain.setValueAtTime(0.16, when);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(when);
      osc.stop(when + 0.16);
    }

    _playGroove(ctx, when, halfInBar, groove, rootFreq) {
      const hat = (t, gain, dur, freq) => this._hat(ctx, t, gain, dur, freq);
      const tone = (t, freq, dur, type, vol) => this._tone(ctx, t, freq, dur, type, vol);
      const snare = (t) => {
        hat(t, 0.055, 0.09, 1800);
        tone(t, 190, 0.08, 'triangle', 0.05);
      };
      const kickBeats = groove === 'edm' || groove === 'disco' || groove === 'trance' || groove === 'finale';
      if (kickBeats && halfInBar % 2 === 0) this._kick(ctx, when);
      if (groove === 'dnb' && (halfInBar === 0 || halfInBar === 5)) this._kick(ctx, when);

      if (groove === 'march' && (halfInBar === 2 || halfInBar === 6)) snare(when);
      else if (groove === 'bell' && halfInBar % 2 === 0) tone(when, rootFreq * 4, 0.16, 'sine', 0.045);
      else if (groove === 'noir' && halfInBar === 2) hat(when, 0.02, 0.12, 2500);
      else if (groove === 'funk') {
        hat(when, halfInBar % 2 === 0 ? 0.03 : 0.018);
        if (this._clock && this._clock.bpm) hat(when + 60 / this._clock.bpm / 4, 0.016, 0.02, 7000);
        if (halfInBar === 2 || halfInBar === 6) snare(when);
      } else if (groove === 'pop') {
        if (halfInBar === 2 || halfInBar === 6) snare(when);
        if (halfInBar % 2 === 1) hat(when, 0.022);
      } else if (groove === 'chip') {
        tone(when, rootFreq * (halfInBar % 2 === 0 ? 2 : 3), 0.05, 'square', 0.03);
      } else if (groove === 'stop' && (halfInBar === 0 || halfInBar === 4)) {
        tone(when, 320, 0.04, 'square', 0.04);
      } else if (groove === 'reggae' && halfInBar % 2 === 1) {
        tone(when, rootFreq * 2, 0.08, 'triangle', 0.05);
        tone(when, rootFreq * 3, 0.08, 'triangle', 0.03);
      } else if (groove === 'echo' && halfInBar % 2 === 1) hat(when, 0.02, 0.04, 5000);
      else if (groove === 'edm') {
        if (halfInBar % 2 === 1) hat(when, 0.032);
        if (halfInBar === 2 || halfInBar === 6) snare(when);
      } else if (groove === 'latin') {
        if (halfInBar === 0 || halfInBar === 3 || halfInBar === 6) tone(when, 740, 0.06, 'square', 0.035);
        if (halfInBar === 2 || halfInBar === 4 || halfInBar === 7) tone(when, 196, 0.07, 'sine', 0.06);
      } else if (groove === 'orchestra' && (halfInBar === 0 || halfInBar === 4)) {
        tone(when, 90, 0.2, 'sine', 0.08);
      } else if (groove === 'rock') {
        if (halfInBar === 2 || halfInBar === 6) snare(when);
        if (halfInBar % 2 === 1) hat(when, 0.03, 0.08, 4000);
      } else if (groove === 'dnb') {
        hat(when, 0.02, 0.02, 7000);
        if (halfInBar === 2 || halfInBar === 6) snare(when);
      } else if (groove === 'matsuri') {
        if (halfInBar === 0 || halfInBar === 4 || halfInBar === 1) tone(when, 98, 0.16, 'sine', 0.12);
        else if (halfInBar === 2 || halfInBar === 6) tone(when, 168, 0.07, 'sine', 0.05);
      } else if (groove === 'jazz') {
        tone(when, halfInBar === 2 || halfInBar === 6 ? 980 : 720, 0.05, 'triangle', halfInBar === 2 || halfInBar === 6 ? 0.04 : 0.02);
      } else if (groove === 'shuffle') {
        const swing = this._clock && this._clock.bpm ? (60 / this._clock.bpm) * 0.18 : 0.08;
        if (halfInBar % 2 === 1) hat(when + swing, 0.026, 0.03, 6500);
        if (halfInBar === 2 || halfInBar === 6) snare(when);
      } else if (groove === 'drumline') {
        const pitches = [220, 330, 196, 262, 247, 294, 175, 330];
        tone(when, pitches[halfInBar], halfInBar === 0 || halfInBar === 4 ? 0.09 : 0.05, 'triangle', halfInBar % 2 === 0 ? 0.09 : 0.05);
      } else if (groove === 'bossa') {
        if (halfInBar === 0 || halfInBar === 3 || halfInBar === 6 || halfInBar === 2 || halfInBar === 4) {
          tone(when, 880, 0.04, 'sine', 0.03);
        }
        if (halfInBar % 2 === 1) hat(when, 0.016, 0.05, 5000);
      } else if (groove === 'dub' && halfInBar === 2) {
        tone(when, 240, 0.05, 'sine', 0.03);
      } else if (groove === 'disco') {
        if (halfInBar % 2 === 1) hat(when, 0.04, 0.05, 1200);
      } else if (groove === 'trance' && halfInBar % 2 === 1) {
        hat(when, 0.028, 0.04, 7000);
      } else if (groove === 'finale') {
        if (halfInBar % 2 === 0) {
          const low = halfInBar % 4 === 0;
          tone(when, low ? 98 : 156, low ? 0.14 : 0.07, 'sine', low ? 0.1 : 0.04);
        }
        if (halfInBar === 2 || halfInBar === 6) snare(when);
        if (halfInBar % 2 === 1) hat(when, 0.024, 0.04, 5500);
      }
    }

    playSuccessFanfare() {
      const ctx = this.ensureContext();
      const now = ctx.currentTime + 0.04;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.095;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }

    startScheduler(clock, totalBeats, lessonId, onHalfBeatScheduled = null) {
      this.stopScheduler();
      this._clock = clock;
      this._totalHalfBeats = totalBeats * 2;
      this._nextHalfBeat = -8;
      this._lessonId = lessonId || 'lesson-1';
      this._onHalfBeatScheduled = onHalfBeatScheduled;

      const lookaheadSec = 0.12;
      this._timerId = window.setInterval(() => {
        if (!this._clock || !this.ctx) return;
        const horizon = this.ctx.currentTime + lookaheadSec;

        while (this._nextHalfBeat < this._totalHalfBeats) {
          const beatPos = this._nextHalfBeat / 2;
          const eventTime = this._clock.audioTimeAt(beatPos);
          if (eventTime > horizon) break;

          if (eventTime >= this.ctx.currentTime - 0.05) {
            const isWholeBeat = this._nextHalfBeat % 2 === 0;
            const isCountIn = beatPos < 0;
            const beatInBar = ((Math.floor(beatPos) % 4) + 4) % 4;
            const isBeatOne = beatInBar === 0;

            if (isWholeBeat) {
              if (isCountIn || this.metronomeEnabled) {
                this.playMetronomeClick(eventTime, isBeatOne, false);
              }
            } else if (!isCountIn && this.subdivisionTickEnabled) {
              this.playMetronomeClick(eventTime, false, true);
            }

            if (!isCountIn) {
              this.playBackingHalfBeat(eventTime, beatPos, this._lessonId);
            }

            if (this._onHalfBeatScheduled) {
              this._onHalfBeatScheduled(beatPos, eventTime);
            }
          }

          this._nextHalfBeat += 1;
        }
      }, 22);
    }

    syncToCurrentBeat(currentBeat) {
      this._nextHalfBeat = Math.max(this._nextHalfBeat, Math.ceil(currentBeat * 2));
    }

    stopScheduler() {
      if (this._timerId !== null) {
        window.clearInterval(this._timerId);
        this._timerId = null;
      }
      this._clock = null;
    }
  }

  root.TaikoAudioEngine = TaikoAudioEngine;
  root.TaikoGrooves = { byLesson: LESSON_GROOVES, labels: GROOVE_LABELS, recipes: GROOVE_RECIPES };
})(typeof globalThis !== 'undefined' ? globalThis : this);
