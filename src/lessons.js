(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TaikoLessons = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /**
   * Each bar in 4/4 time has symbols whose beat durations sum to 4:
   * - 'q'    : quarter note (1 beat, 1 hit)
   * - 'r'    : quarter rest (1 beat, 0 hits)
   * - 'ee'   : pair of beamed eighth notes (1 beat, 2 hits: beat + '&')
   * - 'h'    : half note (2 beats). The hit must be held or it does not score.
   * - 'e'    : single eighth note (0.5 beat)
   * - 'er'   : eighth rest (0.5 beat)
   * - 'dq'   : dotted quarter note (1.5 beats, one hit)
   * - 'ssss' : four sixteenths (1 beat, 4 hits)
   * - 'ess'  : eighth + two sixteenths (1 beat)
   * - 'sse'  : two sixteenths + eighth (1 beat)
   * - 'des'  : dotted eighth + sixteenth (1 beat)
   * - 'syn'  : syncopation eighth–quarter–eighth (2 beats, 3 hits)
   */
  const LESSONS = [
    {
      id: 'lesson-1',
      number: 1,
      title: '穩定節拍',
      subtitle: '4/4 拍基礎四分音符',
      badge: '四分音符',
      tip: '雙手輪流按 F（左）和 J（右），穩定數拍：1 - 2 - 3 - 4！',
      defaultBpm: 76,
      minBpm: 50,
      maxBpm: 120,
      color: '#ff5a5f',
      groove: 'march',
      bars: [
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
        ['q', 'q', 'q', 'q'],
      ],
    },
    {
      id: 'lesson-2',
      number: 2,
      title: '小心休止符！',
      subtitle: '四分音符與第 3、4 拍休止符',
      badge: '四分休止符',
      tip: '遇到休止符要忍住不敲，心裏繼續數出拍子！',
      defaultBpm: 80,
      minBpm: 50,
      maxBpm: 125,
      color: '#fb8500',
      groove: 'bounce',
      bars: [
        ['q', 'q', 'q', 'r'],
        ['q', 'q', 'r', 'q'],
        ['q', 'q', 'q', 'r'],
        ['q', 'r', 'q', 'r'],
        ['q', 'q', 'r', 'q'],
        ['q', 'r', 'q', 'q'],
        ['q', 'q', 'q', 'r'],
        ['q', 'q', 'q', 'q'],
      ],
    },
    {
      id: 'lesson-3',
      number: 3,
      title: '休止符偵探',
      subtitle: '第 1 拍休止與連續兩拍靜音',
      badge: '默數節拍',
      tip: '留意第 1 拍空拍和連續兩個休止符，千萬別搶拍！',
      defaultBpm: 82,
      minBpm: 50,
      maxBpm: 125,
      color: '#f59e0b',
      groove: 'mystery',
      bars: [
        ['r', 'q', 'q', 'q'],
        ['q', 'r', 'q', 'r'],
        ['q', 'q', 'r', 'r'],
        ['r', 'q', 'q', 'r'],
        ['r', 'q', 'r', 'q'],
        ['q', 'r', 'r', 'q'],
        ['r', 'r', 'q', 'q'],
        ['q', 'q', 'q', 'r'],
      ],
    },
    {
      id: 'lesson-4',
      number: 4,
      title: '反拍大考驗',
      subtitle: '只敲第 2、4 拍的節奏感',
      badge: '弱拍訓練',
      tip: '第 1、3 拍默數，第 2、4 拍準確出擊，練出樂隊感！',
      defaultBpm: 84,
      minBpm: 50,
      maxBpm: 130,
      color: '#eab308',
      groove: 'funk',
      bars: [
        ['r', 'q', 'r', 'q'],
        ['r', 'q', 'r', 'q'],
        ['q', 'r', 'r', 'q'],
        ['r', 'q', 'q', 'r'],
        ['r', 'q', 'r', 'q'],
        ['q', 'q', 'r', 'q'],
        ['r', 'r', 'q', 'q'],
        ['r', 'q', 'r', 'r'],
      ],
    },
    {
      id: 'lesson-5',
      number: 5,
      title: '認識八分音符',
      subtitle: '學習數拍「1 & 2 &」',
      badge: '八分音符',
      tip: '一拍內平均敲兩下，口訣數：「1 and 2 and」！',
      defaultBpm: 76,
      minBpm: 50,
      maxBpm: 120,
      color: '#2ec4b6',
      groove: 'pop',
      bars: [
        ['q', 'q', 'ee', 'q'],
        ['q', 'q', 'ee', 'q'],
        ['ee', 'q', 'q', 'q'],
        ['q', 'ee', 'q', 'q'],
        ['q', 'ee', 'q', 'ee'],
        ['ee', 'q', 'ee', 'q'],
        ['q', 'q', 'ee', 'ee'],
        ['ee', 'q', 'q', 'q'],
      ],
    },
    {
      id: 'lesson-6',
      number: 6,
      title: '雙倍節奏進行曲',
      subtitle: '流暢切換四分與八分音符',
      badge: '八分流動',
      tip: '手腕放鬆，八分音符輪流按 F - J 會更快更穩！',
      defaultBpm: 82,
      minBpm: 50,
      maxBpm: 125,
      color: '#06b6d4',
      groove: 'arcade',
      bars: [
        ['ee', 'ee', 'q', 'q'],
        ['q', 'q', 'ee', 'ee'],
        ['ee', 'q', 'ee', 'q'],
        ['q', 'ee', 'ee', 'q'],
        ['ee', 'ee', 'ee', 'q'],
        ['q', 'ee', 'ee', 'ee'],
        ['ee', 'ee', 'q', 'ee'],
        ['ee', 'ee', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-7',
      number: 7,
      title: '急煞車練習',
      subtitle: '八分音符配休止符',
      badge: '精準煞停',
      tip: '快速敲完「1 &」後立刻停手，不要多敲到休止符！',
      defaultBpm: 84,
      minBpm: 50,
      maxBpm: 125,
      color: '#3a86ff',
      groove: 'funk',
      bars: [
        ['ee', 'r', 'ee', 'r'],
        ['q', 'ee', 'r', 'q'],
        ['r', 'ee', 'q', 'ee'],
        ['ee', 'ee', 'r', 'q'],
        ['r', 'ee', 'r', 'ee'],
        ['ee', 'q', 'r', 'ee'],
        ['q', 'r', 'ee', 'ee'],
        ['ee', 'ee', 'r', 'q'],
      ],
    },
    {
      id: 'lesson-8',
      number: 8,
      title: '節奏變變變',
      subtitle: '四分、八分與休止符綜合練習',
      badge: '混合閱讀',
      tip: '眼睛預先看下一拍的樂譜，轉拍子就不會手忙腳亂！',
      defaultBpm: 88,
      minBpm: 55,
      maxBpm: 130,
      color: '#6366f1',
      groove: 'pop',
      bars: [
        ['q', 'ee', 'r', 'ee'],
        ['ee', 'q', 'q', 'r'],
        ['r', 'ee', 'ee', 'q'],
        ['ee', 'r', 'q', 'ee'],
        ['q', 'ee', 'ee', 'r'],
        ['r', 'q', 'ee', 'ee'],
        ['ee', 'ee', 'r', 'ee'],
        ['ee', 'q', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-9',
      number: 9,
      title: '呼應節奏派對',
      subtitle: '兩小節一組的問答樂句',
      badge: '樂句對答',
      tip: '感受每兩小節一問一答的節奏律動，注意尾拍留白！',
      defaultBpm: 90,
      minBpm: 55,
      maxBpm: 135,
      color: '#8338ec',
      groove: 'bounce',
      bars: [
        ['q', 'ee', 'ee', 'r'],
        ['ee', 'q', 'q', 'r'],
        ['ee', 'ee', 'q', 'r'],
        ['q', 'ee', 'ee', 'q'],
        ['r', 'ee', 'ee', 'q'],
        ['r', 'ee', 'q', 'q'],
        ['ee', 'ee', 'ee', 'r'],
        ['q', 'ee', 'q', 'r'],
      ],
    },
    {
      id: 'lesson-10',
      number: 10,
      title: '機關槍連打',
      subtitle: '連續八分音符耐力與穩定度',
      badge: '連打耐力',
      tip: '長串八分音符不要越打越快，用耳仔聽實節拍器！',
      defaultBpm: 92,
      minBpm: 55,
      maxBpm: 135,
      color: '#a855f7',
      groove: 'arcade',
      bars: [
        ['ee', 'ee', 'ee', 'ee'],
        ['ee', 'ee', 'q', 'r'],
        ['ee', 'ee', 'ee', 'ee'],
        ['q', 'ee', 'ee', 'r'],
        ['ee', 'ee', 'ee', 'q'],
        ['ee', 'ee', 'ee', 'ee'],
        ['r', 'ee', 'ee', 'ee'],
        ['ee', 'ee', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-11',
      number: 11,
      title: '太鼓跳跳糖',
      subtitle: '多變休止位與短促八分爆發',
      badge: '靈活反應',
      tip: '第 1 拍或第 3 拍休止後立刻接八分音符，考驗反應力！',
      defaultBpm: 94,
      minBpm: 55,
      maxBpm: 135,
      color: '#d946ef',
      groove: 'funk',
      bars: [
        ['r', 'ee', 'r', 'ee'],
        ['ee', 'r', 'ee', 'q'],
        ['r', 'q', 'ee', 'ee'],
        ['ee', 'r', 'r', 'ee'],
        ['q', 'r', 'ee', 'r'],
        ['r', 'ee', 'ee', 'r'],
        ['ee', 'ee', 'r', 'ee'],
        ['r', 'ee', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-12',
      number: 12,
      title: '認識二分音符',
      subtitle: '空心音符要數足兩拍！',
      badge: '二分音符',
      tip: '空心二分音符要按住條線。條線完就放手，唔好按到下一粒音！',
      defaultBpm: 84,
      minBpm: 50,
      maxBpm: 125,
      color: '#ec4899',
      groove: 'march',
      bars: [
        ['h', 'q', 'q'],
        ['q', 'q', 'h'],
        ['h', 'h'],
        ['q', 'h', 'q'],
        ['h', 'ee', 'q'],
        ['ee', 'q', 'h'],
        ['h', 'r', 'q'],
        ['q', 'ee', 'h'],
      ],
    },
    {
      id: 'lesson-13',
      number: 13,
      title: '長短拍子大對比',
      subtitle: '二分、四分、八分與休止同場出現',
      badge: '長短對比',
      tip: '長音按住條線就得，完咗就放手。短拍點一下。',
      defaultBpm: 88,
      minBpm: 55,
      maxBpm: 130,
      color: '#f43f5e',
      groove: 'pop',
      bars: [
        ['h', 'ee', 'ee'],
        ['ee', 'q', 'h'],
        ['r', 'h', 'ee'],
        ['ee', 'ee', 'h'],
        ['q', 'h', 'r'],
        ['h', 'r', 'ee'],
        ['ee', 'h', 'q'],
        ['ee', 'ee', 'h'],
      ],
    },
    {
      id: 'lesson-14',
      number: 14,
      title: '小小鼓手試煉',
      subtitle: '12 小節長篇節奏閱讀',
      badge: '進階長曲',
      tip: '共有 12 小節！保持專注力，穩定呼吸迎接中段轉折！',
      defaultBpm: 92,
      minBpm: 55,
      maxBpm: 135,
      color: '#e11d48',
      groove: 'arcade',
      bars: [
        ['q', 'ee', 'q', 'ee'],
        ['ee', 'ee', 'q', 'r'],
        ['r', 'ee', 'q', 'ee'],
        ['h', 'ee', 'q'],
        ['ee', 'q', 'ee', 'q'],
        ['r', 'ee', 'r', 'ee'],
        ['ee', 'ee', 'h'],
        ['q', 'r', 'ee', 'ee'],
        ['ee', 'r', 'ee', 'q'],
        ['q', 'ee', 'ee', 'r'],
        ['h', 'ee', 'ee'],
        ['ee', 'ee', 'q', 'r'],
      ],
    },
    {
      id: 'lesson-15',
      number: 15,
      title: '極速視譜衝刺',
      subtitle: '高速度切換多樣節奏型態',
      badge: '速度挑戰',
      tip: '速度提升至 100 BPM！動畫關之後，樂譜關要淨係睇五線譜打完！',
      defaultBpm: 100,
      minBpm: 60,
      maxBpm: 140,
      color: '#dc2626',
      groove: 'festival',
      bars: [
        ['ee', 'q', 'ee', 'ee'],
        ['r', 'ee', 'q', 'ee'],
        ['ee', 'ee', 'r', 'ee'],
        ['h', 'ee', 'q'],
        ['ee', 'r', 'ee', 'ee'],
        ['q', 'ee', 'r', 'ee'],
        ['ee', 'ee', 'ee', 'r'],
        ['ee', 'q', 'h'],
        ['r', 'ee', 'ee', 'q'],
        ['ee', 'ee', 'ee', 'ee'],
        ['q', 'r', 'ee', 'ee'],
        ['ee', 'ee', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-16',
      number: 16,
      title: '夏日祭典總決賽！',
      subtitle: '終極 12 小節太鼓達人畢業挑戰',
      badge: '終極魔王關',
      tip: '運用所有學過的節奏：四分、八分、二分與休止符，全力衝向 3 粒星！',
      defaultBpm: 104,
      minBpm: 60,
      maxBpm: 145,
      color: '#b91c1c',
      groove: 'festival',
      bars: [
        ['ee', 'ee', 'q', 'ee'],
        ['r', 'ee', 'ee', 'q'],
        ['h', 'ee', 'ee'],
        ['ee', 'r', 'ee', 'ee'],
        ['q', 'ee', 'r', 'ee'],
        ['ee', 'ee', 'h'],
        ['r', 'q', 'ee', 'ee'],
        ['ee', 'ee', 'r', 'ee'],
        ['ee', 'q', 'ee', 'r'],
        ['r', 'ee', 'ee', 'ee'],
        ['h', 'ee', 'ee'],
        ['ee', 'ee', 'ee', 'q'],
      ],
    },
    {
      id: 'lesson-17',
      number: 17,
      chapter: 2,
      title: '附點四分音符',
      subtitle: '一拍半之後，立刻接一粒八分音符',
      badge: '附點四分',
      tip: '附點四分音符佔一拍半。數「1 - 2 &」，& 先敲下一粒！',
      defaultBpm: 84,
      minBpm: 56,
      maxBpm: 120,
      color: '#0f766e',
      groove: 'jazz',
      bars: [
        ['dq', 'e', 'q', 'q'],
        ['q', 'dq', 'e', 'q'],
        ['dq', 'e', 'dq', 'e'],
        ['q', 'q', 'dq', 'e'],
        ['ee', 'dq', 'e', 'q'],
        ['dq', 'e', 'ee', 'q'],
        ['q', 'ee', 'dq', 'e'],
        ['dq', 'e', 'q', 'ee'],
      ],
    },
    {
      id: 'lesson-18',
      number: 18,
      chapter: 2,
      title: '十六分音符爆發',
      subtitle: '一拍裡面平均敲四下',
      badge: '十六分音符',
      tip: '一拍四下，口訣「1 e & a」。手腕放鬆，唔好越打越快！',
      defaultBpm: 76,
      minBpm: 52,
      maxBpm: 112,
      color: '#0369a1',
      groove: 'funk',
      bars: [
        ['ssss', 'q', 'q', 'q'],
        ['q', 'ssss', 'q', 'q'],
        ['ssss', 'ssss', 'q', 'q'],
        ['q', 'q', 'ssss', 'q'],
        ['ee', 'ssss', 'q', 'q'],
        ['ssss', 'ee', 'ssss', 'q'],
        ['q', 'ssss', 'ee', 'q'],
        ['ssss', 'q', 'ssss', 'q'],
      ],
    },
    {
      id: 'lesson-19',
      number: 19,
      chapter: 2,
      title: '八分搭十六分',
      subtitle: '一拍裡面長短拍混在一起',
      badge: '混合分拍',
      tip: '「大 小小」同「小小 大」要分得清。先慢速數，再加速！',
      defaultBpm: 80,
      minBpm: 52,
      maxBpm: 116,
      color: '#6d28d9',
      groove: 'drumline',
      bars: [
        ['ess', 'q', 'sse', 'q'],
        ['sse', 'ess', 'q', 'q'],
        ['q', 'ess', 'q', 'sse'],
        ['ess', 'ess', 'ee', 'q'],
        ['sse', 'q', 'ess', 'ee'],
        ['ee', 'sse', 'ess', 'q'],
        ['ess', 'ee', 'sse', 'q'],
        ['sse', 'ess', 'sse', 'q'],
      ],
    },
    {
      id: 'lesson-20',
      number: 20,
      chapter: 2,
      title: '附點八分音符',
      subtitle: '長少少嘅八分，尾音係十六分',
      badge: '附點八分',
      tip: '附點八分係三個十六分咁長，最後先補一粒短音。唔好敲成兩個八分！',
      defaultBpm: 80,
      minBpm: 52,
      maxBpm: 116,
      color: '#c2410c',
      groove: 'latin',
      bars: [
        ['des', 'q', 'des', 'q'],
        ['q', 'des', 'ee', 'q'],
        ['des', 'des', 'q', 'q'],
        ['ee', 'des', 'q', 'des'],
        ['des', 'q', 'q', 'ee'],
        ['q', 'q', 'des', 'des'],
        ['des', 'ee', 'des', 'q'],
        ['ee', 'des', 'des', 'q'],
      ],
    },
    {
      id: 'lesson-21',
      number: 21,
      chapter: 2,
      title: '八分休止符',
      subtitle: '半拍靜音，之後先出手',
      badge: '半拍休止',
      tip: '八分休止符只停半拍。心裡面數「1」，到手先敲 & ！',
      defaultBpm: 84,
      minBpm: 56,
      maxBpm: 120,
      color: '#be123c',
      groove: 'reggae',
      bars: [
        ['er', 'e', 'q', 'q', 'q'],
        ['e', 'er', 'q', 'er', 'e', 'q'],
        ['er', 'e', 'er', 'e', 'q', 'q'],
        ['q', 'er', 'e', 'ee', 'q'],
        ['er', 'e', 'ee', 'er', 'e', 'q'],
        ['ee', 'er', 'e', 'q', 'q'],
        ['q', 'q', 'er', 'e', 'er', 'e'],
        ['er', 'e', 'q', 'er', 'e', 'q'],
      ],
    },
    {
      id: 'lesson-22',
      number: 22,
      chapter: 2,
      title: '切分音',
      subtitle: '重音唔喺正拍，而係卡喺中間',
      badge: '切分節奏',
      tip: '切分音係「敲、按長少少、再敲」。中間嗰下喺 &，唔好等返正拍！',
      defaultBpm: 86,
      minBpm: 56,
      maxBpm: 122,
      color: '#7c3aed',
      groove: 'funk',
      bars: [
        ['syn', 'q', 'q'],
        ['q', 'syn', 'q'],
        ['syn', 'syn'],
        ['ee', 'syn', 'q'],
        ['syn', 'ee', 'q'],
        ['q', 'q', 'syn'],
        ['syn', 'q', 'ee'],
        ['ee', 'q', 'syn'],
      ],
    },
    {
      id: 'lesson-23',
      number: 23,
      chapter: 2,
      title: '十六分混合帶',
      subtitle: '四種十六分節奏輪住嚟',
      badge: '分拍綜合',
      tip: '眼睛要預先睇下一拍係四連音、附點定係混合。一猶豫就會慢！',
      defaultBpm: 88,
      minBpm: 56,
      maxBpm: 124,
      color: '#0e7490',
      groove: 'edm',
      bars: [
        ['ssss', 'ess', 'des', 'q'],
        ['sse', 'ssss', 'q', 'ee'],
        ['des', 'ess', 'sse', 'q'],
        ['ssss', 'des', 'ee', 'q'],
        ['ess', 'ssss', 'des', 'q'],
        ['sse', 'des', 'ess', 'ee'],
        ['q', 'ssss', 'ess', 'sse'],
        ['des', 'ssss', 'sse', 'q'],
      ],
    },
    {
      id: 'lesson-24',
      number: 24,
      chapter: 2,
      title: '中三節奏總試',
      subtitle: '12 小節：附點、十六分、切分同長音',
      badge: '進階魔王',
      tip: '呢關用晒第二章嘅節奏。長音仍然要按住條線，十六分就快而平均！',
      defaultBpm: 92,
      minBpm: 60,
      maxBpm: 128,
      color: '#9f1239',
      groove: 'rock',
      bars: [
        ['dq', 'e', 'ssss', 'q'],
        ['syn', 'ee', 'q'],
        ['des', 'ess', 'er', 'e', 'q'],
        ['h', 'ssss', 'q'],
        ['sse', 'des', 'syn'],
        ['er', 'e', 'ee', 'ssss', 'q'],
        ['dq', 'e', 'des', 'q'],
        ['syn', 'ess', 'q'],
        ['ssss', 'er', 'e', 'ee', 'q'],
        ['h', 'des', 'q'],
        ['sse', 'q', 'syn'],
        ['des', 'ssss', 'dq', 'e'],
      ],
    },
  ];

  /** Spoken count for a position inside the bar: 1, e, &, a. */
  function beatLabel(beatInBar) {
    const whole = Math.floor(beatInBar + 1e-6);
    const frac = Math.round((beatInBar - whole) * 4) / 4;
    if (frac === 0) return String(whole + 1);
    if (frac === 0.25) return 'e';
    if (frac === 0.5) return '&';
    return 'a';
  }

  function pushHit(ctx, offset, duration, kind, extra) {
    const id = ctx.nextId();
    const beatInBar = ctx.beatInBar + offset;
    ctx.notes.push({
      id,
      barIdx: ctx.barIdx,
      beatInBar,
      beatPos: ctx.beatPos + offset,
      durationBeats: duration,
      subdivision: offset,
      kind,
      countLabel: beatLabel(beatInBar),
      status: 'pending',
      deltaMs: null,
      ...(extra || {}),
    });
    return id;
  }

  function pushSlot(ctx, symbol, duration, noteIds) {
    const labels = noteIds.map((id) => ctx.notes.find((n) => n.id === id).countLabel);
    ctx.slots.push({
      barIdx: ctx.barIdx,
      beatInBar: ctx.beatInBar,
      beatPos: ctx.beatPos,
      durationBeats: duration,
      symbol,
      countLabels: labels,
      noteIds,
    });
  }

  /**
   * Advanced symbols used by chapter 2. Returns the beat length consumed.
   * Dotted and syncopated notes are taps (optional visual tail), not holds.
   */
  function expandSymbol(symbol, ctx) {
    const add = (offset, duration, kind, extra) => pushHit(ctx, offset, duration, kind, extra);

    if (symbol === 'e') {
      const id = add(0, 0.5, 'eighth-on');
      pushSlot(ctx, symbol, 0.5, [id]);
      return 0.5;
    }
    if (symbol === 'er') {
      ctx.slots.push({
        barIdx: ctx.barIdx,
        beatInBar: ctx.beatInBar,
        beatPos: ctx.beatPos,
        durationBeats: 0.5,
        symbol,
        countLabels: ['休'],
        noteIds: [],
      });
      return 0.5;
    }
    if (symbol === 'dq') {
      const id = add(0, 1.5, 'dotted-quarter', { tailBeats: 0.85 });
      pushSlot(ctx, symbol, 1.5, [id]);
      return 1.5;
    }
    if (symbol === 'ssss') {
      const ids = [0, 0.25, 0.5, 0.75].map((offset) => add(offset, 0.25, 'sixteenth'));
      pushSlot(ctx, symbol, 1, ids);
      return 1;
    }
    if (symbol === 'ess') {
      const ids = [
        add(0, 0.5, 'eighth-on'),
        add(0.5, 0.25, 'sixteenth'),
        add(0.75, 0.25, 'sixteenth'),
      ];
      pushSlot(ctx, symbol, 1, ids);
      return 1;
    }
    if (symbol === 'sse') {
      const ids = [
        add(0, 0.25, 'sixteenth'),
        add(0.25, 0.25, 'sixteenth'),
        add(0.5, 0.5, 'eighth-on'),
      ];
      pushSlot(ctx, symbol, 1, ids);
      return 1;
    }
    if (symbol === 'des') {
      const ids = [
        add(0, 0.75, 'dotted-eighth', { tailBeats: 0.4 }),
        add(0.75, 0.25, 'sixteenth'),
      ];
      pushSlot(ctx, symbol, 1, ids);
      return 1;
    }
    if (symbol === 'syn') {
      const ids = [
        add(0, 0.5, 'sync-eighth'),
        add(0.5, 1, 'sync-quarter', { tailBeats: 0.55 }),
        add(1.5, 0.5, 'sync-eighth'),
      ];
      pushSlot(ctx, symbol, 2, ids);
      return 2;
    }
    throw new Error(`Unknown rhythm symbol "${symbol}" in ${ctx.lesson.id}`);
  }

  /**
   * Expand a lesson's bars into flat beat slots (for notation) and hit notes (for timing/track).
   * Note: Count-in is 4 beats (beats -4 to -1). Bar 1 beat 1 starts at beat 0.
   */
  function compileLesson(lesson) {
    const slots = [];
    const notes = [];
    let noteIndex = 0;

    lesson.bars.forEach((bar, barIdx) => {
      let beatInBar = 0;

      bar.forEach((symbol) => {
        const beatPos = barIdx * 4 + beatInBar;
        const beatNum = beatInBar + 1;

        if (symbol === 'q') {
          const id = `n-${noteIndex++}`;
          notes.push({
            id,
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 1,
            subdivision: 0,
            kind: 'quarter',
            countLabel: String(beatNum),
            status: 'pending',
            deltaMs: null,
          });
          slots.push({
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 1,
            symbol,
            countLabels: [String(beatNum)],
            noteIds: [id],
          });
          beatInBar += 1;
        } else if (symbol === 'r') {
          slots.push({
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 1,
            symbol,
            countLabels: [`(${beatNum})`],
            noteIds: [],
          });
          beatInBar += 1;
        } else if (symbol === 'ee') {
          const id1 = `n-${noteIndex++}`;
          const id2 = `n-${noteIndex++}`;
          notes.push({
            id: id1,
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 0.5,
            subdivision: 0,
            kind: 'eighth-on',
            pairPosition: 'first',
            countLabel: String(beatNum),
            status: 'pending',
            deltaMs: null,
          });
          notes.push({
            id: id2,
            barIdx,
            beatInBar,
            beatPos: beatPos + 0.5,
            durationBeats: 0.5,
            subdivision: 0.5,
            kind: 'eighth-off',
            pairPosition: 'second',
            countLabel: '&',
            status: 'pending',
            deltaMs: null,
          });
          slots.push({
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 1,
            symbol,
            countLabels: [String(beatNum), '&'],
            noteIds: [id1, id2],
          });
          beatInBar += 1;
        } else if (symbol === 'h') {
          const id = `n-${noteIndex++}`;
          notes.push({
            id,
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 2,
            subdivision: 0,
            kind: 'half',
            countLabel: `${beatNum}-${beatNum + 1}`,
            status: 'pending',
            deltaMs: null,
          });
          slots.push({
            barIdx,
            beatInBar,
            beatPos,
            durationBeats: 2,
            symbol,
            countLabels: [`${beatNum} (${beatNum + 1})`],
            noteIds: [id],
          });
          beatInBar += 2;
        } else {
          beatInBar += expandSymbol(symbol, {
            lesson,
            barIdx,
            beatInBar,
            beatPos,
            notes,
            slots,
            nextId: () => `n-${noteIndex++}`,
          });
        }
      });

      if (Math.abs(beatInBar - 4) > 0.001) {
        throw new Error(`Lesson ${lesson.id} bar ${barIdx + 1} sums to ${beatInBar} beats instead of 4`);
      }
    });

    return {
      lesson,
      totalBars: lesson.bars.length,
      totalBeats: lesson.bars.length * 4,
      slots,
      notes,
    };
  }

  return {
    LESSONS,
    compileLesson,
  };
});
