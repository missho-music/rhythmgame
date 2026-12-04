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
  const VIEW_MODE_KEY = 'taiko_rhythm_lab_view_mode_v1';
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
  const viewModeBtns = Array.from(document.querySelectorAll('.view-mode-btn'));

  const gameLessonBadge = document.getElementById('game-lesson-badge');
  const gameLessonTitle = document.getElementById('game-lesson-title');
  const gameLessonTip = document.getElementById('game-lesson-tip');

  const hudScore = document.getElementById('hud-score');
  const hudAccuracy = document.getElementById('hud-accuracy');
  const hudCombo = document.getElementById('hud-combo');

  const padLeft = document.getElementById('pad-left');
  const padRight = document.getElementById('pad-right');

  const resultsModal = document.getElementById('results-modal');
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
  let viewMode = loadViewMode(); // 'both' | 'track' | 'score'
  let isPlaying = false;
  let isFinished = false;
  let rafId = null;
  let lastFrameMs = 0;
  let currentBeat = -4;

  function loadViewMode() {
    try {
      const m = localStorage.getItem(VIEW_MODE_KEY);
      if (m === 'both' || m === 'track' || m === 'score') return m;
    } catch (_) {
      // Ignore
    }
    return 'both';
  }

  function applyViewMode(mode) {
    viewMode = mode;
    stageStack.classList.remove('mode-both', 'mode-track', 'mode-score');
    stageStack.classList.add(`mode-${mode}`);
    for (const btn of viewModeBtns) {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch (_) {
      // Ignore
    }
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

  function saveLessonResult(lessonId, summary) {
    const prev = progress[lessonId] || { stars: 0, bestAccuracy: 0, bestScore: 0 };
    progress[lessonId] = {
      stars: Math.max(prev.stars, summary.stars),
      bestAccuracy: Math.max(prev.bestAccuracy, summary.accuracy),
      bestScore: Math.max(prev.bestScore, summary.score),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function indexNotes(notes) {
    const map = new Map();
    for (const n of notes) map.set(n.id, n);
    return map;
  }

  function renderMenu() {
    lessonGrid.innerHTML = '';
    for (const lesson of LESSONS) {
      const saved = progress[lesson.id];
      const stars = saved ? saved.stars : 0;
      const starHtml = [1, 2, 3]
        .map((n) => (n <= stars ? '★' : '<span class="star-dim">★</span>'))
        .join('');

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'lesson-card';
      card.style.setProperty('--card-accent', lesson.color);
      card.innerHTML = `
        <div class="card-top">
          <span class="card-number">第 ${lesson.number} 關</span>
          <span class="card-stars" aria-label="獲得 ${stars} / 3 粒星">${starHtml}</span>
        </div>
        <h3>${lesson.title}</h3>
        <p>${lesson.subtitle}</p>
        <div class="card-footer">
          <span class="card-badge">${lesson.badge}</span>
          <span>${saved ? `最佳：${saved.bestAccuracy}%` : `${lesson.defaultBpm} BPM`}</span>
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

    resetExerciseState();

    menuView.classList.add('hidden');
    gameView.classList.remove('hidden');
    gameView.setAttribute('aria-hidden', 'false');
    resultsModal.classList.add('hidden');

    applyViewMode(viewMode);
  }

  function resetExerciseState() {
    compiledLesson = compileLesson(currentLesson);
    judge = new RhythmJudge(compiledLesson);
    notesById = indexNotes(judge.notes);
    currentBeat = -4;
    isPlaying = false;
    isFinished = false;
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

  function handleDrumTap(hand) {
    audio.unlock();
    audio.playTaikoHit();

    const padEl = hand === 'left' ? padLeft : padRight;
    padEl.classList.add('hit');
    window.setTimeout(() => padEl.classList.remove('hit'), 90);

    if (!isPlaying || !clock) {
      // Allow test-tapping drum freely before starting
      stageRenderer.triggerTapEffect(hand, null);
      drawFrame();
      return;
    }

    const tapBeat = clock.beatAt(audio.currentTime());
    const judgment = judge.registerTap(tapBeat, bpm);
    stageRenderer.triggerTapEffect(hand, judgment);
    updateHud();
  }

  function loop(nowMs) {
    if (!isPlaying || !clock) return;

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    currentBeat = clock.beatAt(audio.currentTime());
    const missed = judge.updateAutoMisses(currentBeat, bpm);
    if (missed.length > 0) {
      stageRenderer.triggerMissEffect();
      updateHud();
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
    updateHud();
    drawFrame();

    const summary = judge.getSummary();
    saveLessonResult(currentLesson.id, summary);
    audio.playSuccessFanfare();
    showResultsModal(summary);
  }

  function showResultsModal(summary) {
    resultsStars.textContent = [1, 2, 3]
      .map((i) => (i <= summary.stars ? '★' : '☆'))
      .join(' ');
    resultsSubtitle.textContent = `第 ${currentLesson.number} 關：${currentLesson.title}（${bpm} BPM）`;
    resultsRank.textContent = summary.rank;
    resAccuracy.textContent = `${summary.accuracy}%`;
    resScore.textContent = summary.score.toLocaleString();
    resCombo.textContent = String(summary.maxCombo);

    resPerfect.textContent = String(summary.perfectCount);
    resGood.textContent = String(summary.goodCount);
    resMiss.textContent = String(summary.missCount);
    resExtra.textContent = String(summary.extraTapCount);

    let coach = '完成練習啦！再挑戰一次，試下打破自己嘅最高分！';
    if (summary.accuracy >= 92 && summary.extraTapCount <= 1) {
      coach = '節奏感超強！你可以挑戰下一關，或者調快速度試下極限！';
    } else if (summary.extraTapCount >= 3) {
      coach = '小貼士：小心休止符同兩拍長音，心裏要繼續靜靜數拍，忍住手唔好偷敲！';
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
    resNextBtn.classList.toggle('hidden', !hasNext);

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
      viewMode,
    });
    if (viewMode !== 'track') {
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

  for (const btn of viewModeBtns) {
    btn.addEventListener('click', () => {
      applyViewMode(btn.dataset.mode);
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
      handleDrumTap('left');
    } else if (e.code === 'KeyJ') {
      e.preventDefault();
      handleDrumTap('right');
    } else if (e.code === 'Space' && !isPlaying) {
      e.preventDefault();
      startExercise();
    }
  });

  // Touch / Mouse input on iPad & Desktop
  padLeft.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleDrumTap('left');
  });
  padRight.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleDrumTap('right');
  });

  // Results modal actions
  resReplayBtn.addEventListener('click', () => {
    resultsModal.classList.add('hidden');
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
