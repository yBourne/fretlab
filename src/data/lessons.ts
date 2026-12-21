import type { LabelMode, PitchClass } from '../theory';
import type { DeepLinkPayload } from './deepLink';

export type LessonLevel = 'L1' | 'L2' | 'L3' | 'L4';

export interface LessonLevelMeta {
  level: LessonLevel;
  titleZh: string;
  titleEn: string;
  accentHex: string;
  summaryZh: string;
}

export const LESSON_LEVELS: readonly LessonLevelMeta[] = [
  {
    level: 'L1',
    titleZh: 'L1 · 零基础指板与音高入门',
    titleEn: 'Fretboard & Pitch Foundations',
    accentHex: '#38BDF8',
    summaryZh: '认识 6 弦物理构造、十二平均律、自然音阶空弦音位与全指板八度几何。',
  },
  {
    level: 'L2',
    titleZh: 'L2 · 调内和声与把位进阶',
    titleEn: 'Chords, CAGED & Diatonic Harmony',
    accentHex: '#10B981',
    summaryZh: '掌握三和弦/强力和弦构建、五声/布鲁斯 CAGED 五把位与五度圈顺阶功能。',
  },
  {
    level: 'L3',
    titleZh: 'L3 · 调式色彩与即兴选音',
    titleEn: 'Modes, Target Notes & 3NPS',
    accentHex: '#F59E0B',
    summaryZh: '打通七大教会调式明暗光谱、七和弦导向音落点、双层叠加即兴与 3NPS 速弹衔接。',
  },
  {
    level: 'L4',
    titleZh: 'L4 · 进阶和声与电吉他编曲',
    titleEn: 'Advanced Harmony & Arrangement',
    accentHex: '#A855F7',
    summaryZh: '实战次属和弦、三全音替代、调式互换、高阶 Voicing、双吉他分工与歌曲段落编曲。',
  },
];

export interface LessonQuizQuestion {
  id: string;
  questionZh: string;
  options: string[];
  correctIndex: number;
  explanationZh: string;
}

export interface LessonItem {
  id: string;
  level: LessonLevel;
  order: number;
  titleZh: string;
  titleEn: string;
  durationMin: number;
  objectivesZh: string[];
  summaryZh: string;
  keyPointsZh: string[];
  demoFretboard: {
    tuningId: string;
    root: PitchClass;
    mode: 'scale' | 'chord';
    scaleId?: string;
    chordQualityId?: string;
    overlayScale?: boolean;
    labelMode: LabelMode;
    captionZh: string;
  };
  quizzes: LessonQuizQuestion[];
  relatedAtlasNodeIds: string[];
  relatedTopicIds: string[];
  workbenchLink: DeepLinkPayload;
}

export const LESSONS: readonly LessonItem[] = [
  // ===================== L1 (4 Lessons) =====================
  {
    id: 'l1-1',
    level: 'L1',
    order: 1,
    titleZh: '电吉他指板物理结构与标准调弦',
    titleEn: 'Fretboard Anatomy & Standard Tuning',
    durationMin: 6,
    objectivesZh: ['熟记标准 E 调弦 6→1 弦空弦音（E A D G B E）', '理解品记（3/5/7/9/12 双点）与 12 品八度规律'],
    summaryZh: '电吉他 6 根弦从粗到细（6 弦至 1 弦）默认按 E2-A2-D3-G3-B3-E4 定弦。每向右移动 1 品音高上升 1 个半音，第 12 品（双点品记）恰好是空弦高一个八度的同音名。',
    keyPointsZh: [
      '6 弦→5 弦→4 弦→3 弦相邻均为纯四度（5 个半音），唯独 3 弦(G)到 2 弦(B)是大三度（4 个半音）',
      '这就是吉他绝大多数跨弦和弦与音阶指型在遇到 2 弦时必须“向右补偿 1 品”的根本原因',
      'Drop D 仅把 6 弦降全音至 D2，从而让 6-5-4 弦构成极易按响的单指强力和弦',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 4,
      mode: 'scale',
      scaleId: 'minor-pentatonic',
      labelMode: 'note',
      captionZh: '点击下方任意空弦（0品）或 12 品音符，聆听高八度共鸣关系',
    },
    quizzes: [
      {
        id: 'l1-1-q1',
        questionZh: '在标准 E 调弦下，哪两根相邻琴弦之间的音程是大三度（4 半音）而非纯四度（5 半音）？',
        options: ['6 弦与 5 弦', '4 弦与 3 弦', '3 弦与 2 弦', '2 弦与 1 弦'],
        correctIndex: 2,
        explanationZh: '3 弦空弦为 G3，2 弦空弦为 B3，两者相距 4 个半音（大三度），其余相邻弦均相距 5 个半音（纯四度）。',
      },
      {
        id: 'l1-1-q2',
        questionZh: '电吉他第 12 品（双点品记）发出的音与该弦空弦音是什么关系？',
        options: ['纯五度', '高一个纯八度（频率翻倍）', '大三度', '纯四度'],
        correctIndex: 1,
        explanationZh: '十二平均律中 12 个半音构成 1 个纯八度，第 12 品正好位于有效弦长的正中点，振动频率为空弦的 2 倍。',
      },
    ],
    relatedAtlasNodeIds: ['pitch-tuning'],
    relatedTopicIds: [],
    workbenchLink: { space: 'workbench', subView: 'explorer', tuningId: 'standard-e', root: 4, labelMode: 'note' },
  },
  {
    id: 'l1-2',
    level: 'L1',
    order: 2,
    titleZh: '十二平均律、半音全音与等音拼写',
    titleEn: '12-TET, Half/Whole Steps & Enharmonics',
    durationMin: 7,
    objectivesZh: ['区分半音（1 品）与全音（2 品）', '理解 B–C 与 E–F 天然半音以及 F#/Gb 智能等音拼写'],
    summaryZh: '现代电吉他采用十二平均律，将八度等分为 12 个半音。七个自然音名 C D E F G A B 中，唯独 E–F 与 B–C 之间是天然半音（相差 1 品），其余相邻字母间均为全音（相差 2 品）。',
    keyPointsZh: [
      '半音 = 1 品距离（如 E→F、B→C）；全音 = 2 品距离（如 C→D、G→A）',
      '同一物理品位（如 6 弦 2 品）在 G 大调中应拼作 F#，在 Db 大调中则拼作 Gb',
      '七声音阶强制 7 个字母 C–B 各出现一次，避免五线谱记谱混乱',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 0,
      mode: 'scale',
      scaleId: 'ionian',
      labelMode: 'note',
      captionZh: '观察 C 自然大调（无升降号）：E-F 与 B-C 在同一弦上紧挨 1 品',
    },
    quizzes: [
      {
        id: 'l1-2-q1',
        questionZh: '自然音名 C D E F G A B 中，哪两组相邻字母之间是天然半音（指板相差 1 品）？',
        options: ['C-D 与 G-A', 'E-F 与 B-C', 'D-E 与 A-B', 'F-G 与 C-D'],
        correctIndex: 1,
        explanationZh: 'E-F 和 B-C 之间没有黑键/变化音，天然相距 1 个半音（1 品）。',
      },
      {
        id: 'l1-2-q2',
        questionZh: '在 Eb 大调音阶中，为什么不能把第 4 级音拼写成 G# 而必须拼作 Ab？',
        options: ['因为 Ab 声音更高', '因为 G# 在吉他上弹不出来', '因为七声音阶必须让 C–B 七个字母各用一次（已有 G，下一级必用 A）', '只是习惯没有区别'],
        correctIndex: 2,
        explanationZh: 'Eb 大调前三级为 Eb-F-G，第 4 级必须使用字母 A（即 Ab），确保七声音阶字母唯一且调号清晰。',
      },
    ],
    relatedAtlasNodeIds: ['pitch-tuning', 'enharmonic-spelling'],
    relatedTopicIds: [],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 3, scaleId: 'ionian', labelMode: 'note' },
  },
  {
    id: 'l1-3',
    level: 'L1',
    order: 3,
    titleZh: '大调音阶全半音公式与低把位音位记忆',
    titleEn: 'Major Scale Formula & Open Position Notes',
    durationMin: 8,
    objectivesZh: ['牢记大调“全全半全全全半”公式', '熟练定位 6 弦与 5 弦 0–12 品自然音名'],
    summaryZh: '所有西方调性乐理的“度量衡”都是自然大调音阶（Ionian），其相邻音程恒为 全-全-半-全-全-全-半（W-W-H-W-W-W-H）。背熟 6 弦和 5 弦上的自然音名，就能瞬间在全指板定位任意根音。',
    keyPointsZh: [
      '6 弦锚点记忆：0=E、1=F、3=G、5=A、7=B、8=C、10=D、12=E',
      '5 弦锚点记忆：0=A、2=B、3=C、5=D、7=E、8=F、10=G、12=A',
      '先记住 3/5/7/9 品记上的音名，再用半音/全音推算相邻品，速度翻倍',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 7,
      mode: 'scale',
      scaleId: 'ionian',
      labelMode: 'note',
      captionZh: 'G 大调全指板展开：留意 6 弦 3 品（G）与 5 弦 10 品（G）的根音红色方块',
    },
    quizzes: [
      {
        id: 'l1-3-q1',
        questionZh: '自然大调音阶（Ionian）的相邻全半音排列公式是？',
        options: ['全-半-全-全-半-全-全', '全-全-半-全-全-全-半', '全-全-全-半-全-全-半', '半-全-全-全-半-全-全'],
        correctIndex: 1,
        explanationZh: '大调音阶公式为 W-W-H-W-W-W-H（全-全-半-全-全-全-半），第 3-4 级与第 7-8 级之间为半音。',
      },
      {
        id: 'l1-3-q2',
        questionZh: '在标准 E 调弦下，第 5 弦（A 弦）的第 5 品是什么音？',
        options: ['C', 'D', 'E', 'G'],
        correctIndex: 1,
        explanationZh: '5 弦空弦是 A，向上推 5 个半音（纯四度）正好是 D（与 4 弦空弦同高）。',
      },
    ],
    relatedAtlasNodeIds: ['scale-diatonic-modes', 'enharmonic-spelling'],
    relatedTopicIds: [],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 7, scaleId: 'ionian', positionSystem: 'full' },
  },
  {
    id: 'l1-4',
    level: 'L1',
    order: 4,
    titleZh: '音程几何形状与全指板八度定位',
    titleEn: 'Interval Geometry & Octave Shapes',
    durationMin: 8,
    objectivesZh: ['掌握 6→4 弦、5→3 弦、4→2 弦、3→1 弦八度几何形状', '一眼识别纯五度、大/小三度与三全音指板形状'],
    summaryZh: '吉他是一门“几何乐器”。同一音程在不同把位保持完全相同的手指形状（跨过 2 弦时右移 1 品）。掌握八度与五度/三度几何后，你可以瞬间把低音弦的根音映射到高音弦！',
    keyPointsZh: [
      '八度形状：6→4 弦、5→3 弦均“跨 1 弦右移 2 品”；4→2 弦、3→1 弦因 B 弦偏移需“跨 1 弦右移 3 品”',
      '纯五度（7 半音）：高一根弦右移 2 品（强力和弦标志形状）',
      '三全音（6 半音）：高一根弦右移 1 品，极具蓝调与金属张力',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'scale',
      scaleId: 'ionian',
      labelMode: 'interval',
      captionZh: '以音程模式观察 A 大调：R（红）、3（蓝）、5（绿）、7（紫）在全指板的几何规律',
    },
    quizzes: [
      {
        id: 'l1-4-q1',
        questionZh: '从 4 弦 5 品（G3）向 2 弦寻找高八度的 G4，应该按在 2 弦第几品？',
        options: ['2 弦 5 品', '2 弦 7 品', '2 弦 8 品', '2 弦 9 品'],
        correctIndex: 2,
        explanationZh: '跨过 2 弦（B 弦）需要多补偿 1 品，因此 4→2 弦八度为“右移 3 品”：5 + 3 = 8 品（G4）。',
      },
      {
        id: 'l1-4-q2',
        questionZh: '在相邻弦（不含 3→2 弦）上，纯五度（7 半音）的指板几何形状是？',
        options: ['高一弦左移 1 品', '高一弦同品', '高一弦右移 1 品', '高一弦右移 2 品'],
        correctIndex: 3,
        explanationZh: '相邻标准弦差 5 半音，纯五度为 7 半音，7 - 5 = 2，故高一弦右移 2 品。',
      },
    ],
    relatedAtlasNodeIds: ['intervals-core', 'pitch-tuning'],
    relatedTopicIds: [],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'ionian', labelMode: 'interval' },
  },

  // ===================== L2 (4 Lessons) =====================
  {
    id: 'l2-1',
    level: 'L2',
    order: 5,
    titleZh: '大/小/减/增三和弦构建与指板转位',
    titleEn: 'Triad Construction & Inversions',
    durationMin: 9,
    objectivesZh: ['掌握四种三和弦的音程公式', '理解根音转位（斜杠和弦如 C/E）对低音线条的作用'],
    summaryZh: '三和弦由根音（1）、三音（3/b3）和五音（5/b5/#5）构成。三音决定和弦明暗（大调阳光 vs 小调忧郁），五音决定稳定或收缩扩张（减/增）。',
    keyPointsZh: [
      '大三：1-3-5（大三度+小三度）；小三：1-b3-5（小三度+大三度）',
      '减三：1-b3-b5（紧张收缩）；增三：1-3-#5（梦幻悬浮）',
      '斜杠和弦 C/E 表示 C 大三和弦但最低音弹三音 E（第一转位），让贝斯线平顺连接',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 0,
      mode: 'chord',
      chordQualityId: 'major',
      labelMode: 'interval',
      captionZh: '观察 C 大三和弦（1-3-5）在全指板的三音（蓝）与五音（绿）分布',
    },
    quizzes: [
      {
        id: 'l2-1-q1',
        questionZh: '把一个大三和弦（1-3-5）变成小三和弦（1-b3-5），只需改变哪一个音？',
        options: ['根音升半音', '三音降半音', '五音降半音', '五音升半音'],
        correctIndex: 1,
        explanationZh: '大小三和弦的唯一区别在于三音：大三度（4 半音）降半音为小三度（3 半音）。',
      },
      {
        id: 'l2-1-q2',
        questionZh: '和弦符号「C/E」代表什么含义？',
        options: ['先弹 C 再弹 E', 'C 大三和弦，但最低音弹 E（第一转位）', 'C 和弦加 E 延伸音', 'E 小三和弦'],
        correctIndex: 1,
        explanationZh: '斜杠右侧字母代表最低音（Bass Note），C/E 即以三音 E 为低音的 C 大调第一转位和弦。',
      },
    ],
    relatedAtlasNodeIds: ['chord-triads', 'intervals-core'],
    relatedTopicIds: [],
    workbenchLink: { space: 'workbench', subView: 'chords', root: 0, chordQualityId: 'major', overlayScale: false },
  },
  {
    id: 'l2-2',
    level: 'L2',
    order: 6,
    titleZh: '摇滚强力和弦（Power 5）与挂留和弦（Sus）',
    titleEn: 'Power Chords & Suspended Chords',
    durationMin: 8,
    objectivesZh: ['理解强力和弦为何成为高增益失真的最佳拍档', '善用 sus2 / sus4 为流行与独立摇滚增添开放空气感'],
    summaryZh: '强力和弦（如 E5）只保留根音和纯五度，去掉三音后在失真过载下谐波纯净不打架；挂留和弦用大二度（sus2）或纯四度（sus4）暂代三音，制造悬而未决的呼吸感。',
    keyPointsZh: [
      '高增益失真会放大互调失真，三度泛音易浑浊，纯五度（3:2 频率比）极度凝聚有力',
      'Drop D 调弦下，低音 6-5-4 弦同品单指横按就是标准 1-5-8 强力和弦',
      '常见技巧：在副歌前弹 Dsus4 → D，用四度解决至大三度制造情绪落地',
    ],
    demoFretboard: {
      tuningId: 'drop-d',
      root: 2,
      mode: 'chord',
      chordQualityId: '5',
      labelMode: 'interval',
      captionZh: '已切换 Drop D 调弦：观察 0 品、3 品、5 品极简一指强力和弦（R-5）分布',
    },
    quizzes: [
      {
        id: 'l2-2-q1',
        questionZh: '强力和弦（Power Chord，如 A5）由哪两个音程构成？',
        options: ['根音与大三度', '根音与纯四度', '根音与纯五度（可加高八度根音）', '根音与小七度'],
        correctIndex: 2,
        explanationZh: '强力和弦省略三音，仅保留根音（1）与纯五度（5），呈中性粗粝色彩。',
      },
      {
        id: 'l2-2-q2',
        questionZh: 'sus4 挂四和弦是用哪一个音暂时取代了三和弦的三音？',
        options: ['纯四度（4）', '增四度（#4）', '小二度（b2）', '大六度（6）'],
        correctIndex: 0,
        explanationZh: 'sus4 公式为 1-4-5，用纯四度暂时替代三音，产生渴望回归大/小三度的悬留感。',
      },
    ],
    relatedAtlasNodeIds: ['chord-power-sus', 'style-blues-rock'],
    relatedTopicIds: ['dual-guitar-bands', 'tone-and-space-chain'],
    workbenchLink: { space: 'workbench', subView: 'chords', tuningId: 'drop-d', root: 2, chordQualityId: '5', overlayScale: false },
  },
  {
    id: 'l2-3',
    level: 'L2',
    order: 7,
    titleZh: '五声/布鲁斯音阶与 CAGED 五把位打通',
    titleEn: 'Pentatonic/Blues & CAGED System',
    durationMin: 10,
    objectivesZh: ['熟练掌握大小调五声与蓝调音（b5）结构', '理解 CAGED 5 个把位如何无缝拼接覆盖全指板'],
    summaryZh: '五声音阶剔除了自然音阶中最易打架的两个半音，是电吉他即兴最安全的“高速路”。借 CAGED 五指型把整条琴颈划分为 5 个重叠把位，即可彻底摆脱死守第 1 把位的瓶颈。',
    keyPointsZh: [
      '小调五声：1-b3-4-5-b7；加入 b5 蓝调音即得小调布鲁斯音阶',
      '关系大小调共享同一套指板点阵（如 C 大调五声 = A 小调五声，仅根音锚点不同！）',
      '练习诀窍：开启「相邻双把位串联」，用滑音（Slide）连接第 1 与第 2 把位横向移动',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'scale',
      scaleId: 'minor-blues',
      labelMode: 'note',
      captionZh: 'A 小调布鲁斯音阶：注意琥珀金外环标出的 Eb（b5 蓝调音）位置',
    },
    quizzes: [
      {
        id: 'l2-3-q1',
        questionZh: '小调布鲁斯音阶（Minor Blues）是在小调五声音阶基础上加入了哪一个“蓝调音”？',
        options: ['大二音（2）', '降五音（b5）', '大六音（6）', '大七音（7）'],
        correctIndex: 1,
        explanationZh: '小调布鲁斯音阶公式为 1-b3-4-b5-5-b7，降五音（b5）是其标志性蓝调张力来源。',
      },
      {
        id: 'l2-3-q2',
        questionZh: 'C 大调五声音阶与哪一个小调五声音阶共享完全相同的 5 个音？',
        options: ['E 小调五声', 'G 小调五声', 'A 小调五声', 'D 小调五声'],
        correctIndex: 2,
        explanationZh: 'A 是 C 大调的关系小调，两者构成音均为 C-D-E-G-A，仅主音落点不同。',
      },
    ],
    relatedAtlasNodeIds: ['scale-pentatonic-blues', 'fretboard-caged'],
    relatedTopicIds: ['motif-development'],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'minor-blues', positionSystem: 'caged' },
  },
  {
    id: 'l2-4',
    level: 'L2',
    order: 8,
    titleZh: '顺阶和弦功能（T-S-D）与五度圈规律',
    titleEn: 'Diatonic Functions & Circle of Fifths',
    durationMin: 10,
    objectivesZh: ['熟记大调顺阶 7 个和弦性质（I ii iii IV V vi vii°）', '利用五度圈相邻三扇区秒查任意调核心顺阶和弦'],
    summaryZh: '把音阶每个音向上隔音叠置三度就得到顺阶和弦。主功能（T：I/vi/iii）代表稳定回家，下属功能（S：IV/ii）代表离开出发，属功能（D：V/vii°）产生强烈回归张力。',
    keyPointsZh: [
      '大调顺阶口诀：一大、二小、三小、四大、五大、六小、七减',
      '五度圈逆时针一格是下属 IV，顺时针一格是属 V，内圈是关系小调 vi/ii/iii',
      '几乎所有流行、摇滚与爵士经典进行都遵循 T → S → D → T 的张力循环',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 0,
      mode: 'scale',
      scaleId: 'ionian',
      labelMode: 'degree',
      captionZh: '以级数（1–7）查看 C 大调指板，每个级数都能向上三度叠出对应顺阶和弦',
    },
    quizzes: [
      {
        id: 'l2-4-q1',
        questionZh: '在自然大调中，第 II、III、VI 级顺阶三和弦的性质全部是？',
        options: ['大三和弦', '小三和弦', '减三和弦', '增三和弦'],
        correctIndex: 1,
        explanationZh: '自然大调顺阶三和弦为 I(大) - ii(小) - iii(小) - IV(大) - V(大) - vi(小) - vii°(减)。',
      },
      {
        id: 'l2-4-q2',
        questionZh: '在五度圈中，选定 G 大调作为中心时，其左（IV）右（V）相邻的两个大调分别是？',
        options: ['F 大调与 A 大调', 'C 大调与 D 大调', 'D 大调与 E 大调', 'Bb 大调与 C 大调'],
        correctIndex: 1,
        explanationZh: 'G 大调的下属四级是 C，属五级是 D，在五度圈中紧邻 G 的逆时针与顺时针两侧。',
      },
    ],
    relatedAtlasNodeIds: ['harmony-diatonic', 'harmony-circle'],
    relatedTopicIds: ['modulation-techniques'],
    workbenchLink: { space: 'workbench', subView: 'circle', root: 7 },
  },

  // ===================== L3 (4 Lessons) =====================
  {
    id: 'l3-1',
    level: 'L3',
    order: 9,
    titleZh: '七大教会调式与明暗光谱全景',
    titleEn: 'The 7 Church Modes & Brightness Spectrum',
    durationMin: 11,
    objectivesZh: ['掌握七大调式按明暗排序（Lydian → Locrian）', '建立“同主音平行对比”而非“换根音记指型”的真正调式听觉'],
    summaryZh: '真正理解调式的秘诀不是死背“D Dorian 就是 C 大调从 D 弹”，而是固定同一个主音（比如 A），按明暗光谱依次聆听 A Lydian → A Ionian → A Mixolydian → A Dorian → A Aeolian → A Phrygian → A Locrian！',
    keyPointsZh: [
      '从最亮到最暗每步仅降 1 个音：#4→4、7→b7、3→b3、6→b6、2→b2、5→b5',
      '三大亮调式（含大三度）：Lydian、Ionian、Mixolydian',
      '四大暗调式（含小三度）：Dorian、Aeolian、Phrygian、Locrian',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'scale',
      scaleId: 'lydian',
      labelMode: 'interval',
      captionZh: '最明亮教会调式 A Lydian：琥珀金标记的 #4（D#）带来悬浮科幻电影感',
    },
    quizzes: [
      {
        id: 'l3-1-q1',
        questionZh: '在七大教会调式明暗光谱中，最明亮与最暗沉的两个调式分别是？',
        options: ['Ionian 与 Aeolian', 'Lydian 与 Locrian', 'Mixolydian 与 Phrygian', 'Dorian 与 Locrian'],
        correctIndex: 1,
        explanationZh: 'Lydian 含 #4 最明亮；Locrian 同时含 b2、b3、b5、b6、b7 且缺乏纯五度支撑，最为暗沉不稳定。',
      },
      {
        id: 'l3-1-q2',
        questionZh: 'Mixolydian 混合利底亚调式相比自然大调（Ionian），唯独改变了哪一个特征音？',
        options: ['升四音（#4）', '降七音（b7）', '降三音（b3）', '降二音（b2）'],
        correctIndex: 1,
        explanationZh: 'Mixolydian 公式为 1-2-3-4-5-6-b7，比自然大调降低第 7 音，完美适配属七和弦与摇滚 Riff。',
      },
    ],
    relatedAtlasNodeIds: ['scale-diatonic-modes'],
    relatedTopicIds: ['chord-scale-theory'],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'lydian', labelMode: 'interval' },
  },
  {
    id: 'l3-2',
    level: 'L3',
    order: 10,
    titleZh: '多利亚（Dorian）与弗里吉亚（Phrygian）特征音实战',
    titleEn: 'Dorian & Phrygian Characteristic Notes',
    durationMin: 10,
    objectivesZh: ['精准辨析 Dorian（大六度 6）与自然小调（b6）的色彩分野', '掌握 Phrygian（b2）在重金属 Riff 中的压迫感运用'],
    summaryZh: '电吉他最常用的两个小调调式分别是 Dorian 与 Phrygian：前者在大六度（6）注入希望与律动（Funk / Fusion / Santana），后者以小二度（b2）半音压迫奠定重金属与弗拉门戈招牌色彩。',
    keyPointsZh: [
      'A Dorian 特征音是 F#（大六度），对应经典 i7 - IV7（Am7 - D7）Funk/摇滚律动',
      'E Phrygian 特征音是 F（小二度），6 弦 0 品与 1 品的半音反复自带金属杀气',
      '和声小调第 5 调式 Phrygian Dominant 更把 b3 升为大三度，释放浓烈中东与新古典张力',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'scale',
      scaleId: 'dorian',
      labelMode: 'note',
      captionZh: 'A Dorian 多利亚调式：重点聆听并点击琥珀金特征音 F#（大六度）的灵动明亮感',
    },
    quizzes: [
      {
        id: 'l3-2-q1',
        questionZh: 'Dorian 多利亚调式区别于自然小调（Aeolian）的标志性特征音是？',
        options: ['降二音（b2）', '升四音（#4）', '大六音（6）', '大七音（7）'],
        correctIndex: 2,
        explanationZh: '自然小调含 b6，而 Dorian 含大六度（6），使其在小调基调中透出明朗律动感。',
      },
      {
        id: 'l3-2-q2',
        questionZh: '在重金属 E 调 Riff 中，反复交替 6 弦 0 品（E）与 1 品（F）运用的是哪个调式的核心特征音？',
        options: ['Lydian (#4)', 'Phrygian (b2)', 'Mixolydian (b7)', 'Dorian (6)'],
        correctIndex: 1,
        explanationZh: 'F 是 E 的小二度（b2），正是 Phrygian 调式最具压迫感的半音特征音。',
      },
    ],
    relatedAtlasNodeIds: ['scale-diatonic-modes', 'scale-exotic-heavy'],
    relatedTopicIds: ['tensions-avoid-notes'],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'dorian', positionSystem: 'caged' },
  },
  {
    id: 'l3-3',
    level: 'L3',
    order: 11,
    titleZh: '七和弦导向音（3-7 骨架）与琶音落音',
    titleEn: 'Seventh Chord Guide Tones & Arpeggios',
    durationMin: 10,
    objectivesZh: ['熟悉五大七和弦（maj7 / m7 / 7 / m7b5 / dim7）音程结构', '用 3 音与 7 音导向线（Guide Tones）串起清晰有逻辑的即兴'],
    summaryZh: '真正让 Solo 听起来“跟着和弦走”的不是音速，而是强拍落点！在每个小节换和弦的第一拍精准落在当前和弦的 3 音或 7 音（导向音），即便没有伴奏，听众也能听出清晰的声部进行。',
    keyPointsZh: [
      '3 音决定大小调，7 音决定稳定或属解决张力——它们是和弦最具辨识度的骨架',
      'V7 → Imaj7 的灵魂解决：V7 的 b7 音下行半音落入 I 的 3 音，V7 的 3 音上行半音落入 I 的根音',
      '把位内练习七和弦琶音，让指尖肌肉记住每个把位里的蓝色（3音）与紫色（7音）坐标',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'chord',
      chordQualityId: 'm7',
      labelMode: 'interval',
      captionZh: 'Am7 全指板琶音：蓝色 b3（C）与紫色 b7（G）即是最具感染力的目标落音',
    },
    quizzes: [
      {
        id: 'l3-3-q1',
        questionZh: '爵士与现代电吉他中，决定和弦性质与解决倾向的最核心“导向音（Guide Tones）”是？',
        options: ['根音与五音', '三音与七音', '二音与六音', '根音与八度'],
        correctIndex: 1,
        explanationZh: '三音（3/b3）决定明暗，七音（7/b7）决定功能稳定或属张力，两者共同定义和声走向。',
      },
      {
        id: 'l3-3-q2',
        questionZh: '半减七和弦（m7b5）的音程构成公式是？',
        options: ['1 - b3 - b5 - bb7', '1 - b3 - b5 - b7', '1 - b3 - 5 - b7', '1 - 3 - b5 - b7'],
        correctIndex: 1,
        explanationZh: 'm7b5 由减三和弦（1-b3-b5）叠加小七度（b7）构成；若是减七度（bb7）则是全减七和弦 dim7。',
      },
    ],
    relatedAtlasNodeIds: ['chord-sevenths', 'chord-shell-drop2'],
    relatedTopicIds: ['voice-leading-voicings'],
    workbenchLink: { space: 'workbench', subView: 'chords', root: 9, chordQualityId: 'm7', overlayScale: true },
  },
  {
    id: 'l3-4',
    level: 'L3',
    order: 12,
    titleZh: '和弦叠音阶双层视野与 3NPS 跨把位衔接',
    titleEn: 'Chord-Over-Scale Layering & 3NPS Flow',
    durationMin: 11,
    objectivesZh: ['建立前景和弦内音 + 背景音阶的双层即兴思维', '对比 CAGED 纵向把位与 3NPS 斜向速弹体系的适用场景'],
    summaryZh: '当你把目标和弦内音（大圆前景）叠加在背景音阶（柔和圆点）上时，指板不再是一堆无差别的圆点，而是一张带有“主干道与支路”的导航图。搭配 3NPS 每弦三音体系，还能轻松实现流畅跨把位连奏！',
    keyPointsZh: [
      'CAGED 擅长纵向把位锁定和弦骨架（蓝调、摇滚、爵士小把位即兴首选）',
      '3NPS 每弦固定三音，跨弦拨弦规律对称，是金属速弹与现代 Fusion 长线条连奏神器',
      '高手融合法：用 CAGED 锚定当前和弦落点，用 3NPS 斜向飞跃至高把位高潮区',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 9,
      mode: 'chord',
      chordQualityId: 'm7',
      scaleId: 'dorian',
      overlayScale: true,
      labelMode: 'note',
      captionZh: 'Am7（前景大圆）叠加 A Dorian（背景音阶）：一眼看清目标落音与 F# 特征经过音',
    },
    quizzes: [
      {
        id: 'l3-4-q1',
        questionZh: '相比 CAGED 纵向五把位，3NPS（每弦三音）体系最大的演奏优势在于？',
        options: ['只用一根手指就能弹', '跨弦拨弦方向规整对称，极利于高速交替拨弦与斜向连奏', '不需要学习任何音阶', '只能用于 Drop D 调弦'],
        correctIndex: 1,
        explanationZh: '每弦固定 3 个音使交替拨弦（下-上-下 / 上-下-上）与经济拨弦、连奏锤勾弦都高度规律化。',
      },
      {
        id: 'l3-4-q2',
        questionZh: '在 Am7 和弦上开启 A Dorian 双层叠加即兴时，应该如何区分使用和弦内音与非和弦经过音？',
        options: ['全部随机乱弹', '只弹经过音绝不弹和弦内音', '强拍与长时值优先落在 A/C/E/G 内音上，用 B/D/F# 做过渡与色彩装饰', '只弹 6 弦空弦'],
        correctIndex: 2,
        explanationZh: '和弦内音稳固和声语境，音阶经过音与特征音 F# 负责串联线条与制造多利亚色彩。',
      },
    ],
    relatedAtlasNodeIds: ['fretboard-caged', 'fretboard-3nps', 'harmony-progression'],
    relatedTopicIds: ['chord-scale-theory', 'motif-development'],
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'dorian', positionSystem: '3nps' },
  },

  // ===================== L4 (4 Lessons) =====================
  {
    id: 'l4-1',
    level: 'L4',
    order: 13,
    titleZh: '次属和弦推力与三全音替代实战',
    titleEn: 'Secondary Dominants & Tritone Sub',
    durationMin: 12,
    objectivesZh: ['会在常规进行中自然插入 V7/ii、V7/V、V7/vi 次属和弦', '掌握用 bII7 替代 V7 构建半音下行贝斯线'],
    summaryZh: '走出纯顺阶舒适区的第一大武器就是次属和弦与三全音替代。它们用极简的临时变化音（如 A7 的 C#、Db7 的半音低音），把四平八稳的进行变成电影配乐与现代爵士级质感。',
    keyPointsZh: [
      'C 大调常用次属：A7→Dm7 (V7/ii)、D7→G7 (V7/V)、E7→Am7 (V7/vi)',
      '三全音替代：任何属七和弦都可用相距 6 半音的属七替代（G7 ↔ Db7），共享 3-7 三全音',
      '伴奏时用 Shell Voicing 弹 Dm7 → Db7 → Cmaj7，左手仅需向左逐品平滑移动',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 1,
      mode: 'scale',
      scaleId: 'lydian-dominant',
      labelMode: 'note',
      captionZh: 'Db Lydian Dominant（Db7 三全音替代黄金 Solo 音阶）：包含 G7 的全部变化延伸音',
    },
    quizzes: [
      {
        id: 'l4-1-q1',
        questionZh: '在 C 大调中，想要强力推向二级和弦 Dm7，应该在其前方插入哪一个次属和弦（V7/ii）？',
        options: ['F7', 'A7', 'B7', 'Eb7'],
        correctIndex: 1,
        explanationZh: 'D 的纯五度上方属和弦是 A7（含临时导音 C#），强力解决至 Dm7。',
      },
      {
        id: 'l4-1-q2',
        questionZh: 'G7 和弦的三全音替代和弦是哪一个？',
        options: ['C7', 'Bb7', 'Db7', 'E7'],
        correctIndex: 2,
        explanationZh: 'G 与 Db 相距 6 个半音（三全音），且 G7（B-F）与 Db7（F-Cb/B）共享完全相同的三全音核心。',
      },
    ],
    relatedAtlasNodeIds: ['harmony-progression', 'scale-symmetric-jazz'],
    relatedTopicIds: ['secondary-dominants', 'tritone-substitution', 'modulation-techniques'],
    workbenchLink: { space: 'workbench', subView: 'progression', progressionTemplateId: 'jazz-2516' },
  },
  {
    id: 'l4-2',
    level: 'L4',
    order: 14,
    titleZh: '调式互换借用和弦与 Shell / Drop-2 声部',
    titleEn: 'Modal Interchange & High-End Voicings',
    durationMin: 12,
    objectivesZh: ['熟练运用 iv、bVI、bVII 借用和弦为歌曲染色', '掌握 Shell 3-7 与 Drop-2 四弦 Voicing 的清爽声部连接'],
    summaryZh: '将调式互换的情绪色彩与 Shell/Drop-2 高阶指型结合，能让你用一把电吉他同时撑起清澈的律动伴奏与流畅的高音声部线条。',
    keyPointsZh: [
      '流行神级尾奏：F → Fm → C（IV → iv → I），借用同主音小调小四级制造半音温柔收尾',
      'Shell Voicing 仅弹 3 根弦（R-3-7），彻底消除五音浑浊并释放手指做旋律加花',
      'Drop-2 将四音和弦排布于相邻四根弦（如 1-2-3-4 弦），换把平滑且声部清晰',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 0,
      mode: 'chord',
      chordQualityId: 'maj9',
      labelMode: 'interval',
      captionZh: 'Cmaj9 声部骨架：在 1–4 弦探索清晰的 3-7-9 高阶排列',
    },
    quizzes: [
      {
        id: 'l4-2-q1',
        questionZh: '在 C 大调进行「C → F → Fm → C」中，Fm 和弦属于哪一种进阶和声手法？',
        options: ['三全音替代', '调式互换（借用同主音 C 小调的 iv 级）', '半音抬升转调', '全音阶对称和弦'],
        correctIndex: 1,
        explanationZh: 'Fm 借自同主音平行小调（C Natural Minor）的第四级（iv），是最经典的调式互换手法之一。',
      },
      {
        id: 'l4-2-q2',
        questionZh: '爵士与 Neo-Soul 电吉他常用的 Shell Voicing 通常主动省略了七和弦中的哪一个音？',
        options: ['根音', '三音', '纯五音', '七音'],
        correctIndex: 2,
        explanationZh: 'Shell Voicing 仅保留根音 + 三音 + 七音（R-3-7），省去无色彩倾向的纯五音以保证最大通透度。',
      },
    ],
    relatedAtlasNodeIds: ['chord-shell-drop2', 'chord-extended'],
    relatedTopicIds: ['modal-interchange', 'voice-leading-voicings', 'tensions-avoid-notes'],
    workbenchLink: { space: 'workbench', subView: 'chords', root: 0, chordQualityId: 'maj7', overlayScale: false },
  },
  {
    id: 'l4-3',
    level: 'L4',
    order: 15,
    titleZh: '双吉他频段把位分工与 Riff 动机发展',
    titleEn: 'Dual-Guitar Arrangement & Motif Craft',
    durationMin: 11,
    objectivesZh: ['掌握双吉他低/高把位错峰与左右声像分工原则', '学会用短动机变奏、模进与问答写出记忆点极强的 Riff/Solo'],
    summaryZh: '从“单人练琴”迈向“真实乐队与原创编曲”的关键一步：学会给另一把吉他、贝斯和人声让出频段空间，并用简练有呼吸感的动机讲好一个音乐故事。',
    keyPointsZh: [
      '把位错峰：Guitar 1 守低把位强力节奏，Guitar 2 上移至 7–15 品做三和弦分解/双音点缀',
      '动机 4 步法：提出短句 → 节奏微变重复 → 随和声模进爬升 → 高把位长推弦落地',
      '留白是编曲中最昂贵的乐器：主唱唱词时吉他做减法，句尾空档再做呼应加花（Fill）',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 0,
      mode: 'chord',
      chordQualityId: 'add9',
      labelMode: 'note',
      captionZh: 'Cadd9 开放高音织体：极适合作为第二把吉他叠加在节奏吉他之上',
    },
    quizzes: [
      {
        id: 'l4-3-q1',
        questionZh: '在摇滚/流行双吉他编曲中，当第一把吉他已在低把位扫厚重强力和弦时，第二把吉他最合理的分工是？',
        options: ['在完全相同把位叠弹一模一样的低音强力和弦', '移至中高把位（7–15 品）演奏清亮三和弦分解、八度双音或旋律 Hook', '把音量关掉', '把低频 EQ 拉满到 +12dB'],
        correctIndex: 1,
        explanationZh: '高/低把位与音色频段错峰能避免相位与中低频打架，同时撑开立体声场宽度。',
      },
      {
        id: 'l4-3-q2',
        questionZh: '让一段电吉他 Solo 令人过耳不忘的核心写作策略是？',
        options: ['全程不间断弹满最高速十六分音符', '围绕 3–4 个音的清晰短动机进行节奏变奏、和声模进与问答留白', '每拍换一条冷门异域音阶', '绝不重复任何乐句'],
        correctIndex: 1,
        explanationZh: '适度重复建立听觉锚点，再借模进与留白推进情绪，是经典 Solo 的黄金法则。',
      },
    ],
    relatedAtlasNodeIds: ['style-blues-rock', 'style-funk-pop'],
    relatedTopicIds: ['dual-guitar-bands', 'motif-development'],
    workbenchLink: { space: 'atlas', atlasTab: 'encyclopedia', topicId: 'dual-guitar-bands' },
  },
  {
    id: 'l4-4',
    level: 'L4',
    order: 16,
    titleZh: '歌曲段落动态编排与空间效果链实战',
    titleEn: 'Song Dynamics & Effects Chain Positioning',
    durationMin: 12,
    objectivesZh: ['规划 Intro→Verse→Pre-Chorus→Chorus→Bridge→Solo 动态曲线', '合理设置 Clean/Overdrive 增益边界与 Delay/Reverb 空间景深'],
    summaryZh: '最后一课将全部乐理与音色融会贯通：通过合理控制段落能量对比、增益清晰度边界以及延迟/混响的前后景深，把你的电吉他演奏打磨成真正唱片级的完整编曲作品！',
    keyPointsZh: [
      '动态黄金法则：主歌收敛留白（Clean/轻闷音）→ 预副歌悬留渐强 → 副歌开放全频释放',
      '增益越低越适合复杂延伸和弦，增益越高越需精简声部（强力和弦/单音）',
      '干湿比控景深：高湿混响推向后景做氛围垫底，清晰干声 + 短延迟让主音稳居舞台最前方',
    ],
    demoFretboard: {
      tuningId: 'standard-e',
      root: 4,
      mode: 'scale',
      scaleId: 'aeolian',
      labelMode: 'note',
      captionZh: 'E 自然小调全指板：试着用底部音箱条切换 Clean 主歌与 Overdrive 副歌动态对比',
    },
    quizzes: [
      {
        id: 'l4-4-q1',
        questionZh: '在完整歌曲编曲中，为了让副歌（Chorus）进入时产生最震撼的爆发力，主歌（Verse）电吉他通常应该？',
        options: ['把失真和音量开到比副歌更大', '主动收敛音量、增益与音符密度（如清音分解或轻闷音），拉大动态对比', '不断加快 BPM 速度', '取消所有休止符'],
        correctIndex: 1,
        explanationZh: '听觉震撼源自前后对比，主歌的留白克制是副歌释放能量的前提。',
      },
      {
        id: 'l4-4-q2',
        questionZh: '在混音空间定位中，增大哪一项效果器的湿声比例（Wet Mix）最容易让吉他听起来退居舞台后景营造宽阔氛围？',
        options: ['大幅提高失真 Gain', '提高混响（Reverb）湿声比例', '关闭全部效果器', '只提升 200Hz 低频'],
        correctIndex: 1,
        explanationZh: '自然声学中越远的声源反射声（混响）占比越高，提高 Reverb 湿声可将氛围吉他优雅推向后景。',
      },
    ],
    relatedAtlasNodeIds: ['style-metal-fusion', 'style-funk-pop'],
    relatedTopicIds: ['song-dynamics-texture', 'tone-and-space-chain'],
    workbenchLink: { space: 'atlas', atlasTab: 'encyclopedia', topicId: 'song-dynamics-texture' },
  },
];

export function getLessonById(id: string): LessonItem {
  return LESSONS.find((l) => l.id === id) ?? LESSONS[0];
}

export function getLessonsByLevel(level: LessonLevel): LessonItem[] {
  return LESSONS.filter((l) => l.level === level).sort((a, b) => a.order - b.order);
}
