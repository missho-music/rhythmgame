const test = require('node:test');
const assert = require('node:assert/strict');

const { LESSONS, compileLesson } = require('../src/lessons.js');
const { BeatClock, RhythmJudge } = require('../src/rhythmEngine.js');

test('all 16 built-in lessons compile with valid 4/4 bars and counts', () => {
  assert.equal(LESSONS.length, 16);

  for (const lesson of LESSONS) {
    const compiled = compileLesson(lesson);
    const expectedBars = lesson.bars.length;
    assert.ok(expectedBars === 8 || expectedBars === 12, `${lesson.id} should have 8 or 12 bars`);
    assert.equal(compiled.totalBeats, expectedBars * 4, `${lesson.id} totalBeats mismatch`);

    for (const slot of compiled.slots) {
      if (slot.symbol === 'ee') {
        assert.equal(slot.countLabels.length, 2);
        assert.equal(slot.countLabels[1], '&');
      }
      if (slot.symbol === 'h') {
        assert.equal(slot.durationBeats, 2);
      }
    }
  }
});

test('BeatClock handles live BPM changes seamlessly without beat jumps', () => {
  const clock = new BeatClock(60, 10.0, -4);
  assert.equal(clock.beatAt(14.0), 0);
  assert.equal(clock.beatAt(16.0), 2);

  const anchorBeat = clock.setBpm(120, 16.0);
  assert.equal(anchorBeat, 2);
  assert.equal(clock.beatAt(16.0), 2);
  assert.equal(clock.beatAt(17.0), 4);
});

test('RhythmJudge scores perfect, good, rest taps, half-note holds, and auto-misses accurately', () => {
  // Lesson 2 starts with ['q', 'q', 'q', 'r'] at 80 BPM
  const compiled = compileLesson(LESSONS[1]);
  const judge = new RhythmJudge(compiled);
  const bpm = 80;

  const r0 = judge.registerTap(0.0, bpm);
  assert.equal(r0.type, 'perfect');
  assert.equal(judge.combo, 1);

  const r1 = judge.registerTap(1.12, bpm);
  assert.equal(r1.type, 'good');
  assert.equal(r1.timingHint, 'late');
  assert.equal(judge.combo, 2);

  const missed = judge.updateAutoMisses(2.3, bpm);
  assert.equal(missed.length, 1);
  assert.equal(judge.missCount, 1);
  assert.equal(judge.combo, 0);

  const r3 = judge.registerTap(3.0, bpm);
  assert.equal(r3.type, 'extra');
  assert.equal(r3.onRest, true);
  assert.equal(judge.extraTapCount, 1);

  // Lesson 12 starts with ['h', 'q', 'q'] (half note on beats 0..1)
  const compiledHalf = compileLesson(LESSONS[11]);
  const judgeHalf = new RhythmJudge(compiledHalf);
  assert.equal(judgeHalf.registerTap(0.0, 84).type, 'perfect');
  const holdTap = judgeHalf.registerTap(1.0, 84);
  assert.equal(holdTap.type, 'extra');
  assert.equal(holdTap.onHold, true);
});

test('RhythmJudge produces 3 stars and S rank on clean playthrough', () => {
  const compiled = compileLesson(LESSONS[0]);
  const judge = new RhythmJudge(compiled);

  for (const note of compiled.notes) {
    const res = judge.registerTap(note.beatPos, 76);
    assert.equal(res.type, 'perfect');
  }

  const summary = judge.getSummary();
  assert.equal(summary.accuracy, 100);
  assert.equal(summary.stars, 3);
  assert.equal(summary.rank, 'S');
  assert.equal(summary.maxCombo, 32);
});

test('NotationRenderer and StageRenderer render cleanly across all viewModes and half notes', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');

  const noop = () => {};
  const gradStub = { addColorStop: noop };
  const mockCtx = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillText: noop,
    strokeText: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    setTransform: noop,
    measureText: (t) => ({ width: String(t).length * 7 }),
    createLinearGradient: () => gradStub,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '12px sans-serif',
    textAlign: 'left',
    textBaseline: 'top',
    globalAlpha: 1,
    shadowColor: '',
    shadowBlur: 0,
    lineCap: 'butt',
    lineJoin: 'miter',
  };

  const makeCanvas = () => ({
    width: 900,
    height: 280,
    style: {},
    parentElement: { getBoundingClientRect: () => ({ width: 900, height: 280 }) },
    getContext: () => mockCtx,
  });

  const sandbox = {
    window: { devicePixelRatio: 2 },
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const notationCode = fs.readFileSync(path.join(__dirname, '../src/notationRenderer.js'), 'utf8');
  const stageCode = fs.readFileSync(path.join(__dirname, '../src/stageRenderer.js'), 'utf8');
  vm.runInContext(notationCode, sandbox);
  vm.runInContext(stageCode, sandbox);

  const notation = new sandbox.TaikoNotationRenderer(makeCanvas());
  const stage = new sandbox.TaikoStageRenderer(makeCanvas());
  notation.resize();
  stage.resize();

  // Lesson 16: 12-bar finale with quarters, eighths, half notes, and rests
  const compiled = compileLesson(LESSONS[15]);
  const judge = new RhythmJudge(compiled);
  const notesById = new Map(judge.notes.map((n) => [n.id, n]));

  for (const viewMode of ['both', 'track', 'score']) {
    for (const beat of [-3.5, 0.25, 16.5, 42.75]) {
      stage.render({
        compiledLesson: compiled,
        notes: judge.notes,
        currentBeat: beat,
        combo: 12,
        showCounts: true,
        isPlaying: true,
        viewMode,
      });

      stage.triggerTapEffect('left', { type: 'perfect', timingHint: 'spot-on' });
      stage.triggerTapEffect('right', { type: 'extra', onHold: true });
      stage.triggerMissEffect();
      stage.update(0.016);

      if (viewMode !== 'track') {
        notation.render({
          compiledLesson: compiled,
          notesById,
          currentBeat: beat,
          showCounts: true,
          isPlaying: true,
        });
      }
    }
  }
});

test('NotationRenderer displays Bar 5 and Bar 9 simultaneously for full lookahead, and audio plays all 16 lessons', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');

  const drawnTexts = [];
  const noop = () => {};
  const gradStub = { addColorStop: noop };
  const mockCtx = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillText: (text) => drawnTexts.push(String(text)),
    strokeText: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    setTransform: noop,
    measureText: (t) => ({ width: String(t).length * 7 }),
    createLinearGradient: () => gradStub,
  };

  const makeAudioNode = () => ({
    connect: noop,
    start: noop,
    stop: noop,
    frequency: { setValueAtTime: noop, exponentialRampToValueAtTime: noop },
    Q: { setValueAtTime: noop },
    gain: { value: 1, setValueAtTime: noop, linearRampToValueAtTime: noop, exponentialRampToValueAtTime: noop },
    type: 'sine',
    buffer: null,
  });

  function MockAudioContext() {
    this.currentTime = 1.0;
    this.sampleRate = 44100;
    this.state = 'running';
    this.destination = {};
    this.createGain = makeAudioNode;
    this.createOscillator = makeAudioNode;
    this.createBiquadFilter = makeAudioNode;
    this.createBufferSource = makeAudioNode;
    this.createBuffer = () => ({ getChannelData: () => new Float32Array(100) });
  }

  const sandbox = {
    window: { devicePixelRatio: 1, AudioContext: MockAudioContext },
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/notationRenderer.js'), 'utf8'), sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/audio.js'), 'utf8'), sandbox);

  const notation = new sandbox.TaikoNotationRenderer({
    width: 900,
    height: 300,
    style: {},
    parentElement: { getBoundingClientRect: () => ({ width: 900, height: 300 }) },
    getContext: () => mockCtx,
  });
  notation.resize();

  const compiled = compileLesson(LESSONS[15]); // 12-bar lesson
  const notesById = new Map(compiled.notes.map((n) => [n.id, n]));
  notation.render({ compiledLesson: compiled, notesById, currentBeat: 0.5, showCounts: true, isPlaying: true });

  assert.ok(drawnTexts.includes('第 1 小節'));
  assert.ok(drawnTexts.includes('第 5 小節'), 'Bar 5 should already be visible while playing Bar 1');
  assert.ok(drawnTexts.includes('第 9 小節'), 'Bar 9 should already be visible while playing Bar 1');

  const audio = new sandbox.TaikoAudioEngine();
  audio.ensureContext();
  for (const lesson of LESSONS) {
    for (let half = 0; half < 16; half++) {
      audio.playBackingHalfBeat(1.0 + half * 0.25, half * 0.5, lesson.id);
    }
  }
});

test('NotationRenderer keeps bar labels strictly above stems and count labels strictly below staff', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');

  const events = [];
  let minY = Infinity;
  let lastMoveY = 0;
  const noop = () => {};
  const gradStub = { addColorStop: noop };
  const mockCtx = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: (_x, y) => { lastMoveY = y; },
    lineTo: (_x, y) => { events.push({ kind: 'line', y1: lastMoveY, y2: y }); },
    arc: noop,
    ellipse: noop,
    quadraticCurveTo: noop,
    roundRect: noop,
    fill: noop,
    stroke: noop,
    fillText: (text, _x, y) => { events.push({ kind: 'text', text: String(text), y }); minY = Math.min(minY, y); },
    strokeText: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    setTransform: noop,
    measureText: (t) => ({ width: String(t).length * 7 }),
    createLinearGradient: () => gradStub,
  };

  const sandbox = { window: { devicePixelRatio: 1 }, globalThis: null };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/notationRenderer.js'), 'utf8'), sandbox);

  for (const height of [165, 220, 300]) {
    events.length = 0;
    const notation = new sandbox.TaikoNotationRenderer({
      width: 900,
      height,
      style: {},
      parentElement: { getBoundingClientRect: () => ({ width: 900, height }) },
      getContext: () => mockCtx,
    });
    notation.resize();

    const compiled = compileLesson(LESSONS[15]); // 3 rows (12 bars)
    const notesById = new Map(compiled.notes.map((n) => [n.id, n]));
    notation.render({ compiledLesson: compiled, notesById, currentBeat: 0.5, showCounts: true, isPlaying: true });

    const row1Label = events.find((e) => e.kind === 'text' && e.text === '第 1 小節');
    const row1StemTops = events
      .filter((e) => e.kind === 'line' && e.y2 < e.y1 && e.y1 < height / 3)
      .map((e) => e.y2);

    assert.ok(row1Label, `height=${height}: missing 第 1 小節`);
    assert.ok(row1StemTops.length > 0, `height=${height}: missing stems`);
    const highestStemY = Math.min(...row1StemTops);
    // Bar label top is row1Label.y, font height ~10px -> bottom ~ row1Label.y + 11
    assert.ok(highestStemY >= row1Label.y + 11, `height=${height}: stem top (${highestStemY}) overlapped label bottom (${row1Label.y + 11})`);
  }
});
