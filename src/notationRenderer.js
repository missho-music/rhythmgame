(function (root) {
  function holdLengthBeats(durationBeats) {
    const fromEngine = root.TaikoRhythmEngine && root.TaikoRhythmEngine.holdLengthBeats;
    if (fromEngine) return fromEngine(durationBeats);
    const beats = Number(durationBeats) || 2;
    return Math.min(beats - 0.7, Math.max(0.9, beats * 0.55));
  }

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

        // Render slots in this row. Noteheads sit on the sounding beat so the
        // playhead (drawn after the notes) crosses each one as the click plays.
        const rowStartBeat = startBar * 4;
        const rowEndBeat = endBar * 4;
        const beatW = barW / 4;
        const rowSlots = compiledLesson.slots.filter(
          (s) => s.barIdx >= startBar && s.barIdx < endBar
        );

        for (const slot of rowSlots) {
          const onAttack = (beat, until) =>
            isPlaying && currentBeat >= beat - 0.035 && currentBeat < until;

          if (slot.symbol === 'q') {
            const x = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos);
            const note = notesById.get(slot.noteIds[0]);
            const isActiveBeat = onAttack(slot.beatPos, slot.beatPos + 0.28);
            const color = this._noteColor(note, isActiveBeat);
            this._drawQuarterNote(ctx, x, staffCenterY, lineGap, stemRatio, color, note?.status);
            if (showCounts) {
              this._drawCountLabel(ctx, x, countY, slot.countLabels[0], isActiveBeat, false, note?.status, rowCount, beatW);
            }
          } else if (slot.symbol === 'h') {
            const x = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos);
            const holdBeats = holdLengthBeats(slot.durationBeats);
            const xEnd = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos + holdBeats);
            const note = notesById.get(slot.noteIds[0]);
            const isActiveBeat =
              isPlaying &&
              currentBeat >= slot.beatPos - 0.035 &&
              currentBeat < slot.beatPos + holdBeats;
            const color = this._noteColor(note, isActiveBeat);
            const heardBeat = Math.min(
              slot.beatPos + holdBeats,
              Math.max(slot.beatPos, currentBeat)
            );
            const xHeard = this._beatX(barsAreaLeft, barW, rowStartBeat, heardBeat);
            this._drawHalfSustain(ctx, x, xEnd, xHeard, staffCenterY, lineGap, note, isPlaying && currentBeat > slot.beatPos);
            this._drawHalfNote(ctx, x, staffCenterY, lineGap, stemRatio, color, note?.status);
            if (showCounts) {
              const label = beatW < 32 ? `${slot.beatInBar + 1}-${slot.beatInBar + 2}` : slot.countLabels[0];
              const labelX = (x + xEnd) / 2;
              this._drawCountLabel(ctx, labelX, countY, label, isActiveBeat, false, note?.status, rowCount, beatW * 1.7);
            }
          } else if (slot.symbol === 'r') {
            const x = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos);
            const isActiveBeat = onAttack(slot.beatPos, slot.beatPos + 0.55);
            this._drawQuarterRest(ctx, x, staffCenterY, lineGap, isActiveBeat ? '#4f46e5' : '#334155');
            if (showCounts) {
              this._drawCountLabel(ctx, x, countY, slot.countLabels[0], isActiveBeat, true, null, rowCount, beatW);
            }
          } else if (slot.symbol === 'ee') {
            const x1 = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos);
            const x2 = this._beatX(barsAreaLeft, barW, rowStartBeat, slot.beatPos + 0.5);
            const note1 = notesById.get(slot.noteIds[0]);
            const note2 = notesById.get(slot.noteIds[1]);

            const active1 = onAttack(slot.beatPos, slot.beatPos + 0.46);
            const active2 = onAttack(slot.beatPos + 0.5, slot.beatPos + 0.96);

            const c1 = this._noteColor(note1, active1);
            const c2 = this._noteColor(note2, active2);

            this._drawBeamedEighths(ctx, x1, x2, staffCenterY, lineGap, stemRatio, c1, c2, note1?.status, note2?.status);

            if (showCounts) {
              this._drawCountLabel(ctx, x1, countY, slot.countLabels[0], active1, false, note1?.status, rowCount, beatW * 0.5);
              this._drawCountLabel(ctx, x2, countY, slot.countLabels[1], active2, false, note2?.status, rowCount, beatW * 0.5);
            }
          } else {
            this._drawAdvancedSlot(ctx, slot, {
              notesById,
              rowStartBeat,
              barsAreaLeft,
              barW,
              beatW,
              staffCenterY,
              lineGap,
              stemRatio,
              countY,
              showCounts,
              rowCount,
              onAttack,
            });
          }
        }

        // Playhead is drawn last so it is visible crossing the notehead
        // at the same moment the metronome and backing hit that beat.
        let showPlayhead = false;
        let playheadX = 0;
        if (isPlaying && r === 0 && currentBeat < 0 && currentBeat >= -1) {
          showPlayhead = true;
          const xArrive = this._beatX(barsAreaLeft, barW, rowStartBeat, rowStartBeat);
          const t = currentBeat + 1;
          playheadX = staffLeft + (xArrive - staffLeft) * t;
        } else if (isPlaying && currentBeat >= rowStartBeat && currentBeat < rowEndBeat) {
          showPlayhead = true;
          const clampedBeat = Math.min(rowEndBeat - 0.001, currentBeat);
          playheadX = this._beatX(barsAreaLeft, barW, rowStartBeat, clampedBeat);
        }

        if (showPlayhead) {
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

        ctx.restore();
      }
    }

    /**
     * X position of a musical beat. The same mapping drives noteheads,
     * sustain bars, and the playhead, so the cursor meets the note when it sounds.
     */
    _beatX(barsAreaLeft, barW, rowStartBeat, beat) {
      const beatW = barW / 4;
      const inset = Math.min(7, beatW * 0.16);
      return barsAreaLeft + ((beat - rowStartBeat) / 4) * barW + inset;
    }

    _noteColor(note, isActive) {
      if (!note) return '#1e293b';
      if (note.status === 'holding') return '#db2777';
      if (note.status === 'perfect') return '#d97706';
      if (note.status === 'good') return '#059669';
      if (note.status === 'miss') return '#dc2626';
      return isActive ? '#4f46e5' : '#0f172a';
    }

    _drawHalfSustain(ctx, xStart, xEnd, xHeard, centerY, lineGap, note, showProgress) {
      const y = centerY + lineGap * 0.78;
      const x0 = xStart + lineGap * 0.7;
      const x1 = Math.max(x0 + 4, xEnd - 1);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      ctx.lineWidth = Math.max(3.2, lineGap * 0.42);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();

      if (showProgress) {
        const xNow = Math.max(x0, Math.min(x1, xHeard));
        let color = '#4f46e5';
        if (note?.status === 'holding') color = '#db2777';
        else if (note?.status === 'perfect') color = '#d97706';
        else if (note?.status === 'good') color = '#059669';
        else if (note?.status === 'miss') color = '#dc2626';
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(xNow, y);
        ctx.stroke();
      }
      ctx.restore();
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

    _drawAdvancedSlot(ctx, slot, o) {
      const xAt = (beat) => this._beatX(o.barsAreaLeft, o.barW, o.rowStartBeat, beat);
      const notes = slot.noteIds.map((id) => o.notesById.get(id)).filter(Boolean);
      const narrow = o.beatW * 0.22;

      if (slot.symbol === 'er') {
        const x = xAt(slot.beatPos);
        const active = o.onAttack(slot.beatPos, slot.beatPos + 0.4);
        this._drawEighthRest(ctx, x, o.staffCenterY, o.lineGap, active ? '#4f46e5' : '#334155');
        if (o.showCounts) {
          this._drawCountLabel(ctx, x, o.countY, '休', active, true, null, o.rowCount, o.beatW * 0.45);
        }
        return;
      }

      if (slot.symbol === 'dq' || slot.symbol === 'e') {
        const note = notes[0];
        if (!note) return;
        const x = xAt(note.beatPos);
        const active = o.onAttack(note.beatPos, note.beatPos + Math.min(0.4, note.durationBeats));
        const color = this._noteColor(note, active);
        if (slot.symbol === 'dq') {
          this._drawQuarterNote(ctx, x, o.staffCenterY, o.lineGap, o.stemRatio, color, note.status);
          this._drawAugmentationDot(ctx, x + o.lineGap * 1.25, o.staffCenterY, o.lineGap, color);
        } else {
          this._drawFlaggedEighth(ctx, x, o.staffCenterY, o.lineGap, o.stemRatio, color, note.status);
        }
        if (o.showCounts) {
          this._drawCountLabel(
            ctx, x, o.countY, note.countLabel, active, false, note.status, o.rowCount,
            slot.symbol === 'e' ? o.beatW * 0.45 : o.beatW
          );
        }
        return;
      }

      if (slot.symbol === 'syn') {
        notes.forEach((note) => {
          const x = xAt(note.beatPos);
          const active = o.onAttack(note.beatPos, note.beatPos + Math.min(0.45, note.durationBeats));
          const color = this._noteColor(note, active);
          if (note.kind === 'sync-quarter') {
            this._drawQuarterNote(ctx, x, o.staffCenterY, o.lineGap, o.stemRatio, color, note.status);
          } else {
            this._drawFlaggedEighth(ctx, x, o.staffCenterY, o.lineGap, o.stemRatio, color, note.status);
          }
          if (o.showCounts) {
            this._drawCountLabel(ctx, x, o.countY, note.countLabel, active, false, note.status, o.rowCount, o.beatW * 0.45);
          }
        });
        return;
      }

      const heads = notes.map((note) => ({
        x: xAt(note.beatPos),
        color: this._noteColor(note, o.onAttack(note.beatPos, note.beatPos + Math.min(0.22, note.durationBeats + 0.02))),
        status: note.status,
        dotted: note.kind === 'dotted-eighth',
        active: o.onAttack(note.beatPos, note.beatPos + Math.min(0.22, note.durationBeats + 0.02)),
        label: note.countLabel,
      }));
      const secondary = [];
      if (slot.symbol === 'ssss') {
        for (let i = 0; i < heads.length - 1; i++) secondary.push(i);
      } else if (slot.symbol === 'ess') {
        secondary.push(1);
      } else if (slot.symbol === 'sse') {
        secondary.push(0);
      } else if (slot.symbol === 'des') {
        secondary.push(-1);
      }
      this._drawBeamedGroup(ctx, heads, o.staffCenterY, o.lineGap, o.stemRatio, secondary);
      if (o.showCounts) {
        heads.forEach((head) => {
          this._drawCountLabel(ctx, head.x, o.countY, head.label, head.active, false, head.status, o.rowCount, narrow);
        });
      }
    }

    _drawAugmentationDot(ctx, x, centerY, lineGap, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, centerY - lineGap * 0.12, Math.max(1.6, lineGap * 0.16), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawFlaggedEighth(ctx, x, centerY, lineGap, stemRatio, color, status) {
      this._drawQuarterNote(ctx, x, centerY, lineGap, stemRatio, color, status);
      const y0 = centerY - lineGap * stemRatio;
      const sx = x + lineGap * 0.52;
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(sx, y0 + 1);
      ctx.quadraticCurveTo(sx + lineGap * 0.95, y0 + lineGap * 0.55, sx + lineGap * 0.12, y0 + lineGap * 1.15);
      ctx.quadraticCurveTo(sx + lineGap * 0.55, y0 + lineGap * 0.7, sx, y0 + lineGap * 0.42);
      ctx.fill();
      ctx.restore();
    }

    _drawEighthRest(ctx, x, centerY, lineGap, color) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = Math.max(1.5, lineGap * 0.2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + lineGap * 0.12, centerY - lineGap * 1.05);
      ctx.quadraticCurveTo(x - lineGap * 0.7, centerY - lineGap * 0.15, x + lineGap * 0.02, centerY + lineGap * 0.15);
      ctx.quadraticCurveTo(x + lineGap * 0.5, centerY + lineGap * 0.5, x - lineGap * 0.12, centerY + lineGap * 1.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + lineGap * 0.28, centerY - lineGap * 0.12, lineGap * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawBeamedGroup(ctx, heads, centerY, lineGap, stemRatio, secondaryIndexes) {
      if (!heads.length) return;
      const beamY = centerY - lineGap * stemRatio;
      const thick = Math.max(2.4, lineGap * 0.36);
      const gap = Math.max(1.4, lineGap * 0.18);
      const stemX = (head) => head.x + lineGap * 0.52;

      heads.forEach((head) => {
        this._drawNoteHead(ctx, head.x, centerY, lineGap, head.color, head.status);
        if (head.dotted) {
          this._drawAugmentationDot(ctx, head.x + lineGap * 1.15, centerY, lineGap, head.color);
        }
      });

      ctx.save();
      ctx.lineWidth = Math.max(1.4, lineGap * 0.2);
      heads.forEach((head) => {
        ctx.strokeStyle = head.color;
        ctx.beginPath();
        ctx.moveTo(stemX(head), centerY - 1);
        ctx.lineTo(stemX(head), beamY);
        ctx.stroke();
      });

      ctx.fillStyle = '#1e293b';
      if (heads.length >= 2) {
        ctx.fillRect(stemX(heads[0]) - 0.5, beamY, stemX(heads[heads.length - 1]) - stemX(heads[0]) + 1, thick);
      }
      if (secondaryIndexes.includes(-1)) {
        const x = stemX(heads[heads.length - 1]);
        ctx.fillRect(x - lineGap * 1.05, beamY + thick + gap, lineGap * 1.05, thick * 0.85);
      }
      secondaryIndexes.forEach((index) => {
        if (index < 0 || index >= heads.length - 1) return;
        ctx.fillRect(
          stemX(heads[index]) - 0.5,
          beamY + thick + gap,
          stemX(heads[index + 1]) - stemX(heads[index]) + 1,
          thick * 0.85
        );
      });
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
