(function (root) {
  class NotationRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = window.devicePixelRatio || 1;
      this.width = 900;
      this.height = 220;
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, Math.floor(rect.width));
      this.height = Math.max(165, Math.floor(rect.height));
      this.canvas.width = this.width * this.dpr;
      this.canvas.height = this.height * this.dpr;
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    render(state) {
      const {
        compiledLesson,
        notesById,
        currentBeat,
        showCounts,
        isPlaying,
      } = state;

      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;

      ctx.clearRect(0, 0, w, h);

      // Warm cream sheet-music paper background
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(0, 0, w, h);

      const barsPerRow = 4;
      const totalBars = compiledLesson.totalBars;
      const rowCount = Math.ceil(totalBars / barsPerRow);
      const activeBar = currentBeat < 0 ? 0 : Math.min(totalBars - 1, Math.floor(currentBeat / 4));
      const activeRow = Math.floor(activeBar / barsPerRow);

      const padLeft = Math.max(14, w * 0.02);
      const padRight = Math.max(14, w * 0.02);
      const topPad = 6;
      const bottomPad = 6;
      const rowH = (h - topPad - bottomPad) / rowCount;

      // Dedicated vertical bands per row so bar labels, stems, notes, and counts never overlap
      const headerH = rowCount >= 3 ? 14 : 16;
      const countBandH = showCounts ? (rowCount >= 3 ? 17 : 20) : 6;
      const stemRatio = 2.45;
      const staffHalfRatio = 2.0;
      const availableForStaff = Math.max(20, rowH - headerH - countBandH - 6);
      const lineGap = Math.max(4.0, Math.min(9.5, availableForStaff / (stemRatio + staffHalfRatio)));

      const clefZoneW = 54;
      const staffLeft = padLeft;
      const staffRight = w - padRight;
      const barsAreaLeft = staffLeft + clefZoneW;
      const barsAreaW = staffRight - barsAreaLeft;

      for (let r = 0; r < rowCount; r++) {
        const startBar = r * barsPerRow;
        const endBar = Math.min(totalBars, startBar + barsPerRow);
        const visibleBars = endBar - startBar;
        const rowTop = topPad + r * rowH;

        const isCurrentRow = isPlaying ? r === activeRow : r === 0;
        const isPastRow = isPlaying && r < activeRow;

        // Subtle row highlight for the currently active line
        if (isCurrentRow && isPlaying) {
          ctx.save();
          ctx.fillStyle = 'rgba(99, 102, 241, 0.06)';
          this._roundRect(ctx, padLeft - 6, rowTop + 1, w - padLeft - padRight + 12, rowH - 2, 10);
          ctx.fill();
          ctx.fillStyle = '#4f46e5';
          this._roundRect(ctx, padLeft - 6, rowTop + 5, 4, rowH - 10, 2);
          ctx.fill();
          ctx.restore();
        }

        const barW = barsAreaW / visibleBars;

        // Place staffCenterY strictly below headerH + stem height
        const usedSpan = headerH + 3 + (stemRatio + staffHalfRatio) * lineGap + countBandH;
        const extraSlack = Math.max(0, (rowH - usedSpan) * 0.5);
        const staffCenterY = rowTop + headerH + 3 + stemRatio * lineGap + extraSlack;
        const staffTop = staffCenterY - staffHalfRatio * lineGap;
        const staffBottom = staffCenterY + staffHalfRatio * lineGap;
        const countY = staffBottom + countBandH * 0.54;

        ctx.save();
        if (isPastRow) {
          ctx.globalAlpha = 0.55;
        }

        // 5 staff lines
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 5; i++) {
          const y = staffTop + i * lineGap;
          ctx.beginPath();
          ctx.moveTo(staffLeft, y);
          ctx.lineTo(staffRight, y);
          ctx.stroke();
        }

        // Emphasize middle drum line
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(staffLeft, staffCenterY);
        ctx.lineTo(staffRight, staffCenterY);
        ctx.stroke();

        // Percussion clef on left of every row
        this._drawPercussionClef(ctx, staffLeft + 12, staffCenterY, lineGap);

        // 4/4 time signature on Row 1
        if (r === 0) {
          ctx.save();
          ctx.fillStyle = '#1e293b';
          ctx.font = `900 ${Math.max(10, Math.round(lineGap * 2.05))}px Georgia, serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('4', staffLeft + 36, staffCenterY - lineGap * 0.95);
          ctx.fillText('4', staffLeft + 36, staffCenterY + lineGap * 1.0);
          ctx.restore();
        }

        // Barlines & bar labels (strictly in top header band)
        const barFontPx = rowCount >= 3 ? 10 : 11;
        for (let b = 0; b <= visibleBars; b++) {
          const x = barsAreaLeft + b * barW;
          const isFinal = startBar + b === totalBars;

          if (isFinal) {
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x - 5, staffTop);
            ctx.lineTo(x - 5, staffBottom);
            ctx.stroke();

            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.moveTo(x - 1, staffTop);
            ctx.lineTo(x - 1, staffBottom);
            ctx.stroke();
          } else {
            ctx.strokeStyle = b === 0 ? '#475569' : '#64748b';
            ctx.lineWidth = b === 0 ? 1.8 : 1.3;
            ctx.beginPath();
            ctx.moveTo(x, staffTop);
            ctx.lineTo(x, staffBottom);
            ctx.stroke();
          }

          if (b < visibleBars) {
            ctx.save();
            ctx.fillStyle = isCurrentRow && isPlaying ? '#4338ca' : '#64748b';
            ctx.font = `700 ${barFontPx}px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            ctx.fillText(`第 ${startBar + b + 1} 小節`, x + 4, rowTop + 2);
            ctx.restore();
          }
        }

        // Smooth playhead on active row (and waiting indicator on Row 1 during count-in)
        const rowStartBeat = startBar * 4;
        const rowEndBeat = endBar * 4;
        const showPlayhead =
          isPlaying &&
          ((r === 0 && currentBeat < 0) ||
            (currentBeat >= rowStartBeat - 0.12 && currentBeat < rowEndBeat));

        if (showPlayhead) {
          const clampedBeat = Math.max(rowStartBeat, Math.min(rowEndBeat, currentBeat));
          const localBeat = clampedBeat - rowStartBeat;
          const playheadX = barsAreaLeft + (localBeat / 4) * barW;
          const cursorTop = rowTop + headerH + 1;
          const cursorBottom = staffBottom + 6;

          ctx.save();
          const grad = ctx.createLinearGradient(playheadX - 15, 0, playheadX + 15, 0);
          grad.addColorStop(0, 'rgba(99, 102, 241, 0)');
          grad.addColorStop(0.5, 'rgba(99, 102, 241, 0.16)');
          grad.addColorStop(1, 'rgba(99, 102, 241, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(playheadX - 15, cursorTop, 30, cursorBottom - cursorTop + countBandH - 4);

          ctx.strokeStyle = '#4f46e5';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(playheadX, cursorTop + 3);
          ctx.lineTo(playheadX, cursorBottom);
          ctx.stroke();

          ctx.fillStyle = '#4f46e5';
          ctx.beginPath();
          ctx.moveTo(playheadX, cursorTop + 5);
          ctx.lineTo(playheadX - 4, cursorTop - 1);
          ctx.lineTo(playheadX + 4, cursorTop - 1);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Render slots in this row
        const rowSlots = compiledLesson.slots.filter(
          (s) => s.barIdx >= startBar && s.barIdx < endBar
        );

        for (const slot of rowSlots) {
          const barOffset = slot.barIdx - startBar;
          const beatW = barW / 4;
          const beatStartX = barsAreaLeft + barOffset * barW + slot.beatInBar * beatW;

          const isActiveBeat =
            isPlaying &&
            currentBeat >= slot.beatPos - 0.08 &&
            currentBeat < slot.beatPos + (slot.durationBeats || 1) - 0.08;

          if (slot.symbol === 'q') {
            const x = beatStartX + beatW * 0.45;
            const note = notesById.get(slot.noteIds[0]);
            const color = this._noteColor(note, isActiveBeat);
            this._drawQuarterNote(ctx, x, staffCenterY, lineGap, stemRatio, color, note?.status);
            if (showCounts) {
              this._drawCountLabel(ctx, x, countY, slot.countLabels[0], isActiveBeat, false, note?.status, rowCount, beatW);
            }
          } else if (slot.symbol === 'h') {
            const x = beatStartX + beatW * 0.45;
            const note = notesById.get(slot.noteIds[0]);
            const color = this._noteColor(note, isActiveBeat);
            this._drawHalfNote(ctx, x, staffCenterY, lineGap, stemRatio, color, note?.status);
            if (showCounts) {
              const label = beatW < 36 ? `${slot.beatInBar + 1}-${slot.beatInBar + 2}` : slot.countLabels[0];
              this._drawCountLabel(ctx, x + beatW * 0.25, countY, label, isActiveBeat, false, note?.status, rowCount, beatW * 1.6);
            }
          } else if (slot.symbol === 'r') {
            const x = beatStartX + beatW * 0.48;
            this._drawQuarterRest(ctx, x, staffCenterY, lineGap, isActiveBeat ? '#4f46e5' : '#334155');
            if (showCounts) {
              this._drawCountLabel(ctx, x, countY, slot.countLabels[0], isActiveBeat, true, null, rowCount, beatW);
            }
          } else if (slot.symbol === 'ee') {
            const x1 = beatStartX + beatW * 0.26;
            const x2 = beatStartX + beatW * 0.72;
            const note1 = notesById.get(slot.noteIds[0]);
            const note2 = notesById.get(slot.noteIds[1]);

            const active1 =
              isPlaying && currentBeat >= slot.beatPos - 0.08 && currentBeat < slot.beatPos + 0.42;
            const active2 =
              isPlaying && currentBeat >= slot.beatPos + 0.42 && currentBeat < slot.beatPos + 0.92;

            const c1 = this._noteColor(note1, active1);
            const c2 = this._noteColor(note2, active2);

            this._drawBeamedEighths(ctx, x1, x2, staffCenterY, lineGap, stemRatio, c1, c2, note1?.status, note2?.status);

            if (showCounts) {
              this._drawCountLabel(ctx, x1, countY, slot.countLabels[0], active1, false, note1?.status, rowCount, beatW * 0.48);
              this._drawCountLabel(ctx, x2, countY, slot.countLabels[1], active2, false, note2?.status, rowCount, beatW * 0.48);
            }
          }
        }

        ctx.restore();
      }
    }

    _noteColor(note, isActive) {
      if (!note) return '#1e293b';
      if (note.status === 'perfect') return '#d97706';
      if (note.status === 'good') return '#059669';
      if (note.status === 'miss') return '#dc2626';
      return isActive ? '#4f46e5' : '#0f172a';
    }

    _drawPercussionClef(ctx, x, centerY, lineGap) {
      ctx.save();
      ctx.fillStyle = '#1e293b';
      const barH = lineGap * 2.2;
      ctx.fillRect(x - 4.5, centerY - barH / 2, 3, barH);
      ctx.fillRect(x + 1.5, centerY - barH / 2, 3, barH);
      ctx.restore();
    }

    _drawNoteHead(ctx, x, y, lineGap, color, status) {
      ctx.save();
      if (status === 'perfect' || status === 'good') {
        ctx.shadowColor = status === 'perfect' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.4)';
        ctx.shadowBlur = 7;
      }
      ctx.translate(x, y);
      ctx.rotate(-0.28);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, lineGap * 0.64, lineGap * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawQuarterNote(ctx, x, centerY, lineGap, stemRatio, color, status) {
      this._drawNoteHead(ctx, x, centerY, lineGap, color, status);
      const stemH = lineGap * stemRatio;
      const stemX = x + lineGap * 0.52;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, lineGap * 0.24);
      ctx.beginPath();
      ctx.moveTo(stemX, centerY - 1);
      ctx.lineTo(stemX, centerY - stemH);
      ctx.stroke();
      ctx.restore();
    }

    _drawHalfNote(ctx, x, centerY, lineGap, stemRatio, color, status) {
      ctx.save();
      if (status === 'perfect' || status === 'good') {
        ctx.shadowColor = status === 'perfect' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(16, 185, 129, 0.4)';
        ctx.shadowBlur = 7;
      }
      ctx.translate(x, centerY);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.8, lineGap * 0.27);
      ctx.beginPath();
      ctx.ellipse(0, 0, lineGap * 0.64, lineGap * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const stemH = lineGap * stemRatio;
      const stemX = x + lineGap * 0.54;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, lineGap * 0.24);
      ctx.beginPath();
      ctx.moveTo(stemX, centerY - 1);
      ctx.lineTo(stemX, centerY - stemH);
      ctx.stroke();
      ctx.restore();
    }

    _drawBeamedEighths(ctx, x1, x2, centerY, lineGap, stemRatio, c1, c2, s1, s2) {
      this._drawNoteHead(ctx, x1, centerY, lineGap, c1, s1);
      this._drawNoteHead(ctx, x2, centerY, lineGap, c2, s2);

      const stemH = lineGap * stemRatio;
      const sx1 = x1 + lineGap * 0.52;
      const sx2 = x2 + lineGap * 0.52;
      const beamY = centerY - stemH;

      ctx.save();
      ctx.lineWidth = Math.max(1.6, lineGap * 0.24);
      ctx.strokeStyle = c1;
      ctx.beginPath();
      ctx.moveTo(sx1, centerY - 1);
      ctx.lineTo(sx1, beamY);
      ctx.stroke();

      ctx.strokeStyle = c2;
      ctx.beginPath();
      ctx.moveTo(sx2, centerY - 1);
      ctx.lineTo(sx2, beamY);
      ctx.stroke();

      ctx.fillStyle = s1 === 'miss' && s2 === 'miss' ? '#dc2626' : '#1e293b';
      if (s1 === 'perfect' && s2 === 'perfect') ctx.fillStyle = '#d97706';
      else if ((s1 === 'perfect' || s1 === 'good') && (s2 === 'perfect' || s2 === 'good')) {
        ctx.fillStyle = '#059669';
      }
      const beamThick = Math.max(3.4, lineGap * 0.5);
      ctx.fillRect(sx1 - 1, beamY, sx2 - sx1 + 2, beamThick);
      ctx.restore();
    }

    _drawQuarterRest(ctx, x, centerY, lineGap, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const s = lineGap * 0.42;
      ctx.lineWidth = Math.max(1.7, lineGap * 0.25);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.45, centerY - s * 2.3);
      ctx.lineTo(x + s * 0.58, centerY - s * 1.0);
      ctx.lineTo(x - s * 0.52, centerY + s * 0.1);
      ctx.lineTo(x + s * 0.52, centerY + s * 1.25);
      ctx.stroke();

      ctx.lineWidth = Math.max(1.5, lineGap * 0.22);
      ctx.beginPath();
      ctx.arc(x - s * 0.05, centerY + s * 1.75, s * 0.58, -Math.PI * 0.35, Math.PI * 1.15, true);
      ctx.stroke();
      ctx.restore();
    }

    _drawCountLabel(ctx, x, y, text, isActive, isRest, status, rowCount, maxSlotW) {
      ctx.save();
      let color = isRest ? '#94a3b8' : '#334155';
      if (status === 'perfect') color = '#d97706';
      else if (status === 'good') color = '#059669';
      else if (status === 'miss') color = '#dc2626';
      else if (isActive) color = '#4f46e5';

      let baseSize = rowCount >= 3 ? 10.5 : 12;
      let activeSize = rowCount >= 3 ? 12 : 13.5;
      if (maxSlotW && maxSlotW < 24) {
        baseSize = Math.min(baseSize, 9.5);
        activeSize = Math.min(activeSize, 10.5);
      }

      ctx.font = isActive
        ? `800 ${activeSize}px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif`
        : `700 ${baseSize}px "PingFang HK", "Noto Sans TC", system-ui, -apple-system, sans-serif`;

      if (isActive) {
        const textW = ctx.measureText(text).width;
        const boxW = Math.min(maxSlotW || 40, Math.max(18, textW + 10));
        const boxH = rowCount >= 3 ? 15 : 18;
        ctx.fillStyle = isRest ? 'rgba(148, 163, 184, 0.18)' : 'rgba(79, 70, 229, 0.14)';
        this._roundRect(ctx, x - boxW / 2, y - boxH / 2, boxW, boxH, 6);
        ctx.fill();
      }

      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }
  }

  root.TaikoNotationRenderer = NotationRenderer;
})(typeof globalThis !== 'undefined' ? globalThis : this);
