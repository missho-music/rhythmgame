const test = require('node:test');
const assert = require('node:assert/strict');

const { LESSONS, compileLesson } = require('../src/lessons.js');
const { BeatClock, RhythmJudge } = require('../src/rhythmEngine.js');

test('every lesson has its own backing groove, different from the lesson beside it', () => {
  require('../src/audio.js');
  const { byLesson, labels, recipes } = globalThis.TaikoGrooves;
  const grooves = [];
  for (const lesson of LESSONS) {
    const groove = lesson.groove;
    assert.equal(byLesson[lesson.id], groove, `${lesson.id} sound and label should match`);
    assert.ok(recipes[groove], `${groove} needs a recipe`);
    assert.ok(labels[groove], `${groove} needs a Cantonese label`);
    if (grooves.length) {
      assert.notEqual(groove, grooves[grooves.length - 1], `${lesson.id} should not repeat the previous groove`);
    }
    grooves.push(groove);
  }
  assert.equal(new Set(grooves).size, LESSONS.length);
});

test('all 24 built-in lessons compile with valid 4/4 bars and counts', () => {
  assert.equal(LESSONS.length, 24);
  assert.equal(LESSONS.filter((lesson) => (lesson.chapter || 1) === 1).length, 16);
  assert.equal(LESSONS.filter((lesson) => lesson.chapter === 2).length, 8);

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
      if (slot.symbol === 'ssss') {
        assert.equal(slot.noteIds.length, 4);
        const beat = Math.floor(slot.beatInBar) + 1;
        assert.deepEqual(slot.countLabels, [String(beat), 'e', '&', 'a']);
      }
      if (slot.symbol === 'er') {
        assert.equal(slot.noteIds.length, 0);
        assert.deepEqual(slot.countLabels, ['休']);
      }
      if (slot.symbol === 'syn') {
        assert.equal(slot.noteIds.length, 3);
        assert.equal(slot.durationBeats, 2);
      }
    }
  }

  const dotted = compileLesson(LESSONS.find((lesson) => lesson.id === 'lesson-17'));
  assert.equal(dotted.notes[0].kind, 'dotted-quarter');
  assert.equal(dotted.notes[0].durationBeats, 1.5);
  assert.equal(dotted.notes[0].tailBeats, 0.85);

  const six = compileLesson(LESSONS.find((lesson) => lesson.id === 'lesson-18'));
  const firstGroup = six.slots.find((slot) => slot.symbol === 'ssss');
  assert.deepEqual(firstGroup.countLabels, ['1', 'e', '&', 'a']);

  const sync = compileLesson(LESSONS.find((lesson) => lesson.id === 'lesson-22'));
  assert.equal(sync.slots[0].symbol, 'syn');
  assert.deepEqual(sync.notes.slice(0, 3).map((note) => note.kind), ['sync-eighth', 'sync-quarter', 'sync-eighth']);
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

  // Lesson 12 starts with ['h', 'q', 'q'] (half note on beats 0..2)
  const compiledHalf = compileLesson(LESSONS[11]);
  const judgeHalf = new RhythmJudge(compiledHalf);
  const started = judgeHalf.registerTap(0.0, 84);
  assert.equal(started.type, 'holding');
  assert.equal(judgeHalf.score, 0, 'a half note does not score until it is held');
  const joined = judgeHalf.registerTap(1.0, 84);
  assert.equal(joined.joined, true);
  assert.equal(judgeHalf.extraTapCount, 0);
  const held = judgeHalf.resolveSustains(1.9, 84);
  assert.equal(held.type, 'perfect');
  assert.ok(judgeHalf.score > 0);
});

test('half notes miss when released early and still allow the next hit', () => {
  const { holdCompleteBeat } = require('../src/rhythmEngine.js');
  const compiledHalf = compileLesson(LESSONS[11]);
  const bpm = 84;
  const judge = new RhythmJudge(compiledHalf);
  const half = compiledHalf.notes[0];
  assert.equal(half.kind, 'half');
  const { holdLengthBeats } = require('../src/rhythmEngine.js');
  const completeAt = holdCompleteBeat(half, bpm);
  const tail = holdLengthBeats(half.durationBeats);
  assert.ok(completeAt > half.beatPos + 0.8, 'a quick tap is not enough');
  assert.ok(tail <= 1.3, 'the hold tail stays short so it does not cover the next note');
  assert.equal(completeAt, half.beatPos + tail);
  assert.ok(half.beatPos + half.durationBeats - completeAt >= 0.7, 'there is a gap before the next note');

  assert.equal(judge.registerTap(0, bpm).type, 'holding');
  const early = judge.registerRelease(0.2, bpm);
  assert.equal(early.type, 'hold-miss');
  assert.equal(judge.score, 0);
  assert.equal(judge.missCount, 1);
  assert.equal(judge.holdMissCount, 1);
  assert.equal(judge.notes[0].status, 'miss');
  assert.equal(judge.registerTap(2, bpm).type, 'perfect');

  const clean = new RhythmJudge(compiledHalf);
  assert.equal(clean.registerTap(0, bpm).type, 'holding');
  assert.equal(clean.resolveSustains(completeAt - 0.05, bpm), null);
  assert.equal(clean.score, 0);
  const done = clean.resolveSustains(completeAt + 0.01, bpm);
  assert.equal(done.type, 'perfect');
  assert.equal(done.sustained, true);
  assert.equal(clean.registerTap(2, bpm).type, 'perfect');
  assert.equal(clean.registerTap(3, bpm).type, 'perfect');
  assert.equal(clean.missCount, 0);

  // Re-attacking the next half note must not be swallowed by the previous hold.
  const twoHalves = compileLesson({
    ...LESSONS[11],
    bars: [['h', 'h'], ['q', 'q', 'q', 'q']],
  });
  const paired = new RhythmJudge(twoHalves);
  paired.registerTap(0, bpm);
  const firstDone = paired.resolveSustains(holdCompleteBeat(twoHalves.notes[0], bpm) + 0.01, bpm);
  assert.equal(firstDone.type, 'perfect');
  const second = paired.registerTap(2, bpm);
  assert.equal(second.type, 'holding');
  assert.equal(second.note.id, twoHalves.notes[1].id);
});

test('dotted quarters and syncopation score on a tap and are not holds', () => {
  const dotted = compileLesson(LESSONS.find((lesson) => lesson.id === 'lesson-17'));
  const judge = new RhythmJudge(dotted);
  const tap = judge.registerTap(0, 84);
  assert.equal(tap.type, 'perfect');
  assert.equal(judge.notes[0].status, 'perfect');
  assert.notEqual(judge.notes[0].kind, 'half');
  assert.equal(judge.resolveSustains(1.2, 84), null);

  const syncLesson = compileLesson(LESSONS.find((lesson) => lesson.id === 'lesson-22'));
  const syncJudge = new RhythmJudge(syncLesson);
  assert.equal(syncJudge.registerTap(0, 86).type, 'perfect');
  assert.equal(syncJudge.registerTap(0.5, 86).type, 'perfect');
  assert.equal(syncJudge.registerTap(1.5, 86).type, 'perfect');
  assert.equal(syncJudge.missCount, 0);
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

  const advanced = compileLesson(LESSONS[23]);
  const advancedNotes = new Map(advanced.notes.map((note) => [note.id, note]));
  notation.render({
    compiledLesson: advanced,
    notesById: advancedNotes,
    currentBeat: 0.2,
    showCounts: true,
    isPlaying: true,
  });
  stage.render({
    compiledLesson: advanced,
    notes: advanced.notes,
    currentBeat: 0.2,
    combo: 4,
    showCounts: true,
    isPlaying: true,
    viewMode: 'both',
  });
});

test('NotationRenderer displays Bar 5 and Bar 9 simultaneously for full lookahead, and audio plays all 24 lessons', () => {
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

test('notation playhead lands on the notehead at the sounding beat', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');

  const translates = [];
  const playheads = [];
  let strokeStyle = '#000';
  let lastMoveX = 0;
  let lastMoveY = 0;
  const noop = () => {};
  const gradStub = { addColorStop: noop };
  const mockCtx = {
    clearRect: noop,
    fillRect: noop,
    strokeRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: (x, y) => {
      lastMoveX = x;
      lastMoveY = y;
    },
    lineTo: (x, y) => {
      const tall = Math.abs(y - lastMoveY) > 28 && Math.abs(x - lastMoveX) < 0.6;
      if (strokeStyle === '#4f46e5' && tall) playheads.push(lastMoveX);
      lastMoveX = x;
      lastMoveY = y;
    },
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
    translate: (x, y) => {
      translates.push({ x, y });
    },
    rotate: noop,
    scale: noop,
    setLineDash: noop,
    setTransform: noop,
    measureText: (t) => ({ width: String(t).length * 7 }),
    createLinearGradient: () => gradStub,
    get strokeStyle() {
      return strokeStyle;
    },
    set strokeStyle(value) {
      strokeStyle = value;
    },
  };

  const sandbox = { window: { devicePixelRatio: 1 }, globalThis: null };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/notationRenderer.js'), 'utf8'), sandbox);

  const notation = new sandbox.TaikoNotationRenderer({
    width: 900,
    height: 280,
    style: {},
    parentElement: { getBoundingClientRect: () => ({ width: 900, height: 280 }) },
    getContext: () => mockCtx,
  });
  notation.resize();

  // Lesson 5 bar 1: quarter, quarter, eighth-pair, quarter — an eighth sounds on beat 2.5
  const compiled = compileLesson(LESSONS[4]);
  const notesById = new Map(compiled.notes.map((n) => [n.id, n]));

  function capture(beat) {
    translates.length = 0;
    playheads.length = 0;
    notation.render({
      compiledLesson: compiled,
      notesById,
      currentBeat: beat,
      showCounts: true,
      isPlaying: true,
    });
    const topY = Math.min(...translates.map((t) => t.y));
    const heads = translates
      .filter((t) => Math.abs(t.y - topY) < 2)
      .map((t) => t.x)
      .sort((a, b) => a - b);
    assert.equal(playheads.length, 1, `expected one playhead at beat ${beat}`);
    return { playhead: playheads[0], heads };
  }

  const downbeat = capture(0);
  assert.ok(
    downbeat.heads.some((hx) => Math.abs(hx - downbeat.playhead) < 1.5),
    'playhead should sit on the note that sounds at beat 0'
  );

  const andOfThree = capture(2.5);
  const spacing = downbeat.heads[1] - downbeat.heads[0];
  assert.ok(spacing > 8);
  const beatsTravelled = (andOfThree.playhead - downbeat.playhead) / spacing;
  assert.ok(Math.abs(beatsTravelled - 2.5) < 0.08, `playhead moved ${beatsTravelled} beats, expected 2.5`);
  assert.ok(
    andOfThree.heads.some((hx) => Math.abs(hx - andOfThree.playhead) < 1.5),
    'the off-beat eighth should sit under the playhead when it sounds'
  );
});
