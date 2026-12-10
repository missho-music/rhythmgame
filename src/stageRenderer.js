(function (root) {
  function holdLengthBeats(durationBeats) {
    const fromEngine = root.TaikoRhythmEngine && root.TaikoRhythmEngine.holdLengthBeats;
    if (fromEngine) return fromEngine(durationBeats);
    const beats = Number(durationBeats) || 2;
    return Math.min(beats - 0.7, Math.max(0.9, beats * 0.55));
  }

  class StageRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = window.devicePixelRatio || 1;
      this.width = 900;
      this.height = 290;

      this.particles = [];
      this.floatingTexts = [];
      this.targetPulse = 0; // 0..1
      this.targetPulseColor = '#fbbf24';
      this.mascotMood = 'happy'; // 'happy' | 'hype' | 'oops'
      this.mascotMoodTimer = 0;
      this.leftStickSwing = 0;
      this.rightStickSwing = 0;
      this.lastViewMode = 'both';
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, Math.floor(rect.width));
      this.height = Math.max(130, Math.floor(rect.height));
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    resetEffects() {
      this.particles = [];
      this.floatingTexts = [];
      this.targetPulse = 0;
      this.mascotMood = 'happy';
      this.mascotMoodTimer = 0;
      this.leftStickSwing = 0;
      this.rightStickSwing = 0;
    }

    triggerTapEffect(hand, judgment) {
      if (hand === 'left') this.leftStickSwing = 1;
      else if (hand === 'right') this.rightStickSwing = 1;
      else {
        this.leftStickSwing = 1;
        this.rightStickSwing = 1;
      }

      this.targetPulse = 1;

      const fx = this.lastViewMode === 'score' ? this.width * 0.5 : this._getHitX();
      const fy = this.lastViewMode === 'score' ? this.height * 0.62 : this._getLaneY();

      if (!judgment || judgment.type === 'countin') {
        this.targetPulseColor = '#94a3b8';
        return;
      }

      if (judgment.type === 'perfect') {
        this.targetPulseColor = '#fbbf24';
        this.mascotMood = 'hype';
        this.mascotMoodTimer = 0.45;
        this._spawnParticles(fx, fy, '#fbbf24', 14);
        this._spawnFloatingText(fx, fy - 46, '完美!', '#fde047', 22);
      } else if (judgment.type === 'good') {
        this.targetPulseColor = '#34d399';
        this.mascotMood = 'happy';
        this.mascotMoodTimer = 0.35;
        this._spawnParticles(fx, fy, '#34d399', 8);
        const hint =
          judgment.timingHint === 'early'
            ? '不錯 (偏快)'
            : judgment.timingHint === 'late'
              ? '不錯 (偏慢)'
              : '不錯!';
        this._spawnFloatingText(fx, fy - 44, hint, '#6ee7b7', 18);
      } else if (judgment.type === 'holding') {
        if (judgment.joined) {
          this.targetPulseColor = '#f472b6';
          return;
        }
        this.targetPulseColor = '#f472b6';
        this.mascotMood = 'happy';
        this.mascotMoodTimer = 0.35;
        this._spawnFloatingText(fx, fy - 44, '按住!', '#f9a8d4', 20);
      } else if (judgment.type === 'hold-miss') {
        this.targetPulseColor = '#f87171';
        this.mascotMood = 'oops';
        this.mascotMoodTimer = 0.5;
        this._spawnFloatingText(fx, fy - 44, '放早了!', '#fca5a5', 18);
      } else if (judgment.type === 'extra') {
        this.targetPulseColor = '#f87171';
        this.mascotMood = 'oops';
        this.mascotMoodTimer = 0.45;
        const msg = judgment.onRest ? '休止符!' : judgment.onHold ? '長音要按住!' : '多敲了';
        this._spawnFloatingText(fx, fy - 44, msg, '#fca5a5', 17);
      }
    }

    triggerMissEffect() {
      const fx = this.lastViewMode === 'score' ? this.width * 0.5 : this._getHitX() + 10;
      const fy = this.lastViewMode === 'score' ? this.height * 0.62 : this._getLaneY();
      this.mascotMood = 'oops';
      this.mascotMoodTimer = 0.4;
      this._spawnFloatingText(fx, fy - 42, '漏拍!', '#f87171', 18);
    }

    _getHitX() {
      return Math.max(72, Math.min(130, this.width * 0.14));
    }

    _getLaneY() {
      return this.height * 0.744;
    }

    _spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 90 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3 + Math.random() * 4,
          life: 1,
          color,
        });
      }
    }

    _spawnFloatingText(x, y, text, color, size) {
      // Keep only the last 3 floating labels so screen stays clean
      if (this.floatingTexts.length >= 3) {
        this.floatingTexts.shift();
      }
      const last = this.floatingTexts[this.floatingTexts.length - 1];
      const stackedY = last && last.life > 0.85 ? Math.min(last.y, y) - 28 : y;
      this.floatingTexts.push({
        x,
        y: stackedY,
        text,
        color,
        size,
        life: 1,
      });
    }

    update(dt) {
      if (this.targetPulse > 0) {
        this.targetPulse = Math.max(0, this.targetPulse - dt * 5.2);
      }
      if (this.leftStickSwing > 0) {
        this.leftStickSwing = Math.max(0, this.leftStickSwing - dt * 6.5);
      }
      if (this.rightStickSwing > 0) {
        this.rightStickSwing = Math.max(0, this.rightStickSwing - dt * 6.5);
      }
      if (this.mascotMoodTimer > 0) {
        this.mascotMoodTimer = Math.max(0, this.mascotMoodTimer - dt);
        if (this.mascotMoodTimer === 0) {
          this.mascotMood = 'happy';
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt * 2.1;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt * 1.8;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    render(state) {
      const {
        compiledLesson,
        notes,
        currentBeat,
        combo,
        showCounts,
        isPlaying,
        viewMode = 'both',
      } = state;

      this.lastViewMode = viewMode;
      const showTrack = viewMode !== 'score';

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      const stageH = showTrack ? h * 0.48 : h;
      const laneTop = h * 0.48;
      const laneHeight = h * 0.48;
      const laneY = laneTop + laneHeight * 0.55;
      const hitX = this._getHitX();

      ctx.clearRect(0, 0, w, h);

      // 1. Animated Stage Background
      this._drawStageBackdrop(ctx, w, stageH, currentBeat, combo, isPlaying);

      // 2. Animated Taiko Mascot ("Tambo")
      this._drawMascot(ctx, w, stageH, currentBeat, combo, isPlaying);

      // 3. Taiko Scrolling Hit Track (hidden in 'score' mode)
      if (showTrack) {
        this._drawHitTrack(
          ctx,
          w,
          laneTop,
          laneHeight,
          laneY,
          hitX,
          compiledLesson,
          notes,
          currentBeat,
          showCounts,
          isPlaying
        );
      } else if (!isPlaying && currentBeat <= -4) {
        ctx.save();
        ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
        ctx.font = '700 15px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('樂譜關：只看五線譜，長音要按住', w * 0.5, stageH < 190 ? 16 : stageH - 28);
        ctx.restore();
      }

      // 4. Count-in Overlay (beats -4 to 0)
      if (isPlaying && currentBeat < 0) {
        this._drawCountInBanner(ctx, w, stageH, currentBeat);
      }

      // 5. Combo Badge on Stage
      if (combo >= 3) {
        this._drawComboBadge(ctx, w, stageH, combo);
      }

      // 6. Particles & Floating Judgment Callouts
      this._drawParticlesAndTexts(ctx);
    }

    _drawStageBackdrop(ctx, w, stageH, currentBeat, combo, isPlaying) {
      const fever = combo >= 10;
      const grad = ctx.createLinearGradient(0, 0, 0, stageH);
      if (fever) {
        grad.addColorStop(0, '#311042');
        grad.addColorStop(1, '#581c87');
      } else {
        grad.addColorStop(0, '#171c3a');
        grad.addColorStop(1, '#262d59');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, stageH);

      // Subtle beat-reactive spotlights
      const beatPulse = isPlaying ? Math.max(0, Math.cos(currentBeat * Math.PI * 2) * 0.5 + 0.5) : 0.35;
      ctx.save();
      ctx.fillStyle = fever
        ? `rgba(250, 204, 21, ${0.07 + beatPulse * 0.08})`
        : `rgba(99, 102, 241, ${0.06 + beatPulse * 0.06})`;

      ctx.beginPath();
      ctx.moveTo(w * 0.22, 0);
      ctx.lineTo(w * 0.08, stageH);
      ctx.lineTo(w * 0.38, stageH);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 0.78, 0);
      ctx.lineTo(w * 0.62, stageH);
      ctx.lineTo(w * 0.92, stageH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Festival bunting / lanterns along top
      const lanternCount = Math.max(5, Math.floor(w / 140));
      const sway = isPlaying ? Math.sin(currentBeat * Math.PI) * 3 : 0;
      const lanternColors = ['#ff5a5f', '#ffb703', '#2ec4b6', '#ff9f1c'];
      for (let i = 0; i < lanternCount; i++) {
        const lx = ((i + 0.5) / lanternCount) * w;
        const ly = 16 + (i % 2) * 6;
        const color = lanternColors[i % lanternColors.length];

        ctx.save();
        ctx.translate(lx, 0);
        ctx.rotate((sway * (i % 2 === 0 ? 1 : -1) * Math.PI) / 180);

        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, ly);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(0, ly + 11, 11, 13, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.ellipse(-3, ly + 8, 3, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-6, ly - 2, 12, 3);
        ctx.fillRect(-6, ly + 22, 12, 3);
        ctx.restore();
      }

      // Stage floor strip
      ctx.fillStyle = '#3b2419';
      ctx.fillRect(0, stageH - 12, w, 12);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, stageH - 12, w, 2);
    }

    _drawMascot(ctx, w, stageH, currentBeat, combo, isPlaying) {
      const cx = w * 0.5;
      const shortStage = stageH < 190;
      const bounce = isPlaying ? Math.abs(Math.sin(currentBeat * Math.PI)) * (shortStage ? 5 : 9) : 0;
      const baseScale = Math.min(1, stageH / 140) * (shortStage ? 0.74 : 1);
      const cy = stageH - (shortStage ? 30 : 46) * baseScale - bounce;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(baseScale, baseScale);

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 42 + bounce * 0.7, 36 - bounce * 0.4, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Drum body (back rim)
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Drum face
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.fill();

      // Headband (hachimaki)
      ctx.fillStyle = combo >= 10 ? '#f59e0b' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(0, 0, 31, -Math.PI * 0.88, -Math.PI * 0.12);
      ctx.lineTo(24, -18);
      ctx.arc(0, 0, 25, -Math.PI * 0.14, -Math.PI * 0.86, true);
      ctx.closePath();
      ctx.fill();

      // Facial expressions
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';

      if (this.mascotMood === 'oops') {
        // > < eyes
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.lineTo(-8, -2);
        ctx.lineTo(-14, 2);
        ctx.moveTo(14, -6);
        ctx.lineTo(8, -2);
        ctx.lineTo(14, 2);
        ctx.stroke();

        // wavy mouth
        ctx.beginPath();
        ctx.arc(0, 11, 5, Math.PI, 0);
        ctx.stroke();
      } else if (this.mascotMood === 'hype' || combo >= 10) {
        // Joyful ^ ^ eyes
        ctx.beginPath();
        ctx.arc(-11, -2, 5, Math.PI, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(11, -2, 5, Math.PI, 0);
        ctx.stroke();

        // Big open smile
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(0, 6, 8, 0, Math.PI);
        ctx.fill();
      } else {
        // Cheerful dot eyes
        ctx.beginPath();
        ctx.arc(-11, -3, 3.5, 0, Math.PI * 2);
        ctx.arc(11, -3, 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Smile
        ctx.beginPath();
        ctx.arc(0, 5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }

      // Rosy cheeks
      ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
      ctx.beginPath();
      ctx.arc(-18, 5, 4.5, 0, Math.PI * 2);
      ctx.arc(18, 5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Left & Right drumsticks (swing on taps!)
      const leftAngle = -0.55 + this.leftStickSwing * 0.95;
      const rightAngle = 0.55 - this.rightStickSwing * 0.95;

      this._drawStick(ctx, -44, 8, leftAngle);
      this._drawStick(ctx, 44, 8, rightAngle);

      ctx.restore();
    }

    _drawStick(ctx, x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-3.5, -24, 7, 30, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    _drawHitTrack(
      ctx,
      w,
      laneTop,
      laneHeight,
      laneY,
      hitX,
      compiledLesson,
      notes,
      currentBeat,
      showCounts,
      isPlaying
    ) {
      // Track background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, laneTop, w, laneHeight);

      // Subtle inner rail highlight
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, laneTop + 10, w, laneHeight - 20);

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, laneTop + 10);
      ctx.lineTo(w, laneTop + 10);
      ctx.moveTo(0, laneTop + laneHeight - 10);
      ctx.lineTo(w, laneTop + laneHeight - 10);
      ctx.stroke();

      // Pixels per beat (scales gracefully with screen width)
      const pxPerBeat = Math.max(100, Math.min(164, (w - hitX) / 4.35));
      const lookaheadBeats = (w - hitX + 60) / pxPerBeat;
      const pastBeats = (hitX + 60) / pxPerBeat;

      const minBeat = Math.floor((currentBeat - pastBeats) * 2) / 2;
      const maxBeat = Math.ceil((currentBeat + lookaheadBeats) * 2) / 2;

      // Scroll beat grid lines & bar numbers
      for (let b = Math.max(0, minBeat); b <= compiledLesson.totalBeats && b <= maxBeat; b += 0.5) {
        const x = hitX + (b - currentBeat) * pxPerBeat;
        const isWhole = Math.abs(b - Math.round(b)) < 0.01;
        const beatInt = Math.round(b);
        const isBarLine = isWhole && beatInt % 4 === 0;

        if (isBarLine) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x, laneTop + 10);
          ctx.lineTo(x, laneTop + laneHeight - 10);
          ctx.stroke();

          if (beatInt < compiledLesson.totalBeats) {
            ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
            ctx.font = '700 10px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(`第 ${Math.floor(beatInt / 4) + 1} 小節`, x + 5, laneTop + 12);
          }
        } else if (isWhole) {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, laneTop + 14);
          ctx.lineTo(x, laneTop + laneHeight - 14);
          ctx.stroke();
        } else {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, laneTop + 20);
          ctx.lineTo(x, laneTop + laneHeight - 20);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Draw subtle rest cues on the track floor
      for (const slot of compiledLesson.slots) {
        if (slot.symbol !== 'r' && slot.symbol !== 'er') continue;
        if (slot.beatPos < currentBeat - pastBeats || slot.beatPos > currentBeat + lookaheadBeats) continue;
        const rx = hitX + (slot.beatPos - currentBeat) * pxPerBeat;
        const restR = slot.symbol === 'er' ? 12 : 17;

        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rx, laneY, restR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
        ctx.font = '700 10px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('休止', rx, laneY);
        ctx.restore();
      }

      // Hit Target Circle (left bullseye)
      const baseTargetR = Math.min(28, laneHeight * 0.27);
      const pulseExtra = this.targetPulse * 9;

      if (this.targetPulse > 0) {
        ctx.save();
        ctx.strokeStyle = this.targetPulseColor;
        ctx.globalAlpha = this.targetPulse * 0.85;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(hitX, laneY, baseTargetR + 10 + (1 - this.targetPulse) * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(hitX, laneY, baseTargetR + pulseExtra * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this.targetPulse > 0.15 ? this.targetPulseColor : '#e2e8f0';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(hitX, laneY, baseTargetR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hitX, laneY, baseTargetR * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Draw connecting beams for grouped notes (eighths and sixteenths)
      const noteById = new Map(notes.map((note) => [note.id, note]));
      const beamedSymbols = new Set(['ee', 'ssss', 'ess', 'sse', 'des']);
      for (const slot of compiledLesson.slots) {
        if (!beamedSymbols.has(slot.symbol) || slot.noteIds.length < 2) continue;
        if (slot.beatPos + slot.durationBeats < currentBeat - pastBeats || slot.beatPos > currentBeat + lookaheadBeats) {
          continue;
        }
        const group = slot.noteIds.map((id) => noteById.get(id)).filter(Boolean);
        ctx.save();
        ctx.strokeStyle = slot.symbol === 'ee' ? 'rgba(251, 191, 36, 0.55)' : 'rgba(34, 211, 238, 0.55)';
        ctx.lineWidth = slot.symbol === 'ssss' ? 4 : 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        group.forEach((note, index) => {
          const x = hitX + (note.beatPos - currentBeat) * pxPerBeat;
          if (index === 0) ctx.moveTo(x, laneY);
          else ctx.lineTo(x, laneY);
        });
        ctx.stroke();
        ctx.restore();
      }

      // Draw scrolling hit notes (back-to-front so upcoming beat 1 sits cleanly on top)
      for (let i = notes.length - 1; i >= 0; i--) {
        const note = notes[i];
        if (note.beatPos + (note.durationBeats || 1) < currentBeat - pastBeats || note.beatPos > currentBeat + lookaheadBeats) {
          continue;
        }
        const isEighth = note.kind === 'eighth-on' || note.kind === 'eighth-off' || note.kind === 'sync-eighth';
        const isSixteenth = note.kind === 'sixteenth';
        const isDotted = note.kind === 'dotted-quarter' || note.kind === 'dotted-eighth';
        const isSync = note.kind === 'sync-eighth' || note.kind === 'sync-quarter';
        const isHalf = note.kind === 'half';
        const tailBeats = isHalf ? holdLengthBeats(note.durationBeats || 2) : 0;
        // Short notes pop on a hit. A long note's tail stops short of the next
        // attack, so it leaves the target before that note arrives.
        const sustainDone = !isHalf || currentBeat >= note.beatPos + tailBeats - 0.02;
        if ((note.status === 'perfect' || note.status === 'good') && sustainDone) {
          continue;
        }

        const nx = hitX + (note.beatPos - currentBeat) * pxPerBeat;
        // Sixteenths sit a quarter-beat apart, so their radius tracks the beat
        // width and stays clear of the next (larger) note.
        const fit = Math.min(1, pxPerBeat / 146);
        const r = (isSixteenth ? 8 : isEighth ? 16 : isHalf ? 20 : 17) * fit;
        const halo = isSixteenth ? 1.4 : 2.6;

        ctx.save();
        if (note.status === 'miss') {
          ctx.globalAlpha = 0.4;
        }

        // Tail matches the hold that scores, and stops before the next note.
        if (isHalf) {
          const tailEndX = nx + pxPerBeat * tailBeats;
          const heldBeats = Math.max(0, Math.min(tailBeats, currentBeat - note.beatPos));
          const heldEndX = nx + pxPerBeat * heldBeats;
          ctx.fillStyle = note.status === 'miss' ? 'rgba(100, 116, 139, 0.4)' : 'rgba(236, 72, 153, 0.22)';
          ctx.strokeStyle = note.status === 'miss' ? '#64748b' : '#f472b6';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(nx, laneY - r * 0.68, Math.max(4, tailEndX - nx), r * 1.36, r * 0.68);
          ctx.fill();
          ctx.stroke();
          if (heldBeats > 0.04 && note.status !== 'miss') {
            const fillColor =
              note.status === 'holding'
                ? 'rgba(244, 114, 182, 0.92)'
                : note.status === 'perfect'
                  ? 'rgba(251, 191, 36, 0.85)'
                  : note.status === 'good'
                    ? 'rgba(52, 211, 153, 0.85)'
                    : 'rgba(244, 114, 182, 0.55)';
            ctx.fillStyle = fillColor;
            ctx.beginPath();
            ctx.roundRect(nx, laneY - r * 0.68, Math.max(4, heldEndX - nx), r * 1.36, r * 0.68);
            ctx.fill();
          }
        } else if (note.tailBeats) {
          const tailEndX = nx + pxPerBeat * note.tailBeats;
          ctx.fillStyle = isSync ? 'rgba(192, 132, 252, 0.35)' : 'rgba(251, 146, 60, 0.32)';
          ctx.beginPath();
          ctx.roundRect(nx, laneY - r * 0.4, Math.max(4, tailEndX - nx), r * 0.8, r * 0.4);
          ctx.fill();
        }

        // Outer white ring
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(nx, laneY, r + halo, 0, Math.PI * 2);
        ctx.fill();

        // Colored Taiko head (Red=Quarter, Gold=Eighth, Pink=Half)
        ctx.fillStyle =
          note.status === 'miss'
            ? '#64748b'
            : note.status === 'holding'
              ? '#db2777'
              : isSixteenth
                ? '#06b6d4'
                : isSync
                  ? '#a855f7'
                  : isDotted
                    ? '#f97316'
                    : isEighth
                      ? '#f59e0b'
                      : isHalf
                        ? '#ec4899'
                        : '#ef4444';
        ctx.beginPath();
        ctx.arc(nx, laneY, r, 0, Math.PI * 2);
        ctx.fill();

        // Inner highlight arc
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.beginPath();
        ctx.arc(nx - r * 0.2, laneY - r * 0.22, r * 0.45, 0, Math.PI * 2);
        ctx.fill();

        if (showCounts) {
          ctx.fillStyle = '#ffffff';
          ctx.font = `900 ${isSixteenth ? 10 : isEighth ? 13 : isHalf ? 12 : 15}px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(note.countLabel, nx, laneY + 1);
        }
        ctx.restore();
      }

      // Prompt before pressing Play
      if (!isPlaying && currentBeat <= -4) {
        ctx.save();
        ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
        ctx.font = '700 15px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('按「開始」或空白鍵起拍！', w * 0.55, laneY - 40);
        ctx.restore();
      }
    }

    _drawCountInBanner(ctx, w, stageH, currentBeat) {
      const beatIdx = Math.min(4, Math.max(1, Math.floor(currentBeat + 4) + 1));
      const frac = (currentBeat + 4) - Math.floor(currentBeat + 4);
      const scale = 1 + Math.max(0, 0.22 * (1 - frac * 2.5));
      const compact = stageH < 190;
      const boxW = compact ? 150 : 210;
      const boxH = compact ? 32 : 56;
      const y = compact ? 22 : stageH * 0.42;

      ctx.save();
      ctx.translate(w * 0.5, y);
      ctx.scale(scale, scale);

      ctx.fillStyle = compact ? '#0f172a' : 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, boxH / 2);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = `900 ${compact ? 16 : 22}px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`預備拍：${beatIdx}`, 0, 1);
      ctx.restore();
    }

    _drawComboBadge(ctx, w, stageH, combo) {
      ctx.save();
      const bx = w - 82;
      const by = 46;
      const isFever = combo >= 10;

      ctx.fillStyle = isFever ? 'rgba(245, 158, 11, 0.24)' : 'rgba(99, 102, 241, 0.24)';
      ctx.strokeStyle = isFever ? '#fbbf24' : '#818cf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - 56, by - 22, 112, 44, 22);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isFever ? '#fde047' : '#e0e7ff';
      ctx.font = '900 18px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${combo} 連擊`, bx, by + 1);
      ctx.restore();
    }

    _drawParticlesAndTexts(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const ft of this.floatingTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.life);
        ctx.font = `900 ${ft.size}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }
    }
  }

  root.TaikoStageRenderer = StageRenderer;
})(typeof globalThis !== 'undefined' ? globalThis : this);
