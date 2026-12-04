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
    }

    /**
     * Evaluate a student tap at `tapBeat` with current `bpm`.
     * Returns judgment info for visual/mascot feedback.
     */
    registerTap(tapBeat, bpm) {
      const msPerBeat = 60000 / bpm;

      // Advance past any notes that are already expired (safety if updateAutoMisses wasn't called yet)
      this.updateAutoMisses(tapBeat, bpm);

      // Ignore taps during early count-in (before beat -0.35)
      if (tapBeat < -0.35) {
        return { type: 'countin', deltaMs: 0, note: null };
      }

      // Find nearest pending note within GOOD_MS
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

      if (bestIdx !== -1 && bestAbsMs <= GOOD_MS) {
        const note = this.notes[bestIdx];
        note.deltaMs = Math.round(bestDeltaMs);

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

      // Tap did not match any note inside the hit window -> extra tap (e.g., hit during rest)
      this.extraTapCount += 1;
      this.combo = 0;

      // Check if tap landed inside a rest beat or the held beat of a half note
      const beatFloor = Math.floor(tapBeat);
      const restSlot = this.slots.find(
        (s) => s.symbol === 'r' && beatFloor >= s.beatPos && beatFloor < s.beatPos + s.durationBeats
      );
      const holdSlot = this.slots.find(
        (s) => s.symbol === 'h' && tapBeat >= s.beatPos + 0.5 && tapBeat < s.beatPos + 2
      );

      return {
        type: 'extra',
        onRest: Boolean(restSlot),
        onHold: Boolean(holdSlot),
        deltaMs: bestIdx !== -1 ? Math.round(bestDeltaMs) : 0,
        note: null,
      };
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
    BeatClock,
    RhythmJudge,
  };
});
