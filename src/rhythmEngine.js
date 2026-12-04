(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TaikoRhythmEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PERFECT_MS = 60;
  const GOOD_MS = 130;
  const AUTO_MISS_MS = 140;
  // Extra slack so a long note finishes just before the next note's hit window opens.
  const HOLD_WINDOW_SLACK_MS = 25;

  /**
   * Beat at which a held long note has been sustained long enough to score.
   * A tap (well under half a beat) never reaches this point. The threshold also
   * sits just before the next note's early window, so the player can let go and
   * strike the following note without the sustain swallowing that hit.
   */
  function holdCompleteBeat(note, bpm) {
    const msPerBeat = 60000 / bpm;
    const earlyBeats = (GOOD_MS + HOLD_WINDOW_SLACK_MS) / msPerBeat;
    const endBeat = note.beatPos + note.durationBeats;
    const justBeforeNext = endBeat - earlyBeats;
    const earliest = note.beatPos + Math.max(0.55, note.durationBeats * 0.62);
    return Math.max(earliest, Math.min(justBeforeNext, endBeat - 0.02));
  }

  class BeatClock {
    constructor(bpm, startAudioTime, startBeat = -4) {
      this.bpm = bpm;
      this.anchorAudioTime = startAudioTime;
      this.anchorBeat = startBeat;
    }

    beatAt(audioTime) {
      return this.anchorBeat + (audioTime - this.anchorAudioTime) * (this.bpm / 60);
    }

    audioTimeAt(beat) {
      return this.anchorAudioTime + (beat - this.anchorBeat) * (60 / this.bpm);
    }

    setBpm(newBpm, currentAudioTime) {
      const currentBeat = this.beatAt(currentAudioTime);
      this.anchorBeat = currentBeat;
      this.anchorAudioTime = currentAudioTime;
      this.bpm = newBpm;
      return currentBeat;
    }
  }

  class RhythmJudge {
    constructor(compiledLesson) {
      this.lesson = compiledLesson.lesson;
      this.totalBars = compiledLesson.totalBars;
      this.totalBeats = compiledLesson.totalBeats;
      this.slots = compiledLesson.slots;
      // Deep-clone notes so replays start clean
      this.notes = compiledLesson.notes.map((n) => ({ ...n }));
      this.nextPendingIdx = 0;

      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.perfectCount = 0;
      this.goodCount = 0;
      this.missCount = 0;
      this.extraTapCount = 0;
      this.earlyCount = 0;
      this.lateCount = 0;
      this.holdMissCount = 0;
      this.activeHoldIdx = -1;
    }

    isHolding() {
      return this.activeHoldIdx !== -1;
    }

    /**
     * Evaluate a student tap at `tapBeat` with current `bpm`.
     * Returns judgment info for visual/mascot feedback.
     */
    registerTap(tapBeat, bpm) {
      const msPerBeat = 60000 / bpm;

      // Advance past any notes that are already expired (safety if updateAutoMisses wasn't called yet)
      this.updateAutoMisses(tapBeat, bpm);
      this.resolveSustains(tapBeat, bpm);

      // Ignore taps during early count-in (before beat -0.35)
      if (tapBeat < -0.35) {
        return { type: 'countin', deltaMs: 0, note: null };
      }

      // A second press while a long note is still in progress joins the hold.
      // It is not a new hit and it is not an extra tap.
      let sustained = null;
      if (this.activeHoldIdx !== -1) {
        const held = this.notes[this.activeHoldIdx];
        if (tapBeat < holdCompleteBeat(held, bpm)) {
          return {
            type: 'holding',
            joined: true,
            deltaMs: held.deltaMs,
            timingHint: 'spot-on',
            note: held,
          };
        }
        sustained = this._completeHold(held);
      }

      const hit = this._matchPending(tapBeat, msPerBeat);
      if (hit) {
        if (sustained) hit.alsoSustained = sustained;
        return hit;
      }
      if (sustained) return sustained;
      return this._extraTap(tapBeat, msPerBeat);
    }

    /**
     * Finger / key lifted. Scores the long note only when it was held
     * through holdCompleteBeat; an early release is a miss and scores nothing.
     */
    registerRelease(releaseBeat, bpm) {
      if (this.activeHoldIdx === -1) return null;
      const done = this.resolveSustains(releaseBeat, bpm);
      if (done) return done;
      if (this.activeHoldIdx === -1) return null;
      return this._failHold(this.notes[this.activeHoldIdx]);
    }

    /**
     * Award a long note once the player has held it long enough.
     * Safe to call every frame; returns the judgment once, then null.
     */
    resolveSustains(currentBeat, bpm) {
      if (this.activeHoldIdx === -1) return null;
      const note = this.notes[this.activeHoldIdx];
      if (!note || note.status !== 'holding') {
        this.activeHoldIdx = -1;
        return null;
      }
      if (currentBeat >= holdCompleteBeat(note, bpm)) {
        return this._completeHold(note);
      }
      return null;
    }

    /**
     * Mark notes whose hit window has passed as 'miss'.
     * Returns newly missed notes so the UI can trigger animations.
     */
    updateAutoMisses(currentBeat, bpm) {
      const msPerBeat = 60000 / bpm;
      const newlyMissed = [];

      while (this.nextPendingIdx < this.notes.length) {
        const note = this.notes[this.nextPendingIdx];
        if (note.status !== 'pending') {
          this.nextPendingIdx += 1;
          continue;
        }
        const deltaMs = (currentBeat - note.beatPos) * msPerBeat;
        if (deltaMs > AUTO_MISS_MS) {
          note.status = 'miss';
          note.deltaMs = null;
          this.missCount += 1;
          this.combo = 0;
          newlyMissed.push(note);
          this.nextPendingIdx += 1;
        } else {
          break;
        }
      }

      return newlyMissed;
    }

    _matchPending(tapBeat, msPerBeat) {
      let bestIdx = -1;
      let bestAbsMs = Infinity;
      let bestDeltaMs = 0;

      for (let i = this.nextPendingIdx; i < this.notes.length; i++) {
        const note = this.notes[i];
        if (note.status !== 'pending') continue;
        const deltaMs = (tapBeat - note.beatPos) * msPerBeat;
        const absMs = Math.abs(deltaMs);

        if (absMs < bestAbsMs) {
          bestAbsMs = absMs;
          bestDeltaMs = deltaMs;
          bestIdx = i;
        }
        // Notes are sorted chronologically; once far in the future, stop scanning
        if (deltaMs < -GOOD_MS * 2) {
          break;
        }
      }

      if (bestIdx === -1 || bestAbsMs > GOOD_MS) return null;

      const note = this.notes[bestIdx];
      note.deltaMs = Math.round(bestDeltaMs);

      // Long notes (half notes) only score after the key is held for their length.
      if (note.kind === 'half') {
        note.attackQuality = bestAbsMs <= PERFECT_MS ? 'perfect' : 'good';
        note.status = 'holding';
        this.activeHoldIdx = bestIdx;
        this._advancePointer();
        return {
          type: 'holding',
          joined: false,
          deltaMs: note.deltaMs,
          timingHint:
            note.attackQuality === 'perfect' ? 'spot-on' : note.deltaMs < 0 ? 'early' : 'late',
          attack: note.attackQuality,
          note,
        };
      }

      if (bestAbsMs <= PERFECT_MS) {
        note.status = 'perfect';
        this.perfectCount += 1;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 100 + Math.min(this.combo, 20) * 5;
        this._advancePointer();
        return {
          type: 'perfect',
          deltaMs: note.deltaMs,
          timingHint: 'spot-on',
          note,
        };
      }

      note.status = 'good';
      this.goodCount += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += 60 + Math.min(this.combo, 20) * 3;
      if (note.deltaMs < -25) this.earlyCount += 1;
      else if (note.deltaMs > 25) this.lateCount += 1;
      this._advancePointer();
      return {
        type: 'good',
        deltaMs: note.deltaMs,
        timingHint: note.deltaMs < 0 ? 'early' : 'late',
        note,
      };
    }

    _extraTap(tapBeat, msPerBeat) {
      this.extraTapCount += 1;
      this.combo = 0;

      const beatFloor = Math.floor(tapBeat + 1e-6);
      const restSlot = this.slots.find(
        (s) => s.symbol === 'r' && beatFloor >= s.beatPos && beatFloor < s.beatPos + s.durationBeats
      );
      const holdSlot = this.slots.find(
        (s) =>
          s.symbol === 'h' &&
          tapBeat >= s.beatPos + 0.35 &&
          tapBeat < s.beatPos + s.durationBeats
      );

      let deltaMs = 0;
      for (let i = this.nextPendingIdx; i < this.notes.length; i++) {
        const note = this.notes[i];
        if (note.status !== 'pending') continue;
        deltaMs = Math.round((tapBeat - note.beatPos) * msPerBeat);
        break;
      }

      return {
        type: 'extra',
        onRest: Boolean(restSlot),
        onHold: Boolean(holdSlot),
        deltaMs,
        note: null,
      };
    }

    _completeHold(note) {
      const quality = note.attackQuality === 'good' ? 'good' : 'perfect';
      note.status = quality;
      this.activeHoldIdx = -1;

      if (quality === 'perfect') {
        this.perfectCount += 1;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.score += 100 + Math.min(this.combo, 20) * 5;
        return {
          type: 'perfect',
          deltaMs: note.deltaMs,
          timingHint: 'spot-on',
          note,
          sustained: true,
        };
      }

      this.goodCount += 1;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.score += 60 + Math.min(this.combo, 20) * 3;
      if (note.deltaMs < -25) this.earlyCount += 1;
      else if (note.deltaMs > 25) this.lateCount += 1;
      return {
        type: 'good',
        deltaMs: note.deltaMs,
        timingHint: note.deltaMs < 0 ? 'early' : note.deltaMs > 0 ? 'late' : 'spot-on',
        note,
        sustained: true,
      };
    }

    _failHold(note) {
      note.status = 'miss';
      note.deltaMs = null;
      this.missCount += 1;
      this.holdMissCount += 1;
      this.combo = 0;
      this.activeHoldIdx = -1;
      return {
        type: 'hold-miss',
        deltaMs: 0,
        note,
        onHold: true,
      };
    }

    _advancePointer() {
      while (
        this.nextPendingIdx < this.notes.length &&
        this.notes[this.nextPendingIdx].status !== 'pending'
      ) {
        this.nextPendingIdx += 1;
      }
    }

    getSummary() {
      const totalNotes = this.notes.length;
      const weightedHits = this.perfectCount * 1.0 + this.goodCount * 0.7;
      const denominator = Math.max(1, totalNotes + this.extraTapCount * 0.5);
      const accuracy = Math.max(0, Math.min(100, Math.round((weightedHits / denominator) * 100)));

      let stars = 0;
      if (accuracy >= 88) stars = 3;
      else if (accuracy >= 68) stars = 2;
      else if (accuracy >= 40) stars = 1;

      let rank = 'C';
      if (accuracy >= 94) rank = 'S';
      else if (accuracy >= 82) rank = 'A';
      else if (accuracy >= 65) rank = 'B';

      return {
        totalNotes,
        score: this.score,
        maxCombo: this.maxCombo,
        perfectCount: this.perfectCount,
        goodCount: this.goodCount,
        missCount: this.missCount,
        extraTapCount: this.extraTapCount,
        earlyCount: this.earlyCount,
        lateCount: this.lateCount,
        holdMissCount: this.holdMissCount,
        accuracy,
        stars,
        rank,
      };
    }
  }

  return {
    PERFECT_MS,
    GOOD_MS,
    AUTO_MISS_MS,
    holdCompleteBeat,
    BeatClock,
    RhythmJudge,
  };
});
