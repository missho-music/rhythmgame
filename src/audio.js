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
    'lesson-7': 'rock',
    'lesson-8': 'reggae',
    'lesson-9': 'march',
    'lesson-10': 'edm',
    'lesson-11': 'latin',
    'lesson-12': 'pad',
    'lesson-13': 'pad',
    'lesson-14': 'rock',
    'lesson-15': 'edm',
    'lesson-16': 'matsuri',
    'lesson-17': 'jazz',
    'lesson-18': 'funk',
    'lesson-19': 'drumline',
    'lesson-20': 'latin',
    'lesson-21': 'reggae',
    'lesson-22': 'funk',
    'lesson-23': 'edm',
    'lesson-24': 'rock',
  };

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
      const halfIdx = Math.round(beatPos * 2);
      const barIdx = Math.floor(beatPos / 4);
      const halfInBar = ((halfIdx % 8) + 8) % 8;
      const rootMidi = theme.roots[barIdx % theme.roots.length];
      const rootFreq = midiToFreq(rootMidi);
      const bassHalves = groove === 'reggae'
        ? [2, 6]
        : groove === 'jazz' || groove === 'edm'
          ? [0, 2, 4, 6]
          : groove === 'noir'
            ? [0]
            : [0, 4];

      // Bass pulse. March and pad stay on beats 1 and 3; other grooves move it.
      if (bassHalves.includes(halfInBar)) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = theme.bassWave || 'triangle';
        const freq = halfInBar === 0 ? rootFreq : rootFreq * 1.498;
        bass.frequency.setValueAtTime(freq, when);

        const bassDur = theme.padHold ? 0.55 : 0.3;
        const bassVol = theme.bassWave === 'square' || theme.bassWave === 'sawtooth' ? 0.06 : 0.15;
        bGain.gain.setValueAtTime(0.001, when);
        bGain.gain.linearRampToValueAtTime(bassVol, when + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.001, when + bassDur);
        bass.connect(bGain);
        bGain.connect(this.masterGain);
        bass.start(when);
        bass.stop(when + bassDur + 0.03);
      }

      // Warm sustained chord pad on beat 1 & 3 for half-note lessons
      if (theme.padHold && (halfInBar === 0 || halfInBar === 4)) {
        const chordOffsets = [12, 16, 19];
        for (const off of chordOffsets) {
          const pad = ctx.createOscillator();
          const pGain = ctx.createGain();
          pad.type = 'sine';
          pad.frequency.setValueAtTime(midiToFreq(rootMidi + off), when);
          pGain.gain.setValueAtTime(0.001, when);
          pGain.gain.linearRampToValueAtTime(0.032, when + 0.06);
          pGain.gain.exponentialRampToValueAtTime(0.001, when + 0.72);
          pad.connect(pGain);
          pGain.connect(this.masterGain);
          pad.start(when);
          pad.stop(when + 0.75);
        }
      }

      // Melodic voice (supports odd/even bar phrasing with altMelody)
      const useAlt = theme.altMelody && barIdx % 2 === 1;
      const pattern = useAlt ? theme.altMelody : theme.melody;
      const offset = pattern[halfInBar];

      if (offset !== null && offset !== undefined) {
        const mOsc = ctx.createOscillator();
        const mGain = ctx.createGain();
        mOsc.type = theme.leadWave || 'sine';
        mOsc.frequency.setValueAtTime(midiToFreq(rootMidi + offset), when);

        const leadDur = theme.padHold && halfInBar === 0 ? 0.42 : 0.19;
        mGain.gain.setValueAtTime(0.001, when);
        mGain.gain.linearRampToValueAtTime(theme.leadGain || 0.085, when + 0.01);
        mGain.gain.exponentialRampToValueAtTime(0.001, when + leadDur);
        mOsc.connect(mGain);
        mGain.connect(this.masterGain);
        mOsc.start(when);
        mOsc.stop(when + leadDur + 0.02);
      }

      this._playGroove(ctx, when, halfInBar, groove, rootFreq);

      // Optional crisp off-beat shaker, kept for grooves that don't bring their own hats
      const grooveOwnsPerc = !['march', 'pad', 'bell', 'noir'].includes(groove);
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

    _playGroove(ctx, when, halfInBar, groove, rootFreq) {
      const hat = (t, gain = 0.03, dur = 0.03) => {
        if (!this.noiseBuffer) return;
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(6000, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(gain, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        src.connect(hp);
        hp.connect(g);
        g.connect(this.masterGain);
        src.start(t);
        src.stop(t + dur + 0.01);
      };
      const tone = (t, freq, dur, type, vol) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      };

      if (groove === 'funk') {
        hat(when, halfInBar % 2 === 0 ? 0.028 : 0.018);
        if (this._clock && this._clock.bpm) hat(when + 60 / this._clock.bpm / 4, 0.016, 0.02);
        if (halfInBar === 2 || halfInBar === 6) hat(when, 0.05, 0.08);
      } else if (groove === 'rock' || groove === 'pop') {
        if (halfInBar === 2 || halfInBar === 6) hat(when, 0.05, 0.08);
        if (halfInBar % 2 === 1) hat(when, 0.022);
      } else if (groove === 'reggae') {
        if (halfInBar % 2 === 1) tone(when, rootFreq * 2, 0.09, 'triangle', 0.06);
      } else if (groove === 'latin') {
        if (halfInBar === 0 || halfInBar === 3 || halfInBar === 6) tone(when, 740, 0.06, 'square', 0.03);
        if (halfInBar % 2 === 1) hat(when, 0.02);
      } else if (groove === 'jazz') {
        hat(when, halfInBar === 2 || halfInBar === 6 ? 0.04 : 0.02, 0.05);
      } else if (groove === 'edm') {
        if (halfInBar % 2 === 1) hat(when, 0.03);
        if (halfInBar === 2 || halfInBar === 6) hat(when, 0.05, 0.08);
      } else if (groove === 'drumline') {
        tone(when, halfInBar % 2 === 0 ? 180 : 240, 0.05, 'triangle', 0.08);
        if (halfInBar === 0) hat(when, 0.04, 0.04);
      } else if (groove === 'matsuri') {
        tone(when, halfInBar % 4 === 0 ? 98 : 146, 0.12, 'sine', halfInBar % 2 === 0 ? 0.12 : 0.05);
      } else if (groove === 'bell') {
        if (halfInBar % 2 === 0) tone(when, rootFreq * 4, 0.12, 'sine', 0.04);
      } else if (groove === 'chip') {
        if (halfInBar % 2 === 1) tone(when, rootFreq * 3, 0.06, 'square', 0.025);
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
})(typeof globalThis !== 'undefined' ? globalThis : this);
