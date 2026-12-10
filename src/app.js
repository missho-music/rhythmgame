(function () {
  // Fallback polyfill for older iPad Safari versions without ctx.roundRect
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const radius = Math.min(r || 0, Math.abs(w) / 2, Math.abs(h) / 2);
      this.beginPath();
      this.moveTo(x + radius, y);
      this.lineTo(x + w - radius, y);
      this.quadraticCurveTo(x + w, y, x + w, y + radius);
      this.lineTo(x + w, y + h - radius);
      this.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      this.lineTo(x + radius, y + h);
      this.quadraticCurveTo(x, y + h, x, y + h - radius);
      this.lineTo(x, y + radius);
      this.quadraticCurveTo(x, y, x + radius, y);
      this.closePath();
      return this;
    };
  }

  const STORAGE_KEY = 'taiko_rhythm_lab_progress_v1';
  const { LESSONS, compileLesson } = window.TaikoLessons;
  const { BeatClock, RhythmJudge } = window.TaikoRhythmEngine;

  const audio = new window.TaikoAudioEngine();

  // DOM References
  const menuView = document.getElementById('menu-view');
  const gameView = document.getElementById('game-view');
  const lessonGrid = document.getElementById('lesson-grid');

  const backBtn = document.getElementById('back-btn');
  const playBtn = document.getElementById('play-btn');
  const restartBtn = document.getElementById('restart-btn');
  const tempoSlider = document.getElementById('tempo-slider');
  const tempoValue = document.getElementById('tempo-value');
  const tempoPct = document.getElementById('tempo-pct');
  const tempoResetBtn = document.getElementById('tempo-reset-btn');

  const toggleMetronome = document.getElementById('toggle-metronome');
  const toggleSubtick = document.getElementById('toggle-subtick');
  const toggleCounts = document.getElementById('toggle-counts');
  const toggleBacking = document.getElementById('toggle-backing');
  const stageStack = document.getElementById('stage-stack');
  const roundStepAnim = document.getElementById('round-step-anim');
  const roundStepScore = document.getElementById('round-step-score');
  const roundHint = document.getElementById('round-hint');

  const gameLessonBadge = document.getElementById('game-lesson-badge');
  const gameLessonTitle = document.getElementById('game-lesson-title');
  const gameLessonTip = document.getElementById('game-lesson-tip');

  const hudScore = document.getElementById('hud-score');
  const hudAccuracy = document.getElementById('hud-accuracy');
  const hudCombo = document.getElementById('hud-combo');

  const padLeft = document.getElementById('pad-left');
  const padRight = document.getElementById('pad-right');

  const resultsModal = document.getElementById('results-modal');
  const resultsTitle = document.getElementById('results-title');
  const resultsStars = document.getElementById('results-stars');
  const resultsSubtitle = document.getElementById('results-subtitle');
  const resultsRank = document.getElementById('results-rank');
  const resAccuracy = document.getElementById('res-accuracy');
  const resScore = document.getElementById('res-score');
  const resCombo = document.getElementById('res-combo');
  const resPerfect = document.getElementById('res-perfect');
  const resGood = document.getElementById('res-good');
  const resMiss = document.getElementById('res-miss');
  const resExtra = document.getElementById('res-extra');
  const resultsCoach = document.getElementById('results-coach');
  const resReplayBtn = document.getElementById('res-replay-btn');
  const resScoreRoundBtn = document.getElementById('res-score-round-btn');
  const resAnimRoundBtn = document.getElementById('res-anim-round-btn');
  const resNextBtn = document.getElementById('res-next-btn');
  const resMenuBtn = document.getElementById('res-menu-btn');

  const stageRenderer = new window.TaikoStageRenderer(document.getElementById('stage-canvas'));
  const notationRenderer = new window.TaikoNotationRenderer(document.getElementById('notation-canvas'));

  // App State
  let progress = loadProgress();
  let currentLesson = LESSONS[0];
  let compiledLesson = compileLesson(currentLesson);
  let judge = new RhythmJudge(compiledLesson);
  let notesById = indexNotes(judge.notes);
  let clock = null;

  let bpm = currentLesson.defaultBpm;
  let showCounts = true;
  let round = 'animation'; // 'animation' follows the scrolling notes, then 'score' is staff only
  let isPlaying = false;
  let isFinished = false;
  let rafId = null;
  let lastFrameMs = 0;
  let currentBeat = -4;
  let heldHands = { left: false, right: false };

  function viewModeForRound() {
    return round === 'score' ? 'score' : 'track';
  }

  function applyRound() {
    const mode = viewModeForRound();
    stageStack.classList.remove('mode-both', 'mode-track', 'mode-score');
    stageStack.classList.add(`mode-${mode}`);
    roundStepAnim.classList.toggle('active', round === 'animation');
    roundStepAnim.classList.toggle('done', round === 'score');
    roundStepScore.classList.toggle('active', round === 'score');
    roundHint.textContent =
      round === 'animation'
        ? '動畫關：跟住滾動音符打，先記熟呢段節奏。'
        : '樂譜關：今次只看五線譜。長音按住條線，完咗就放手。';
    if (!gameView.classList.contains('hidden')) {
      resizeCanvases();
    }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function menuStats(saved) {
    const animStars = saved?.animStars || 0;
    if (saved && Number.isFinite(saved.scoreStars)) {
      return { animStars, scoreStars: saved.scoreStars, scoreAccuracy: saved.scoreAccuracy || 0, playedScore: true };
    }
    if (saved && (saved.stars || saved.bestAccuracy || saved.bestScore)) {
      return {
        animStars,
        scoreStars: saved.stars || 0,
        scoreAccuracy: saved.bestAccuracy || 0,
        playedScore: true,
      };
    }
    return { animStars, scoreStars: 0, scoreAccuracy: null, playedScore: false };
  }

  function saveRoundResult(lessonId, which, summary) {
    const prev = progress[lessonId] && typeof progress[lessonId] === 'object' ? { ...progress[lessonId] } : {};
    if (which === 'animation') {
      prev.animStars = Math.max(prev.animStars || 0, summary.stars);
      prev.animAccuracy = Math.max(prev.animAccuracy || 0, summary.accuracy);
      prev.animScore = Math.max(prev.animScore || 0, summary.score);
    } else {
      const prevStars = Number.isFinite(prev.scoreStars) ? prev.scoreStars : prev.stars || 0;
      const prevAccuracy = Number.isFinite(prev.scoreAccuracy) ? prev.scoreAccuracy : prev.bestAccuracy || 0;
      const prevScore = Number.isFinite(prev.scoreScore) ? prev.scoreScore : prev.bestScore || 0;
      prev.scoreStars = Math.max(prevStars, summary.stars);
      prev.scoreAccuracy = Math.max(prevAccuracy, summary.accuracy);
      prev.scoreScore = Math.max(prevScore, summary.score);
      prev.stars = prev.scoreStars;
      prev.bestAccuracy = prev.scoreAccuracy;
      prev.bestScore = prev.scoreScore;
    }
    progress[lessonId] = prev;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function starSvg(on, dim) {
    const fill = on ? '#f59e0b' : dim || 'rgba(255,255,255,0.22)';
    return `<svg class="star-svg" viewBox="0 0 20 20" aria-hidden="true"><path fill="${fill}" d="M10 1.6l2.2 4.8 5.2.5-3.9 3.5 1.2 5.1L10 13.2 5.3 15.5l1.2-5.1L2.6 6.9l5.2-.5z"/></svg>`;
  }

  function starHtml(stars, dim) {
    return [1, 2, 3].map((n) => starSvg(n <= stars, dim)).join('');
  }

  function drumMedallion(number) {
    return `<span class="card-medallion" aria-hidden="true">
      <svg viewBox="0 0 72 64">
        <ellipse cx="36" cy="50" rx="26" ry="8" fill="#7f1d1d"/>
        <path d="M12 28h48v16c0 6-10 10-24 10S12 50 12 44z" fill="#dc2626"/>
        <path d="M18 32l4 16M54 32l-4 16" stroke="#fbbf24" stroke-width="2"/>
        <ellipse cx="36" cy="26" rx="26" ry="12" fill="var(--card-accent, #fecaca)"/>
        <ellipse cx="36" cy="26" rx="15" ry="6" fill="#fff7ed"/>
        <circle cx="16" cy="36" r="2" fill="#fde68a"/>
        <circle cx="56" cy="36" r="2" fill="#fde68a"/>
      </svg>
      <span class="medallion-num">${number}</span>
    </span>`;
  }

  function indexNotes(notes) {
    const map = new Map();
    for (const n of notes) map.set(n.id, n);
    return map;
  }

  const GROOVE_LABELS = (window.TaikoGrooves && window.TaikoGrooves.labels) || {};

  function musicLabel(lesson) {
    return GROOVE_LABELS[lesson.groove] || '伴奏';
  }

  const CHAPTERS = [
    { id: 1, kicker: '第一章', title: '基礎節奏', blurb: '由穩定拍開始：四分、八分、休止同二分音符。' },
    { id: 2, kicker: '第二章', title: '中三進階', blurb: '附點音符、十六分音符同切分音，比基礎關快同密。' },
  ];

  function renderMenu() {
    lessonGrid.innerHTML = '';
    let lastChapter = 0;
    for (const lesson of LESSONS) {
      const chapter = lesson.chapter || 1;
      if (chapter !== lastChapter) {
        const meta = CHAPTERS.find((item) => item.id === chapter) || CHAPTERS[0];
        const banner = document.createElement('div');
        banner.className = `chapter-banner chapter-${chapter}`;
        banner.innerHTML = `
          <div class="noren" aria-hidden="true">
            <span class="noren-rod"></span>
            <span class="noren-cloth"></span>
            <span class="noren-cloth short"></span>
            <span class="noren-cloth"></span>
          </div>
          <div class="chapter-copy">
            <p class="chapter-kicker">${meta.kicker}</p>
            <h2>${meta.title}</h2>
            <p>${meta.blurb}</p>
          </div>`;
        lessonGrid.appendChild(banner);
        lastChapter = chapter;
      }

      const saved = progress[lesson.id];
      const stats = menuStats(saved);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = chapter === 2 ? 'lesson-card lesson-card-advanced' : 'lesson-card';
      card.style.setProperty('--card-accent', lesson.color);
      card.innerHTML = `
        ${drumMedallion(lesson.number)}
        <div class="card-body">
          <div class="card-top">
            <span class="card-stars" aria-label="樂譜關獲得 ${stats.scoreStars} / 3 粒星">${starHtml(stats.scoreStars)}</span>
            ${chapter === 2 ? '<span class="advanced-seal" aria-hidden="true">進</span>' : ''}
          </div>
          <h3>${lesson.title}</h3>
          <p>${lesson.subtitle}</p>
          <div class="card-footer">
            <span class="card-badge">${lesson.badge}</span>
            <span class="music-tag"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 13a2 2 0 1 1-2-2V3l8-1v8a2 2 0 1 1-2-2V5L6 6z" fill="currentColor"/></svg>${musicLabel(lesson)}</span>
            <span class="mini-stars" aria-label="動畫關 ${stats.animStars} / 3 粒星">${starHtml(stats.animStars)}</span>
            <span class="bpm-pill">${stats.playedScore ? `樂譜 ${stats.scoreAccuracy}%` : `${lesson.defaultBpm}`}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openLesson(lesson));
      lessonGrid.appendChild(card);
    }
  }

  function openLesson(lesson) {
    audio.unlock();
    stopPlayback();

    currentLesson = lesson;
    bpm = lesson.defaultBpm;
    tempoSlider.min = String(lesson.minBpm);
    tempoSlider.max = String(lesson.maxBpm);
    tempoSlider.value = String(bpm);
    updateTempoDisplay();

    gameLessonBadge.textContent = `第 ${lesson.number} 關`;
    gameLessonBadge.style.background = lesson.color;
    gameLessonTitle.textContent = lesson.title;
    gameLessonTip.textContent = lesson.tip;
    const musicName = document.getElementById('game-music-name');
    if (musicName) musicName.textContent = musicLabel(lesson);

    resetExerciseState();

    menuView.classList.add('hidden');
    gameView.classList.remove('hidden');
    gameView.setAttribute('aria-hidden', 'false');
    resultsModal.classList.add('hidden');

    round = 'animation';
    applyRound();
  }

  function resetExerciseState() {
    compiledLesson = compileLesson(currentLesson);
    judge = new RhythmJudge(compiledLesson);
    notesById = indexNotes(judge.notes);
    currentBeat = -4;
    isPlaying = false;
    isFinished = false;
    heldHands = { left: false, right: false };
    syncHoldVisual();
    playBtn.textContent = '▶ 開始';
    stageRenderer.resetEffects();
    updateHud();
  }

  function startExercise() {
    audio.unlock();
    stopPlayback();
    resetExerciseState();

    const startAudioTime = audio.currentTime() + 0.08;
    clock = new BeatClock(bpm, startAudioTime, -4);
    isPlaying = true;
    playBtn.textContent = '❚❚ 演奏中...';

    audio.startScheduler(clock, compiledLesson.totalBeats, currentLesson.id);
    lastFrameMs = performance.now();
    loop(lastFrameMs);
  }

  function stopPlayback() {
    isPlaying = false;
    audio.stopScheduler();
    clock = null;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function updateTempoDisplay() {
    const pct = Math.round((bpm / currentLesson.defaultBpm) * 100);
    tempoValue.textContent = `${bpm} BPM`;
    tempoPct.textContent = `(${pct}%)`;
  }

  function updateHud() {
    hudScore.textContent = judge.score.toLocaleString();
    hudCombo.textContent = String(judge.combo);

    const attempted = judge.perfectCount + judge.goodCount + judge.missCount;
    if (attempted === 0 && judge.extraTapCount === 0) {
      hudAccuracy.textContent = '100%';
    } else {
      const weighted = judge.perfectCount + judge.goodCount * 0.7;
      const denom = Math.max(1, attempted + judge.extraTapCount * 0.5);
      hudAccuracy.textContent = `${Math.max(0, Math.min(100, Math.round((weighted / denom) * 100)))}%`;
    }
  }

  function syncHoldVisual() {
    const holding = Boolean(isPlaying && judge && judge.isHolding());
    padLeft.classList.toggle('holding', holding && heldHands.left);
    padRight.classList.toggle('holding', holding && heldHands.right);
  }

  function flashPad(hand) {
    const padEl = hand === 'left' ? padLeft : padRight;
    padEl.classList.add('hit');
    window.setTimeout(() => padEl.classList.remove('hit'), 90);
  }

  function handleDrumDown(hand) {
    if (heldHands[hand]) return;
    heldHands[hand] = true;
    audio.unlock();
    audio.playTaikoHit();
    flashPad(hand);

    if (!isPlaying || !clock) {
      stageRenderer.triggerTapEffect(hand, null);
      drawFrame();
      syncHoldVisual();
      return;
    }

    const tapBeat = clock.beatAt(audio.currentTime());
    const judgment = judge.registerTap(tapBeat, bpm);
    if (judgment.alsoSustained) {
      stageRenderer.triggerTapEffect(hand, judgment.alsoSustained);
    }
    if (!judgment.joined) {
      stageRenderer.triggerTapEffect(hand, judgment);
    }
    updateHud();
    syncHoldVisual();
  }

  function handleDrumUp(hand) {
    if (!heldHands[hand]) return;
    heldHands[hand] = false;
    syncHoldVisual();
    if (!isPlaying || !clock) return;
    if (heldHands.left || heldHands.right) return;

    const releaseBeat = clock.beatAt(audio.currentTime());
    const result = judge.registerRelease(releaseBeat, bpm);
    if (!result) return;
    stageRenderer.triggerTapEffect(hand, result);
    updateHud();
    syncHoldVisual();
  }

  function loop(nowMs) {
    if (!isPlaying || !clock) return;

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    currentBeat = clock.beatAt(audio.currentTime());
    const missed = judge.updateAutoMisses(currentBeat, bpm);
    const sustained = judge.resolveSustains(currentBeat, bpm);
    if (missed.length > 0) {
      stageRenderer.triggerMissEffect();
      updateHud();
    }
    if (sustained) {
      stageRenderer.triggerTapEffect(null, sustained);
      updateHud();
      syncHoldVisual();
    }

    stageRenderer.update(dt);
    drawFrame();

    // Always finish the exercise cleanly after final beat rings out
    if (currentBeat >= compiledLesson.totalBeats + 0.8 && !isFinished) {
      finishExercise();
      return;
    }

    rafId = requestAnimationFrame(loop);
  }

  function finishExercise() {
    isFinished = true;
    stopPlayback();

    // Flush any remaining pending notes just in case
    judge.updateAutoMisses(compiledLesson.totalBeats + 4, bpm);
    judge.resolveSustains(compiledLesson.totalBeats + 4, bpm);
    updateHud();
    drawFrame();

    const summary = judge.getSummary();
    const phase = round === 'animation' ? 'bridge' : 'final';
    saveRoundResult(currentLesson.id, phase === 'bridge' ? 'animation' : 'score', summary);
    audio.playSuccessFanfare();
    showResultsModal(summary, phase);
  }

  function showResultsModal(summary, phase) {
    const isBridge = phase === 'bridge';
    resultsTitle.textContent = isBridge ? '動畫關完成！' : '樂譜關完成！';
    resultsStars.innerHTML = starHtml(summary.stars, '#e2e8f0');
    resultsSubtitle.textContent = `第 ${currentLesson.number} 關：${currentLesson.title}（${bpm} BPM）`;
    resultsRank.textContent = summary.rank;
    resAccuracy.textContent = `${summary.accuracy}%`;
    resScore.textContent = summary.score.toLocaleString();
    resCombo.textContent = String(summary.maxCombo);

    resPerfect.textContent = String(summary.perfectCount);
    resGood.textContent = String(summary.goodCount);
    resMiss.textContent = String(summary.missCount);
    resExtra.textContent = String(summary.extraTapCount);

    let coach = isBridge
      ? '動畫關完成！下一步係樂譜關：同一段節奏，今次只看五線譜。關卡星星以樂譜關計。'
      : '樂譜關完成！你而家可以只靠五線譜打節奏。再挑戰一次，試下打破自己嘅最高分！';
    if (summary.holdMissCount > 0) {
      coach = '小貼士：長音按住條粉紅線。線完就放手，唔好按到下一粒音！';
    } else if (!isBridge && summary.accuracy >= 92 && summary.extraTapCount <= 1) {
      coach = '視譜成功！你可以挑戰下一關，或者調快速度試下極限！';
    } else if (summary.extraTapCount >= 3) {
      coach = '小貼士：小心休止符。長音要按住，唔好中途再敲多一下！';
    } else if (summary.earlyCount > summary.lateCount + 2) {
      coach = '小貼士：你有少少搶拍（偏快），試下聽清楚節拍器聲先落手！';
    } else if (summary.lateCount > summary.earlyCount + 2) {
      coach = '小貼士：你有少少慢半拍，視線可以預先望定前面一拍嘅樂譜！';
    } else if (summary.missCount > 4) {
      coach = '小貼士：可以試下將速度滑桿調慢 10 BPM，並開啟「數拍數字」慢慢熟習！';
    }
    resultsCoach.textContent = coach;

    const currentIdx = LESSONS.findIndex((l) => l.id === currentLesson.id);
    const hasNext = currentIdx >= 0 && currentIdx < LESSONS.length - 1;
    resScoreRoundBtn.classList.toggle('hidden', !isBridge);
    resAnimRoundBtn.classList.toggle('hidden', isBridge);
    resReplayBtn.textContent = isBridge ? '↺ 再玩動畫關' : '↺ 再玩樂譜關';
    resNextBtn.classList.toggle('hidden', isBridge || !hasNext);

    resultsModal.classList.remove('hidden');
  }

  function drawFrame() {
    stageRenderer.render({
      compiledLesson,
      notes: judge.notes,
      currentBeat,
      combo: judge.combo,
      showCounts,
      isPlaying,
      viewMode: viewModeForRound(),
    });
    if (viewModeForRound() !== 'track') {
      notationRenderer.render({
        compiledLesson,
        notesById,
        currentBeat,
        showCounts,
        isPlaying,
      });
    }
  }

  function resizeCanvases() {
    stageRenderer.resize();
    notationRenderer.resize();
    drawFrame();
  }

  // ==================== EVENT LISTENERS ====================
  window.addEventListener('resize', () => {
    if (!gameView.classList.contains('hidden')) {
      resizeCanvases();
    }
  });

  backBtn.addEventListener('click', () => {
    stopPlayback();
    resultsModal.classList.add('hidden');
    gameView.classList.add('hidden');
    gameView.setAttribute('aria-hidden', 'true');
    menuView.classList.remove('hidden');
    renderMenu();
  });

  playBtn.addEventListener('click', () => {
    startExercise();
  });

  restartBtn.addEventListener('click', () => {
    startExercise();
  });

  tempoSlider.addEventListener('input', (e) => {
    bpm = Number(e.target.value);
    updateTempoDisplay();
    if (isPlaying && clock) {
      const beatNow = clock.setBpm(bpm, audio.currentTime());
      audio.syncToCurrentBeat(beatNow);
    }
  });

  tempoResetBtn.addEventListener('click', () => {
    bpm = currentLesson.defaultBpm;
    tempoSlider.value = String(bpm);
    updateTempoDisplay();
    if (isPlaying && clock) {
      const beatNow = clock.setBpm(bpm, audio.currentTime());
      audio.syncToCurrentBeat(beatNow);
    }
  });

  function setupToggle(btn, label, initial, onChange) {
    let active = initial;
    const sync = () => {
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.textContent = `${label}：${active ? '開' : '關'}`;
    };
    sync();
    btn.addEventListener('click', () => {
      active = !active;
      sync();
      onChange(active);
    });
  }

  setupToggle(toggleMetronome, '節拍器', true, (v) => {
    audio.metronomeEnabled = v;
  });
  setupToggle(toggleSubtick, '& 細拍提示', false, (v) => {
    audio.subdivisionTickEnabled = v;
  });
  setupToggle(toggleCounts, '數拍數字', true, (v) => {
    showCounts = v;
    drawFrame();
  });
  setupToggle(toggleBacking, '背景音樂', true, (v) => {
    audio.backingEnabled = v;
  });

  // Keyboard input (F = left, J = right, Space = start when idle)
  window.addEventListener('keydown', (e) => {
    if (gameView.classList.contains('hidden')) return;
    if (!resultsModal.classList.contains('hidden')) return;
    if (e.repeat) return;

    if (e.code === 'KeyF') {
      e.preventDefault();
      handleDrumDown('left');
    } else if (e.code === 'KeyJ') {
      e.preventDefault();
      handleDrumDown('right');
    } else if (e.code === 'Space' && !isPlaying) {
      e.preventDefault();
      startExercise();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyF') handleDrumUp('left');
    else if (e.code === 'KeyJ') handleDrumUp('right');
  });

  // Touch / Mouse input on iPad & Desktop
  function bindPad(el, hand) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {
        // Ignore if the pointer cannot be captured
      }
      handleDrumDown(hand);
    });
    const release = () => handleDrumUp(hand);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
  }
  bindPad(padLeft, 'left');
  bindPad(padRight, 'right');

  // Results modal actions
  resReplayBtn.addEventListener('click', () => {
    resultsModal.classList.add('hidden');
    startExercise();
  });

  resScoreRoundBtn.addEventListener('click', () => {
    resultsModal.classList.add('hidden');
    round = 'score';
    applyRound();
    startExercise();
  });

  resAnimRoundBtn.addEventListener('click', () => {
    resultsModal.classList.add('hidden');
    round = 'animation';
    applyRound();
    startExercise();
  });

  resNextBtn.addEventListener('click', () => {
    const idx = LESSONS.findIndex((l) => l.id === currentLesson.id);
    if (idx >= 0 && idx + 1 < LESSONS.length) {
      openLesson(LESSONS[idx + 1]);
    }
  });

  resMenuBtn.addEventListener('click', () => {
    resultsModal.classList.add('hidden');
    gameView.classList.add('hidden');
    gameView.setAttribute('aria-hidden', 'true');
    menuView.classList.remove('hidden');
    renderMenu();
  });

  // Initialize Menu
  renderMenu();
})();
