(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TaikoLessons = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /**
   * Each bar in 4/4 time has symbols whose beat durations sum to 4:
   * - 'q'  : quarter note (1 beat, 1 hit)
   * - 'r'  : quarter rest (1 beat, 0 hits)
   * - 'ee' : pair of beamed eighth notes (1 beat, 2 hits: beat + '&')
   * - 'h'  : half note (2 beats). The hit must be held until the note is almost over or it does not score.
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
  ];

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
          throw new Error(`Unknown rhythm symbol "${symbol}" in ${lesson.id}`);
        }
      });

      if (beatInBar !== 4) {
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
