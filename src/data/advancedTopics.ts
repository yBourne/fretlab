import type { HarmonyFunctionType, PitchClass } from '../theory';
import type { DeepLinkPayload } from './deepLink';

export type TopicSection = 'advanced-theory' | 'arrangement';

export type TopicVisualType =
  | 'harmony-diff'
  | 'tension-table'
  | 'dual-guitar-bands'
  | 'motif-flow'
  | 'song-dynamics'
  | 'tone-space-stage';

export interface ComparisonBar {
  chordSymbol: string;
  root: PitchClass;
  qualityId: string;
  roman: string;
  fn: HarmonyFunctionType;
  highlightZh?: string;
}

export interface TopicABComparison {
  labelZh: string;
  descriptionZh: string;
  bpm: number;
  variantA: {
    titleZh: string;
    noteZh: string;
    bars: ComparisonBar[];
    toneMode?: 'clean' | 'overdrive';
  };
  variantB: {
    titleZh: string;
    noteZh: string;
    bars: ComparisonBar[];
    toneMode?: 'clean' | 'overdrive';
  };
}

export interface TheoryTopicArticle {
  id: string;
  section: TopicSection;
  titleZh: string;
  titleEn: string;
  taglineZh: string;
  visualType: TopicVisualType;
  keyTakeawaysZh: string[];
  explanationBlocks: Array<{
    headingZh: string;
    bodyZh: string;
  }>;
  comparison: TopicABComparison;
  relatedAtlasNodeIds: string[];
  relatedLessonIds: string[];
  workbenchLink: DeepLinkPayload;
}

export const THEORY_TOPICS: readonly TheoryTopicArticle[] = [
  // ================= 7 ADVANCED THEORY TOPICS =================
  {
    id: 'secondary-dominants',
    section: 'advanced-theory',
    titleZh: '次属和弦',
    titleEn: 'Secondary Dominants',
    taglineZh: '借用任意顺阶和弦自己的“五级属七”，为平淡进行注入极具方向感的离调推力。',
    visualType: 'harmony-diff',
    keyTakeawaysZh: [
      '常见写法：V7/V（D7→G7）、V7/vi（E7→Am）、V7/ii（A7→Dm）、V7/IV（C7→F）',
      '本质：把原本的顺阶小三和弦（如 ii/iii/vi）临时改成大三或属七和弦',
      'Solo 选音：落在次属和弦临时升高的大三度（即目标和弦的导音）上解决最动人',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么次属和弦能瞬间提升编曲高级感？',
        bodyZh: '在纯顺阶进行 C → Am → Dm → G7 中，所有音符都留在自然白键里，听久了缺少惊喜。若把 Am 前插入 E7（V7/vi），或把 G7 前的 Dm 换成 D7（V7/V），临时升高的 G# 或 F# 会像磁铁一样把听众耳朵拉向目标和弦。',
      },
      {
        headingZh: '电吉他指板实战技巧',
        bodyZh: '演奏次属和弦时不必换整条音阶：只需在原大调音阶里，把那一个关键的临时升音（如 A7 里的 C#）高亮出来，并在强拍半音滑向下一个和弦的根音（D）即可。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：纯顺阶进行 vs 插入 V7/ii (A7) 与 V7/V (D7)',
      descriptionZh: '注意听第 2 小节由柔和的 Am7 升级为带有 C# 导音推力的 A7，以及第 3 小节 D7 强力推向 G7 的戏剧性差异。',
      bpm: 100,
      variantA: {
        titleZh: 'A 版 · 基础顺阶进行 (I - vi - ii - V)',
        noteZh: '温和稳定，但中段缺乏强烈向前牵引力',
        bars: [
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'vi7', fn: 'tonic' },
          { chordSymbol: 'Dm7', root: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant' },
          { chordSymbol: 'G7', root: 7, qualityId: '7', roman: 'V7', fn: 'dominant' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 加入次属推力 (I - V7/ii - V7/V - V7)',
        noteZh: 'A7（含 C#）与 D7（含 F#）连续五度链推力拉满',
        bars: [
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
          { chordSymbol: 'A7', root: 9, qualityId: '7', roman: 'V7/ii', fn: 'secondary-dominant', highlightZh: '升出 C# 导音' },
          { chordSymbol: 'D7', root: 2, qualityId: '7', roman: 'V7/V', fn: 'secondary-dominant', highlightZh: '升出 F# 推向 G7' },
          { chordSymbol: 'G7', root: 7, qualityId: '7', roman: 'V7', fn: 'dominant' },
        ],
      },
    },
    relatedAtlasNodeIds: ['harmony-diatonic', 'harmony-progression', 'chord-sevenths'],
    relatedLessonIds: ['l4-1'],
    workbenchLink: {
      space: 'workbench',
      subView: 'progression',
      root: 0,
      customBars: [
        { root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic', beats: 4 },
        { root: 9, qualityId: '7', roman: 'V7/ii', fn: 'secondary-dominant', beats: 4 },
        { root: 2, qualityId: '7', roman: 'V7/V', fn: 'secondary-dominant', beats: 4 },
        { root: 7, qualityId: '7', roman: 'V7', fn: 'dominant', beats: 4 },
      ],
    },
  },
  {
    id: 'tritone-substitution',
    section: 'advanced-theory',
    titleZh: '三全音替代',
    titleEn: 'Tritone Substitution',
    taglineZh: '用相距三全音（6 半音）的属七和弦替换原 V7，造就丝滑半音下行贝斯线与摩登爵士张力。',
    visualType: 'harmony-diff',
    keyTakeawaysZh: [
      '核心原理：G7（3音=B，b7音=F）与 Db7（3音=F，b7音=Cb/B）共享同一个三全音骨架！',
      '贝斯线条：Dm7 → G7 → Cmaj7 变为 Dm7 → Db7 → Cmaj7（D → Db → C 半音级进）',
      '推荐 Solo 音阶：在 Db7 上演奏 Db Lydian Dominant（等同于 G Altered 变化音阶！）',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么相差 6 个半音的两个属七可以互换？',
        bodyZh: '属七和弦真正的解决引擎不是根音，而是 3 音与 b7 音之间的三全音（增四度/减五度）。因为 6 + 6 = 12，把根音平移 6 半音后，原来的 3 音正好变成新和弦的 b7 音，原来的 b7 音正好变成新和弦的 3 音，和声解决力量分毫不减，却瞬间带入 b9/#9/#11/b13 全套爵士色彩。',
      },
      {
        headingZh: '指板超省力换把秘密',
        bodyZh: '用 Shell Voicing 弹 Dm7（5弦5品起）→ Db7（5弦4品起）→ Cmaj7（5弦3品起），整个左手几乎是平行向左滑动 1 品，极具流畅度！',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：常规 ii-V-I vs 三全音替代 ii - bII7 - I',
      descriptionZh: '留心第 2 小节由 G7 替换为 Db7 后，低音呈现 D → Db → C 丝滑半音下行解决的都市爵士魅力。',
      bpm: 96,
      variantA: {
        titleZh: 'A 版 · 标准爵士 ii7 - V7 - Imaj7',
        noteZh: '经典纯五度根音跳进解决',
        bars: [
          { chordSymbol: 'Dm7', root: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant' },
          { chordSymbol: 'G7', root: 7, qualityId: '7', roman: 'V7', fn: 'dominant' },
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 三全音替代 ii7 - bII7 - Imaj7',
        noteZh: 'Db7 共享 B-F 三全音骨架，造就 D→Db→C 半音贝斯线',
        bars: [
          { chordSymbol: 'Dm7', root: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant' },
          { chordSymbol: 'Db7', root: 1, qualityId: '7', roman: 'bII7', fn: 'tritone-sub', highlightZh: '替代 G7 · 半音下行' },
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
        ],
      },
    },
    relatedAtlasNodeIds: ['chord-sevenths', 'chord-shell-drop2', 'scale-symmetric-jazz'],
    relatedLessonIds: ['l4-1'],
    workbenchLink: {
      space: 'workbench',
      subView: 'progression',
      root: 0,
      customBars: [
        { root: 2, qualityId: 'm7', roman: 'ii7', fn: 'subdominant', beats: 4 },
        { root: 1, qualityId: '7', roman: 'bII7', fn: 'tritone-sub', beats: 4 },
        { root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic', beats: 4 },
        { root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic', beats: 4 },
      ],
    },
  },
  {
    id: 'modal-interchange',
    section: 'advanced-theory',
    titleZh: '调式互换与借用和弦',
    titleEn: 'Modal Interchange & Borrowed Chords',
    taglineZh: '大调歌曲中借用同主音小调的 iv、bVI、bVII、bIII 和弦，瞬间染上史诗、怀旧与摇滚情绪。',
    visualType: 'harmony-diff',
    keyTakeawaysZh: [
      '黄金催泪公式：IV → iv → I（如 C 大调的 F → Fm → C，利用 A→Ab→G 半音下行）',
      '史诗摇滚终止：bVI → bVII → I（如 Ab → Bb → C，游戏/电影/硬摇滚收尾神器）',
      '原则：主音中心不变，借用平行调式和弦扩展情绪调色盘',
    ],
    explanationBlocks: [
      {
        headingZh: '什么是同主音平行调式借用？',
        bodyZh: 'C 大调与 C 自然小调共享同一个主音 C。当我们写 C 大调歌曲时，随时可以向 C 小调借入 Fm（iv）、Ab（bVI）、Bb（bVII）或 Eb（bIII）。因为主音没换，听感不会跑调，反而会产生“晴天飘过一朵云”般的电影叙事张力。',
      },
      {
        headingZh: '吉他伴奏与即兴衔接',
        bodyZh: '当进行走到借用的 Fm 或 Ab 时，主音吉他手只需把原 C 大调里的 A 临时降半音弹成 Ab（小六度），情绪张力立刻扑面而来。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：常规大调终止 vs 借用小四级 Fm (iv) 与 bVI-bVII',
      descriptionZh: '体会 B 版中 F → Fm → C 以及 Ab → Bb 带来的温柔酸楚与史诗回响。',
      bpm: 94,
      variantA: {
        titleZh: 'A 版 · 纯自然大调进行 (I - IV - V - I)',
        noteZh: '阳光直白、情绪单向明亮',
        bars: [
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
          { chordSymbol: 'F', root: 5, qualityId: 'major', roman: 'IV', fn: 'subdominant' },
          { chordSymbol: 'G', root: 7, qualityId: 'major', roman: 'V', fn: 'dominant' },
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 借用同主音小调 (I - iv - bVI - bVII)',
        noteZh: 'Fm / Ab / Bb 注入强烈流行电影与摇滚史诗色彩',
        bars: [
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
          { chordSymbol: 'Fm', root: 5, qualityId: 'minor', roman: 'iv', fn: 'borrowed', highlightZh: '借用小四级' },
          { chordSymbol: 'Ab', root: 8, qualityId: 'major', roman: 'bVI', fn: 'borrowed', highlightZh: '史诗降六级' },
          { chordSymbol: 'Bb', root: 10, qualityId: 'major', roman: 'bVII', fn: 'borrowed', highlightZh: '摇滚降七级' },
        ],
      },
    },
    relatedAtlasNodeIds: ['scale-diatonic-modes', 'harmony-diatonic', 'harmony-progression'],
    relatedLessonIds: ['l4-2'],
    workbenchLink: {
      space: 'workbench',
      subView: 'progression',
      root: 0,
      customBars: [
        { root: 0, qualityId: 'major', roman: 'I', fn: 'tonic', beats: 4 },
        { root: 5, qualityId: 'minor', roman: 'iv', fn: 'borrowed', beats: 4 },
        { root: 8, qualityId: 'major', roman: 'bVI', fn: 'borrowed', beats: 4 },
        { root: 10, qualityId: 'major', roman: 'bVII', fn: 'borrowed', beats: 4 },
      ],
    },
  },
  {
    id: 'voice-leading-voicings',
    section: 'advanced-theory',
    titleZh: '声部进行与高阶 Voicing',
    titleEn: 'Voice Leading: Shell, Drop-2 & Drop-3',
    taglineZh: '告别僵硬六弦大横按，用 3–4 弦精简声部实现最小手指移动距离与丝滑高音旋律线。',
    visualType: 'harmony-diff',
    keyTakeawaysZh: [
      '声部进行第一铁律：保留共同音不动，其余音按最近半音/全音平滑移动',
      'Shell Voicing（R-3-7）：省去五音浑浊度，爵士与 Neo-Soul 伴奏最清爽',
      'Drop-2（相邻 4 弦）适合把主旋律留在 1/2 弦做 Chord Melody 独奏',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么专业电吉他手很少一直扫六弦大横按？',
        bodyZh: '在乐队里，贝斯已经占据低频根音，键盘与鼓也在填满中低频。电吉他如果弹 6 根弦重复 3 个根音、2 个五音的大横按，声音反而闷糊。改用 Shell 或 Drop-2 四音和弦，每个音都承担关键色彩，伴奏立刻通透立体。',
      },
      {
        headingZh: '导向音（Guide Tones）半音连结示范',
        bodyZh: '在 Dm7 → G7 → Cmaj7 中：Dm7 的 7 音 C 下行半音变成 G7 的 3 音 B，同时 Dm7 的 3 音 F 保持不动直接变成 G7 的 b7 音 F！仅需微移一根手指就完成了整套和声转换。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：基础三和弦跳把 vs 延伸七/九和弦平滑声部进行',
      descriptionZh: '对比基础大/小三和弦块状推进，与加入 7/9 延伸音导向解决的现代电吉他织体质感。',
      bpm: 92,
      variantA: {
        titleZh: 'A 版 · 基础三和弦伴奏 (Dm - G - C - Am)',
        noteZh: '三音骨架直白，高音色彩相对平直',
        bars: [
          { chordSymbol: 'Dm', root: 2, qualityId: 'minor', roman: 'ii', fn: 'subdominant' },
          { chordSymbol: 'G', root: 7, qualityId: 'major', roman: 'V', fn: 'dominant' },
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
          { chordSymbol: 'Am', root: 9, qualityId: 'minor', roman: 'vi', fn: 'tonic' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 高阶延伸声部 (Dm9 - G13 - Cmaj9 - Am9)',
        noteZh: '高音声部保留 E/A/B 共同延伸音，丝绒般连贯',
        bars: [
          { chordSymbol: 'Dm9', root: 2, qualityId: 'm9', roman: 'ii9', fn: 'subdominant', highlightZh: '保留 E(9音)' },
          { chordSymbol: 'G13', root: 7, qualityId: '13', roman: 'V13', fn: 'dominant', highlightZh: '保留 E(13音)' },
          { chordSymbol: 'Cmaj9', root: 0, qualityId: 'maj9', roman: 'Imaj9', fn: 'tonic', highlightZh: 'E 成为三音' },
          { chordSymbol: 'Am9', root: 9, qualityId: 'm9', roman: 'vi9', fn: 'tonic', highlightZh: 'B 延续九音' },
        ],
      },
    },
    relatedAtlasNodeIds: ['chord-sevenths', 'chord-shell-drop2', 'chord-extended'],
    relatedLessonIds: ['l4-2', 'l3-3'],
    workbenchLink: {
      space: 'workbench',
      subView: 'chords',
      root: 0,
      chordQualityId: 'maj7',
      overlayScale: false,
    },
  },
  {
    id: 'tensions-avoid-notes',
    section: 'advanced-theory',
    titleZh: '延伸音张力与避免音',
    titleEn: 'Tensions & Avoid Notes',
    taglineZh: '精准分辨 9 / #11 / 13 悦耳张力音与容易小二度打架的 Avoid Notes，彻底告别“弹错音感”。',
    visualType: 'tension-table',
    keyTakeawaysZh: [
      '黄金法则：位于某和弦内音上方“大二度（+2 半音）”的音是悦耳可用张力音（Tension）',
      '避免音判定：位于和弦内音（尤其三音）上方“小二度（+1 半音）”的音易产生刺耳撞击（如 Maj7 上的纯四度 4）',
      '避免音并非绝对禁弹，而是只作弱拍经过音，绝不长时间停留在强拍',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么 Cmaj7 上长按 F 很难听，但长按 F# 却很梦幻？',
        bodyZh: 'Cmaj7 的大三度是 E。自然四度 F 与 E 仅隔 1 个半音（小九度撞击），在和声上直接模糊了大三度的稳定性；而利底亚升四度 F#（#11）与 E 相距大二度，同时与 B 构成协和纯五度，因此听起来悬浮通透！',
      },
      {
        headingZh: '属七和弦的特殊豁免权',
        bodyZh: '属七和弦（如 G7）天生就承担“制造张力再解决”的职责，因此即便是小九度碰撞的 b9（Ab）、#9（A#）、b13（Eb）在属七上也都是极富爵士/蓝调张力的合法变化张力音！',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：平直七和弦 vs 叠加 9 / #11 / 13 色彩张力音',
      descriptionZh: '体会加入 9 音与 13 音（避开自然 Avoid Note）后和声色彩瞬间被点亮的空间感。',
      bpm: 92,
      variantA: {
        titleZh: 'A 版 · 基础七和弦 (Cmaj7 - Am7 - Fmaj7 - G7)',
        noteZh: '纯净标准，色彩层次较收敛',
        bars: [
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'vi7', fn: 'tonic' },
          { chordSymbol: 'Fmaj7', root: 5, qualityId: 'maj7', roman: 'IVmaj7', fn: 'subdominant' },
          { chordSymbol: 'G7', root: 7, qualityId: '7', roman: 'V7', fn: 'dominant' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 注入合法延伸张力 (Cmaj9 - Am9 - Fadd9 - G13)',
        noteZh: '9 音与 13 音避开小二度打架，呈现高级都市泛音',
        bars: [
          { chordSymbol: 'Cmaj9', root: 0, qualityId: 'maj9', roman: 'Imaj9', fn: 'tonic', highlightZh: '甜美 9 音 D' },
          { chordSymbol: 'Am9', root: 9, qualityId: 'm9', roman: 'vi9', fn: 'tonic', highlightZh: '深邃 9 音 B' },
          { chordSymbol: 'Fadd9', root: 5, qualityId: 'add9', roman: 'IVadd9', fn: 'subdominant', highlightZh: '开阔 9 音 G' },
          { chordSymbol: 'G13', root: 7, qualityId: '13', roman: 'V13', fn: 'dominant', highlightZh: '爵士 13 音 E' },
        ],
      },
    },
    relatedAtlasNodeIds: ['chord-extended', 'scale-diatonic-modes', 'scale-symmetric-jazz'],
    relatedLessonIds: ['l3-2', 'l4-2'],
    workbenchLink: {
      space: 'workbench',
      subView: 'scales',
      root: 0,
      scaleId: 'lydian',
      labelMode: 'interval',
    },
  },
  {
    id: 'modulation-techniques',
    section: 'advanced-theory',
    titleZh: '常见转调手法',
    titleEn: 'Modulation Techniques',
    taglineZh: '掌握共同和弦枢轴转调、平行大小调互换与尾声半音抬升，打破整首歌单一调性疲劳。',
    visualType: 'harmony-diff',
    keyTakeawaysZh: [
      '枢轴和弦转调（Pivot Chord）：找两个调共享的和弦（如 C 调的 Am 同时也是 G 调的 ii 级）无痕切入',
      '属和弦桥接转调：直接弹出新调的 V7（如用 D7 把 C 大调拉进 G 大调）',
      '半音/全音直接抬升（Truck Driver）：最后一遍副歌整体升 1 或 2 品直接引爆全场高潮',
    ],
    explanationBlocks: [
      {
        headingZh: '无痕枢轴转调：让听众不知不觉进入新世界',
        bodyZh: '以 C 大调转 G 大调为例（五度圈相邻 1 格，共享 6 个音）：弹到 Am7 时，它既是 C 大调的 vi7，也是 G 大调的 ii7。紧接着接 D7（G 调的 V7）落回 Gmaj7，就完成了一次极其优雅的无缝转调！',
      },
      {
        headingZh: '平行大小调与直接抬升的戏剧冲击',
        bodyZh: '摇滚与流行主歌常用 A 小调（深沉叙事），进副歌直接切 A 大调（平行大调，瞬间云开雾散）；或者在最后一次副歌直接从 A 升半音到 Bb（或全音到 B），利用电吉他横按把位平移 1–2 品即可完成。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：停留原调 C 大调 vs 枢轴和弦 Am7→D7 丝滑转入 G 大调',
      descriptionZh: '聆听 B 版如何借共同和弦 Am7 无缝转为 G 大调二级，再由 D7 确立全新主调 Gmaj7。',
      bpm: 98,
      variantA: {
        titleZh: 'A 版 · 保持原调 C 大调 (Cmaj7 - Am7 - Dm7 - G7)',
        noteZh: '始终围绕原调 C 中心循环',
        bars: [
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'I (C)', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'vi (C)', fn: 'tonic' },
          { chordSymbol: 'Dm7', root: 2, qualityId: 'm7', roman: 'ii (C)', fn: 'subdominant' },
          { chordSymbol: 'G7', root: 7, qualityId: '7', roman: 'V7 (C)', fn: 'dominant' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 枢轴转调 C → G 大调 (Cmaj7 - Am7[枢轴] - D7 - Gmaj7)',
        noteZh: 'Am7 充当 C:vi7 = G:ii7 桥梁，丝滑切换主调至 G',
        bars: [
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'I (C)', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'vi→ii', fn: 'subdominant', highlightZh: '共同枢轴和弦' },
          { chordSymbol: 'D7', root: 2, qualityId: '7', roman: 'V7 (G)', fn: 'secondary-dominant', highlightZh: '确立新调属七' },
          { chordSymbol: 'Gmaj7', root: 7, qualityId: 'maj7', roman: 'I (G)', fn: 'tonic', highlightZh: '落地新主调 G' },
        ],
      },
    },
    relatedAtlasNodeIds: ['harmony-circle', 'harmony-diatonic', 'harmony-progression'],
    relatedLessonIds: ['l2-4', 'l4-1'],
    workbenchLink: {
      space: 'workbench',
      subView: 'circle',
      root: 7,
    },
  },
  {
    id: 'chord-scale-theory',
    section: 'advanced-theory',
    titleZh: '和弦与音阶对应理论',
    titleEn: 'Chord-Scale Theory',
    taglineZh: '打通“竖向和弦”与“横向音阶”的底层统一逻辑：和弦与音阶本质上是同一组音的两种展开方式。',
    visualType: 'tension-table',
    keyTakeawaysZh: [
      '把任意七声音阶按三度隔音叠置，1-3-5-7 即为和弦骨架，2(9)-4(11)-6(13) 即为上方延伸色彩',
      '所以 Dm7 + E(9) + G(11) + B(13) 展开排成一行，天然就是 D Dorian 多利亚音阶！',
      '即兴法则：先锁定当前和弦的 1-3-5-7 骨架作为强拍落点，再用对应音阶的 9/11/13 串联乐句',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么学了音阶却不会配和弦？因为把它们割裂了',
        bodyZh: '传统自学把和弦和音阶分开背诵。Chord-Scale Theory 揭示：和弦是音阶的“垂直切片”，音阶是和弦的“水平展开”。只要看清当前和弦的 3 音、7 音与特征延伸音，你就能直接推导出最贴合的音阶，无需死记硬背。',
      },
      {
        headingZh: '双层叠加视野训练法',
        bodyZh: '打开 FretLab 工作台「和弦与琶音」的「双层叠加」开关，让和弦内音以大圆前景呈现、音阶经过音以背景呈现——长期这样练琴，你会自然用和弦骨架思考 Solo。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：同调单色彩 vs 按和弦性质匹配调式色彩',
      descriptionZh: '感受 B 版从 ii7（Dorian）→ V7b9（Phrygian Dom/Altered）→ Imaj7（Lydian）的立体和声层次。',
      bpm: 96,
      variantA: {
        titleZh: 'A 版 · 单一自然三和弦框架 (Dm - G - C - C)',
        noteZh: '温和单一，缺乏每小节独立的调式色彩变化',
        bars: [
          { chordSymbol: 'Dm', root: 2, qualityId: 'minor', roman: 'ii', fn: 'subdominant' },
          { chordSymbol: 'G', root: 7, qualityId: 'major', roman: 'V', fn: 'dominant' },
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
          { chordSymbol: 'C', root: 0, qualityId: 'major', roman: 'I', fn: 'tonic' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 调式和声展开 (Dm9[Dorian] - G7b9[Phryg.Dom] - Cmaj9[Lydian])',
        noteZh: '每小节和弦与专属音阶一一对应，色彩立体饱满',
        bars: [
          { chordSymbol: 'Dm9', root: 2, qualityId: 'm9', roman: 'ii9', fn: 'subdominant', highlightZh: 'D Dorian' },
          { chordSymbol: 'G7b9', root: 7, qualityId: '7flat9', roman: 'V7b9', fn: 'dominant', highlightZh: 'G Phryg. Dom' },
          { chordSymbol: 'Cmaj9', root: 0, qualityId: 'maj9', roman: 'Imaj9', fn: 'tonic', highlightZh: 'C Lydian' },
          { chordSymbol: 'Cmaj7', root: 0, qualityId: 'maj7', roman: 'Imaj7', fn: 'tonic', highlightZh: '稳定收束' },
        ],
      },
    },
    relatedAtlasNodeIds: ['scale-diatonic-modes', 'chord-sevenths', 'harmony-progression'],
    relatedLessonIds: ['l3-4', 'l3-1'],
    workbenchLink: {
      space: 'workbench',
      subView: 'chords',
      root: 9,
      chordQualityId: 'm7',
      scaleId: 'dorian',
      overlayScale: true,
    },
  },

  // ================= 4 ELECTRIC GUITAR ARRANGEMENT TOPICS =================
  {
    id: 'dual-guitar-bands',
    section: 'arrangement',
    titleZh: '双吉他频段、把位与声像分工',
    titleEn: 'Dual-Guitar Frequency, Position & Panning',
    taglineZh: '彻底解决两把电吉他叠在一起“打架糊成一团”的痛点：低/高把位错峰、音色互补与左右声像拉开。',
    visualType: 'dual-guitar-bands',
    keyTakeawaysZh: [
      '把位错峰：节奏吉他守 0–5 品低把位强力和弦/根音，第二把吉他移至 7–15 品弹 1–3 弦三和弦分解或双音',
      '音色互补：一把偏温暖中低频双线圈（Humbucker Crunch），另一把偏清亮单线圈（Single-Coil Clean/Sparkle）',
      '声像分工：节奏双轨极左/极右（L 70% / R 70%），主音与人声居中或微偏，避免中频拥挤',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么两把吉他同时弹相同把位会让混音变小声？',
        bodyZh: '电吉他的核心能量集中在 250 Hz – 3.5 kHz。如果两把吉他都在 1–3 品扫相同的开放和弦，彼此的泛音与相位互相掩蔽，不仅丧失颗粒感，还会直接淹没主唱人声。',
      },
      {
        headingZh: '经典双吉他黄金分工模板',
        bodyZh: 'Guitar A（左声道）：低把位 Power Chord 或手掌闷音稳住节奏底座；Guitar B（右声道）：高把位 1–3 弦三和弦转位、sus2/add9 晶莹分解或八度双音勾勒旋律轮廓——合在一起立刻像宽银幕一样宏大！',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：单一低把位重音叠压 vs 低/高把位互补编排色彩',
      descriptionZh: '感受 A 版厚重低频强力底座，与 B 版加入高把位 add9 / sus2 清亮上层织体后的清晰空间感。',
      bpm: 112,
      variantA: {
        titleZh: 'A 版 · 单一低频强力底座 (A5 - F5 - C5 - G5)',
        noteZh: '厚重扎实，但中高频旋律织体留白过多',
        toneMode: 'overdrive',
        bars: [
          { chordSymbol: 'A5', root: 9, qualityId: '5', roman: 'i5', fn: 'tonic' },
          { chordSymbol: 'F5', root: 5, qualityId: '5', roman: 'bVI5', fn: 'subdominant' },
          { chordSymbol: 'C5', root: 0, qualityId: '5', roman: 'bIII5', fn: 'tonic' },
          { chordSymbol: 'G5', root: 7, qualityId: '5', roman: 'bVII5', fn: 'dominant' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 叠入高把位清亮上层织体 (Am9 - Fmaj7 - Cadd9 - Gsus4)',
        noteZh: '第二把吉他高把位补充三/七/九音，整体清晰度倍增',
        toneMode: 'clean',
        bars: [
          { chordSymbol: 'Am9', root: 9, qualityId: 'm9', roman: 'i9', fn: 'tonic', highlightZh: '高把位补充 9 音' },
          { chordSymbol: 'Fmaj7', root: 5, qualityId: 'maj7', roman: 'bVImaj7', fn: 'subdominant', highlightZh: '1-3 弦清亮分解' },
          { chordSymbol: 'Cadd9', root: 0, qualityId: 'add9', roman: 'bIIIadd9', fn: 'tonic', highlightZh: '开放空气感' },
          { chordSymbol: 'Gsus4', root: 7, qualityId: 'sus4', roman: 'bVIIsus4', fn: 'dominant', highlightZh: '悬留推回主和弦' },
        ],
      },
    },
    relatedAtlasNodeIds: ['chord-power-sus', 'chord-triads', 'style-funk-pop'],
    relatedLessonIds: ['l4-3', 'l2-2'],
    workbenchLink: {
      space: 'workbench',
      subView: 'chords',
      root: 0,
      chordQualityId: 'add9',
      overlayScale: false,
    },
  },
  {
    id: 'motif-development',
    section: 'arrangement',
    titleZh: 'Riff 与 Solo 动机发展原则',
    titleEn: 'Riff & Solo Motif Development',
    taglineZh: '把短短 3–4 个音的核心动机通过节奏变奏、模进与问答乐句，演变成让人过耳不忘的标志性 Solo。',
    visualType: 'motif-flow',
    keyTakeawaysZh: [
      '黄金 4 步：提出短动机（A）→ 节奏微调重复（A’）→ 音高模进推高（B）→ 高音区推弦解决（C）',
      '留白与呼吸（Space）：每段乐句后留出 1–2 拍空白，听众才有时间记住你的核心动机',
      '问答结构（Call & Response）：第一句收在悬留音（2/4/5/b7），第二句稳稳落回主和弦根音或三音',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么音符越少、动机越清晰，Solo 反而越高级？',
        bodyZh: '新手即兴容易一口气塞满十六分音符，听完却记不住任何旋律。世界顶级吉他手（David Gilmour、Slash、BB King）往往只抓一个 3 音动机，先在低把位重复建立记忆，再顺着和弦进行向上模进，最后在 15–17 品全音推弦引爆高潮。',
      },
      {
        headingZh: '实用动机变形三板斧',
        bodyZh: '1）节奏位移：同样 3 个音改从反拍起手；2）和声模进：把相同节奏形状平移至下一个和弦的内音；3）尾音反转：第一次收在五音制造提问，第二次收在根音给出圆满回答。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：静态单和弦重复 vs 递进问答和声推动动机高潮',
      descriptionZh: '体会通过和声模进（Am7 → Dm7 → Fmaj7 → E7）托举同一动机逐步推向高潮的编曲张力。',
      bpm: 102,
      variantA: {
        titleZh: 'A 版 · 单一主和弦静态循环 (Am7 - Am7 - Am7 - Am7)',
        noteZh: '缺少和声推力，动机容易显得原地踏步',
        bars: [
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'i7', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'i7', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'i7', fn: 'tonic' },
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'i7', fn: 'tonic' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · 递进问答张力推进 (Am7 - Dm7 - Fmaj7 - E7)',
        noteZh: '动机顺着 i→iv→bVI→V7 步步爬升，第 4 小节 E7 强烈推向高潮',
        bars: [
          { chordSymbol: 'Am7', root: 9, qualityId: 'm7', roman: 'i7', fn: 'tonic', highlightZh: '提出动机 A' },
          { chordSymbol: 'Dm7', root: 2, qualityId: 'm7', roman: 'iv7', fn: 'subdominant', highlightZh: '向上模进 A’' },
          { chordSymbol: 'Fmaj7', root: 5, qualityId: 'maj7', roman: 'bVImaj7', fn: 'subdominant', highlightZh: '情绪蓄力 B' },
          { chordSymbol: 'E7', root: 4, qualityId: '7', roman: 'V7', fn: 'dominant', highlightZh: '高潮爆发解决' },
        ],
      },
    },
    relatedAtlasNodeIds: ['scale-pentatonic-blues', 'harmony-progression', 'style-blues-rock'],
    relatedLessonIds: ['l4-3', 'l3-4'],
    workbenchLink: {
      space: 'workbench',
      subView: 'scales',
      root: 9,
      scaleId: 'minor-blues',
      positionSystem: 'caged',
    },
  },
  {
    id: 'song-dynamics-texture',
    section: 'arrangement',
    titleZh: '歌曲段落动态与织体编排',
    titleEn: 'Song Structure Dynamics & Texture Mapping',
    taglineZh: '像建筑师一样规划 Intro / Verse / Pre-Chorus / Chorus / Bridge / Solo 的能量起伏与音符密度。',
    visualType: 'song-dynamics',
    keyTakeawaysZh: [
      '没有主歌（Verse）的克制收敛，就没有副歌（Chorus）炸开的震撼力！',
      '主歌：单音分解 / 手掌闷音收敛给主唱留白；预副歌：渐强挂留和弦蓄力；副歌：开放全频扫弦释放',
      '桥段（Bridge）引入借用和弦或转调打破听觉惯性，为最终 Solo 与尾副歌推向全曲峰值',
    ],
    explanationBlocks: [
      {
        headingZh: '为什么一首歌从头到尾全失真大扫弦反而没有冲击力？',
        bodyZh: '人耳对音量和能量的感知依赖“对比”。如果 Verse 已经用到 100% 增益和最满密度，进入 Chorus 时你就无牌可打。把主歌压到 35% 能量（清音分解或轻闷音），副歌一脚踩开过载全弦扫击，情绪落差立刻立竿见影。',
      },
      {
        headingZh: '六大段落电吉他织体分工表',
        bodyZh: 'Intro 抛核心 Hook → Verse 极简留白衬托人声 → Pre-Chorus 用 sus4/渐强拨弦拉升张力 → Chorus 宽厚开放和弦 → Bridge 切换新色彩与半拍呼吸 → Solo 登上最高音区收束全曲。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：Verse 克制清音分解 vs Chorus 全能过载释放',
      descriptionZh: '直接听出主歌清音空间留白与副歌高能量过载推动之间的动态落差！',
      bpm: 108,
      variantA: {
        titleZh: 'A 版 · Verse 主歌收敛态（Clean 晶莹留白）',
        noteZh: '能量 35%：柔和清音托底，为主唱叙事留出充足中频空间',
        toneMode: 'clean',
        bars: [
          { chordSymbol: 'Em7', root: 4, qualityId: 'm7', roman: 'vi7', fn: 'tonic' },
          { chordSymbol: 'Cadd9', root: 0, qualityId: 'add9', roman: 'IVadd9', fn: 'subdominant' },
          { chordSymbol: 'G', root: 7, qualityId: 'major', roman: 'I', fn: 'tonic' },
          { chordSymbol: 'Dsus4', root: 2, qualityId: 'sus4', roman: 'Vsus4', fn: 'dominant', highlightZh: '预副歌悬留蓄力' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · Chorus 副歌爆发态（Overdrive 满能量释放）',
        noteZh: '能量 90%：切入电子管过载，强力/开放和弦瞬间推高副歌势能',
        toneMode: 'overdrive',
        bars: [
          { chordSymbol: 'G5', root: 7, qualityId: '5', roman: 'I5', fn: 'tonic', highlightZh: '副歌高能炸开' },
          { chordSymbol: 'D5', root: 2, qualityId: '5', roman: 'V5', fn: 'dominant' },
          { chordSymbol: 'E5', root: 4, qualityId: '5', roman: 'vi5', fn: 'tonic' },
          { chordSymbol: 'C5', root: 0, qualityId: '5', roman: 'IV5', fn: 'subdominant' },
        ],
      },
    },
    relatedAtlasNodeIds: ['harmony-progression', 'style-blues-rock', 'style-funk-pop'],
    relatedLessonIds: ['l4-4'],
    workbenchLink: {
      space: 'workbench',
      subView: 'progression',
      progressionTemplateId: 'pop-axis',
    },
  },
  {
    id: 'tone-and-space-chain',
    section: 'arrangement',
    titleZh: '音色增益分级与空间效果链定位',
    titleEn: 'Gain Staging & Spatial Effects in Arrangement',
    taglineZh: '掌握 Clean / Crunch / High-Gain 清晰度边界，用 Delay 与 Reverb 精准雕塑电吉他在混音中的前后景深。',
    visualType: 'tone-space-stage',
    keyTakeawaysZh: [
      '增益与和弦复杂度成反比：延伸七/九和弦宜用 Clean/微过载，高增益失真留给强力和弦与单音 Riff',
      '混响（Reverb）决定“远近”：干声越多越贴脸（前景），湿声越多越退居后景营造氛围垫底',
      '延迟（Delay）为主音 Solo 增加宽度与绵长延音，同时比大混响更不容易把节奏变糊',
    ],
    explanationBlocks: [
      {
        headingZh: '新手最常踩的“Gain 开太大”陷阱',
        bodyZh: '练琴时独自把 Gain 拧到 100% 觉得很爽，一进编曲混音却发现吉他发虚、没有颗粒感也切不穿鼓组。经典摇滚唱片里的凶猛音色，真实 Gain 往往只有 55%–70%，靠的是扎实的右手拨弦动态与清晰的中频（800Hz–2kHz）咬合！',
      },
      {
        headingZh: '效果链顺序与空间分工',
        bodyZh: '标准工作站顺序：吉他干声 → 过载/失真（WaveShaper）→ 箱体模拟 EQ（削掉 5kHz 以上刺耳毛刺）→ 延迟（Delay）→ 空间混响（Reverb）→ 总线限幅器。主歌分解吉他可加大 Reverb/Delay 退居后景，副歌与 Solo 减少混响湿度让音符站到舞台最前方。',
      },
    ],
    comparison: {
      labelZh: 'A/B 实听对比：通透 Clean 复杂延伸和声 vs 饱满 Overdrive 摇滚推动',
      descriptionZh: '对比同一组进行在清音空间效果与电子管过载箱模下的频段密度与清晰度差异。',
      bpm: 100,
      variantA: {
        titleZh: 'A 版 · Clean 清音空间态（复杂和声晶莹清晰）',
        noteZh: '每个九音与七音泛音分明，适合主歌与 Neo-Soul/Indie 氛围层',
        toneMode: 'clean',
        bars: [
          { chordSymbol: 'Am9', root: 9, qualityId: 'm9', roman: 'i9', fn: 'tonic' },
          { chordSymbol: 'D9', root: 2, qualityId: '9', roman: 'IV9', fn: 'borrowed' },
          { chordSymbol: 'Fmaj7', root: 5, qualityId: 'maj7', roman: 'bVImaj7', fn: 'subdominant' },
          { chordSymbol: 'E7sus4', root: 4, qualityId: '7sus4', roman: 'V7sus4', fn: 'dominant' },
        ],
      },
      variantB: {
        titleZh: 'B 版 · Overdrive 过载冲击态（中频咬合紧致有力）',
        noteZh: '改用精简强力/三和弦配过载箱模，动态凝聚、穿透力极强',
        toneMode: 'overdrive',
        bars: [
          { chordSymbol: 'A5', root: 9, qualityId: '5', roman: 'i5', fn: 'tonic' },
          { chordSymbol: 'D5', root: 2, qualityId: '5', roman: 'IV5', fn: 'subdominant' },
          { chordSymbol: 'F5', root: 5, qualityId: '5', roman: 'bVI5', fn: 'subdominant' },
          { chordSymbol: 'E5', root: 4, qualityId: '5', roman: 'V5', fn: 'dominant' },
        ],
      },
    },
    relatedAtlasNodeIds: ['chord-power-sus', 'style-blues-rock', 'style-metal-fusion'],
    relatedLessonIds: ['l4-4'],
    workbenchLink: {
      space: 'workbench',
      subView: 'scales',
      root: 9,
      scaleId: 'dorian',
      tonePreset: { mode: 'overdrive', gain: 0.58, tone: 0.68, reverb: 0.26, delay: 0.22 },
    },
  },
];

export function getTopicById(id: string): TheoryTopicArticle {
  return THEORY_TOPICS.find((t) => t.id === id) ?? THEORY_TOPICS[0];
}

export function getTopicsBySection(section: TopicSection): TheoryTopicArticle[] {
  return THEORY_TOPICS.filter((t) => t.section === section);
}
