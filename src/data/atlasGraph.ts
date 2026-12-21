import type { DeepLinkPayload } from './deepLink';

export type AtlasDomain =
  | 'pitch-intervals'
  | 'chords-arpeggios'
  | 'scales-modes'
  | 'harmony-circle'
  | 'fretboard-geometry'
  | 'styles-arrangement';

export interface AtlasDomainMeta {
  id: AtlasDomain;
  nameZh: string;
  nameEn: string;
  color: string;
}

export const ATLAS_DOMAINS: readonly AtlasDomainMeta[] = [
  { id: 'pitch-intervals', nameZh: '音高与音程', nameEn: 'Pitch & Intervals', color: '#F43F5E' },
  { id: 'chords-arpeggios', nameZh: '和弦与声部', nameEn: 'Chords & Voicings', color: '#A855F7' },
  { id: 'scales-modes', nameZh: '音阶与调式', nameEn: 'Scales & Modes', color: '#F59E0B' },
  { id: 'harmony-circle', nameZh: '和声与五度圈', nameEn: 'Harmony & Circle', color: '#38BDF8' },
  { id: 'fretboard-geometry', nameZh: '指板几何把位', nameEn: 'Fretboard Geometry', color: '#10B981' },
  { id: 'styles-arrangement', nameZh: '风格与编曲应用', nameEn: 'Styles & Arrangement', color: '#22D3EE' },
];

export interface AtlasNode {
  id: string;
  domain: AtlasDomain;
  tier: 0 | 1 | 2 | 3 | 4; // Deterministic left-to-right column
  lane: number; // Vertical slot within column (strictly unique per tier)
  titleZh: string;
  titleEn: string;
  briefZh: string;
  formulaOrKeyPoints: string[];
  commonPitfallZh: string;
  miniFretboardPreset: {
    tuningId: string;
    root: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
    mode: 'scale' | 'chord';
    scaleId?: string;
    chordQualityId?: string;
  };
  workbenchLink: DeepLinkPayload;
}

export interface AtlasEdge {
  from: string;
  to: string;
  relation: 'prerequisite' | 'derives' | 'applies-to' | 'contrasts';
  labelZh: string;
}

export const ATLAS_NODES: readonly AtlasNode[] = [
  // Tier 0: Foundations
  {
    id: 'pitch-tuning',
    domain: 'pitch-intervals',
    tier: 0,
    lane: 0,
    titleZh: '十二平均律与调弦体系',
    titleEn: '12-TET & Guitar Tunings',
    briefZh: '电吉他每品相差 1 半音，标准 E 调弦呈纯四度排列（3–2 弦为大三度），Drop/开放调弦改变指板几何对称性。',
    formulaOrKeyPoints: ['12 半音 = 1 八度（频率翻倍）', 'Standard E：E2 A2 D3 G3 B3 E4', 'B 弦大三度偏移决定全部跨弦指型'],
    commonPitfallZh: '忽视 3 弦（G）到 2 弦（B）仅差大三度（4 半音），导致跨 2 弦推算音程与八度时错移 1 品。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 4, mode: 'scale', scaleId: 'minor-pentatonic' },
    workbenchLink: { space: 'workbench', subView: 'explorer', tuningId: 'standard-e', root: 4 },
  },
  {
    id: 'intervals-core',
    domain: 'pitch-intervals',
    tier: 0,
    lane: 1,
    titleZh: '音程结构与指板几何',
    titleEn: 'Intervals & Fretboard Shapes',
    briefZh: '音程是衡量两音距离与色彩的通用标尺：三音决定明暗，五音奠定稳定，七音与延伸音带来张力与解决倾向。',
    formulaOrKeyPoints: ['纯五度 = 7 半音（同把位下一弦高 2 品）', '大三度 = 4 半音 / 小三度 = 3 半音', '三全音（6 半音）为和声最高张力核心'],
    commonPitfallZh: '死记绝对品数却不记相对音程，换一个调或改用 Drop D 调弦立刻迷失指板位置。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'ionian' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'ionian', labelMode: 'interval' },
  },
  {
    id: 'enharmonic-spelling',
    domain: 'pitch-intervals',
    tier: 0,
    lane: 2,
    titleZh: '智能等音拼写与调号',
    titleEn: 'Enharmonic Spelling & Keys',
    briefZh: '同一物理品位在不同调性中有唯一规范拼写（如 F# vs Gb），七声音阶必须严格覆盖 C–B 七个不同字母各一次。',
    formulaOrKeyPoints: ['Eb 大调拼作 Eb-F-G-Ab-Bb-C-D', 'D 和声小调含 Bb 与 C#（保留增二度字母步进）', '准确拼写让五线谱与和弦功能一目了然'],
    commonPitfallZh: '把降调音阶的 Bb 写成 A#，导致五线谱同一线间反复出现还原与升号，阅读极度混乱。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 3, mode: 'scale', scaleId: 'ionian' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 3, scaleId: 'ionian', labelMode: 'note' },
  },

  // Tier 1: Core Building Blocks (Chords & Primary Scales)
  {
    id: 'chord-triads',
    domain: 'chords-arpeggios',
    tier: 1,
    lane: 0,
    titleZh: '三和弦构建与转位',
    titleEn: 'Triads & Inversions',
    briefZh: '由根音、三音、五音按三度叠置构成大/小/减/增四类基础三和弦，转位改变低音线条让伴奏更平滑。',
    formulaOrKeyPoints: ['大三：1 - 3 - 5 ｜ 小三：1 - b3 - 5', '减三：1 - b3 - b5 ｜ 增三：1 - 3 - #5', '相邻三根弦上的小三和弦把位是编曲利器'],
    commonPitfallZh: '只会在低把位扫六根弦大横按，忽略 1–3 弦或 2–4 弦清晰轻盈的三和弦把位。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 0, mode: 'chord', chordQualityId: 'major' },
    workbenchLink: { space: 'workbench', subView: 'chords', root: 0, chordQualityId: 'major', overlayScale: false },
  },
  {
    id: 'chord-power-sus',
    domain: 'chords-arpeggios',
    tier: 1,
    lane: 1,
    titleZh: '强力和弦与挂留和弦',
    titleEn: 'Power (5) & Suspended Chords',
    briefZh: '强力和弦省略三音以适配高增益过载失真；sus2/sus4 用二度或四度暂代三音，营造晶莹开放的悬留感。',
    formulaOrKeyPoints: ['Power 5：1 - 5（Drop 调弦单指横按）', 'sus2：1 - 2 - 5 ｜ sus4：1 - 4 - 5', '摇滚/金属失真下大三和弦泛音易打架，强力和弦最干净'],
    commonPitfallZh: '在高增益金属失真下弹完整六弦开放和弦导致低频浑浊糊成一团。',
    miniFretboardPreset: { tuningId: 'drop-d', root: 2, mode: 'chord', chordQualityId: '5' },
    workbenchLink: { space: 'workbench', subView: 'chords', tuningId: 'drop-d', root: 2, chordQualityId: '5', overlayScale: false },
  },
  {
    id: 'scale-pentatonic-blues',
    domain: 'scales-modes',
    tier: 1,
    lane: 2,
    titleZh: '五声与布鲁斯音阶家族',
    titleEn: 'Pentatonic & Blues Family',
    briefZh: '去除自然音阶中易碰撞的半音避免音，构成 5 音安全即兴框架；加入蓝调音（b5/b3）瞬间点燃张力。',
    formulaOrKeyPoints: ['小调五声：1 - b3 - 4 - 5 - b7', '大调五声：1 - 2 - 3 - 5 - 6', '小调布鲁斯：加入 b5 蓝调经过音'],
    commonPitfallZh: '把五声音阶锁死在第 1 把位框内机械上下爬格子，忘记用推弦、休止与根音落点塑造乐句。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'minor-blues' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'minor-blues', positionSystem: 'caged' },
  },
  {
    id: 'scale-diatonic-modes',
    domain: 'scales-modes',
    tier: 1,
    lane: 3,
    titleZh: '自然大小调与七大教会调式',
    titleEn: 'Diatonic & 7 Church Modes',
    briefZh: '同一自然音阶以不同音作主音衍生 7 种明暗色彩，按明暗光谱从最亮 Lydian (#4) 排列至最暗 Locrian (b2/b5)。',
    formulaOrKeyPoints: ['明暗序：Lydian > Ionian > Mixolydian > Dorian > Aeolian > Phrygian > Locrian', 'Dorian 特征音 6 ｜ Lydian 特征音 #4', 'Phrygian 特征音 b2 ｜ Mixolydian 特征音 b7'],
    commonPitfallZh: '把“在 C 大调里从 D 开始弹”误当成 D Dorian——必须有 D 低音持续和声语境才能听出真正调式色彩。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'dorian' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'dorian', positionSystem: 'full' },
  },

  // Tier 2: Intermediate Harmony, Extended Chords & Geometry
  {
    id: 'chord-sevenths',
    domain: 'chords-arpeggios',
    tier: 2,
    lane: 0,
    titleZh: '七和弦家族与导向音',
    titleEn: 'Seventh Chords & Guide Tones',
    briefZh: '在三和弦上再叠三度得到 maj7 / m7 / 7 / m7b5 / dim7，3 音与 7 音组成决定和声性质与解决方向的“导向音骨架”。',
    formulaOrKeyPoints: ['maj7 温暖 ｜ m7 丝滑 ｜ 7 含三全音推力', 'm7b5 小调二级 ｜ dim7 对称减七', 'V7 的 3 音上行、b7 音下行精准解决至 I'],
    commonPitfallZh: '把属七（7）与大七（maj7）混用，破坏和声从张力走向稳定的功能推进。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'chord', chordQualityId: 'm7' },
    workbenchLink: { space: 'workbench', subView: 'chords', root: 9, chordQualityId: 'm7', overlayScale: true },
  },
  {
    id: 'harmony-circle',
    domain: 'harmony-circle',
    tier: 2,
    lane: 1,
    titleZh: '五度圈与近关系调',
    titleEn: 'Circle of Fifths',
    briefZh: '顺时针递增纯五度（加升号）、逆时针递增纯四度（加降号），外圈大调配内圈关系小调，一图纵览调号与转调枢纽。',
    formulaOrKeyPoints: ['相邻左/右扇区即为 IV 下属与 V 属调', '任意连续 3 个扇区内外 6 格涵盖全部顺阶核心和弦', '用于速记调号与规划丝滑近关系转调'],
    commonPitfallZh: '把五度圈当成枯燥背诵表，未将其与顺阶和弦组（I-IV-V-ii-iii-vi）的视觉扇区关联起来。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 7, mode: 'scale', scaleId: 'ionian' },
    workbenchLink: { space: 'workbench', subView: 'circle', root: 7 },
  },
  {
    id: 'harmony-diatonic',
    domain: 'harmony-circle',
    tier: 2,
    lane: 2,
    titleZh: '顺阶和弦与主/下属/属功能',
    titleEn: 'Diatonic Harmony & Functions',
    briefZh: '将音阶各级音向上三度叠置得到 7 个顺阶和弦，分为主功能（稳定）、下属功能（离开）与属功能（强烈回归）。',
    formulaOrKeyPoints: ['大调顺阶：I - ii - iii - IV - V - vi - vii°', '自然小调：i - ii° - bIII - iv - v - bVI - bVII', '和声功能驱动整首歌曲的张力起承转合'],
    commonPitfallZh: '写歌时随机拼凑和弦却不理解 T→S→D→T 的回归推力，导致段落缺乏高潮落点。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 0, mode: 'chord', chordQualityId: 'maj7' },
    workbenchLink: { space: 'workbench', subView: 'progression', root: 0, progressionTemplateId: 'pop-axis' },
  },
  {
    id: 'fretboard-caged',
    domain: 'fretboard-geometry',
    tier: 2,
    lane: 3,
    titleZh: 'CAGED 五把位指板打通',
    titleEn: 'CAGED Fretboard System',
    briefZh: '以开放 C/A/G/E/D 五个基础指型为锚点，将全指板划分为 5 个相邻重叠把位，同步映射和弦、琶音与音阶。',
    formulaOrKeyPoints: ['5 把位首尾相接完整覆盖 12 品八度', '每个把位内部和弦骨架与音阶一一对齐', '开启相邻双把位串联实现全指板横向流动'],
    commonPitfallZh: '只记音阶点阵不记把位内嵌的 CAGED 和弦骨架，即兴时仍然找不到当前和弦的目标落音。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'dorian' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'dorian', positionSystem: 'caged' },
  },
  {
    id: 'scale-minor-variations',
    domain: 'scales-modes',
    tier: 2,
    lane: 4,
    titleZh: '和声小调与旋律小调家族',
    titleEn: 'Harmonic & Melodic Minor',
    briefZh: '将自然小调降七音升高为导音得到和声小调（造就强力 V7）；再升六音消除增二度得到爵士旋律小调母音阶。',
    formulaOrKeyPoints: ['和声小调：1-2-b3-4-5-b6-7（新古典/金属）', '旋律小调：1-2-b3-4-5-6-7（现代爵士）', '派生 Lydian Dominant 与 Altered 属音阶'],
    commonPitfallZh: '在小调全曲机械套用和声小调，忽略其最核心的触发点是在 V7 属和弦解决回 i 和弦的那一小节。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'harmonic-minor' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 9, scaleId: 'harmonic-minor', positionSystem: 'full' },
  },

  // Tier 3: Advanced Voicings, Progressions, 3NPS & Exotic Scales
  {
    id: 'chord-extended',
    domain: 'chords-arpeggios',
    tier: 3,
    lane: 0,
    titleZh: '延伸与变化和弦 (9/11/13/7#9)',
    titleEn: 'Extended & Altered Chords',
    briefZh: '在七和弦之上叠加 9、11、13 色彩音或变化延伸（#9/b9），在电吉他上通常省略五音以保持清晰手感。',
    formulaOrKeyPoints: ['9/m9/maj9 为 Funk 与 Neo-Soul 灵魂', '7#9（Hendrix 和弦）兼具大三与小三张力', '延伸音即上方三和弦色彩叠加'],
    commonPitfallZh: '试图用 6 根手指弹齐 1-3-5-7-9-11-13，忘了电吉他高阶和声的精髓是“省略五音与重复音”。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 4, mode: 'chord', chordQualityId: '7sharp9' },
    workbenchLink: { space: 'workbench', subView: 'chords', root: 4, chordQualityId: '7sharp9', overlayScale: true },
  },
  {
    id: 'chord-shell-drop2',
    domain: 'chords-arpeggios',
    tier: 3,
    lane: 1,
    titleZh: 'Shell 与 Drop-2/Drop-3 声部',
    titleEn: 'Shell, Drop-2 & Drop-3 Voicings',
    briefZh: '专为电吉他人体工学优化的爵士/融合和弦体系：Shell 仅弹 R-3-7；Drop-2/3 将密集四音和弦展开到四根弦实现最小声部移动。',
    formulaOrKeyPoints: ['Shell（3音）：极简通透，给贝斯与主音留出空间', 'Drop-2：相邻 4 弦排列，便于高音旋律和弦化', 'Drop-3：低音弦跳 1 弦，浑厚宽广'],
    commonPitfallZh: '伴奏时一直抱住大横按不放，导致和声沉闷笨重且无法做出流畅高音导向线。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 0, mode: 'chord', chordQualityId: 'maj7' },
    workbenchLink: { space: 'workbench', subView: 'chords', root: 0, chordQualityId: 'maj7', overlayScale: false },
  },
  {
    id: 'harmony-progression',
    domain: 'harmony-circle',
    tier: 3,
    lane: 2,
    titleZh: '和声进行编排与 Solo 选音',
    titleEn: 'Progressions & Target-Note Soloing',
    briefZh: '将和声进行拆分为每个小节的当前和弦内音（前景目标）与背景音阶（过渡），实现“弹进和弦变化”的即兴质变。',
    formulaOrKeyPoints: ['重拍落点优先命中当前和弦的 3 音与 7 音', '12 小节布鲁斯 / ii-V-I / I-V-vi-IV 模板举一反三', '结合 Backing Loop 循环实操建立肌肉记忆'],
    commonPitfallZh: '面对非顺阶和弦（如次属 V7/ii 或借用 bVII）仍一条音阶弹到底，导致关键音打架。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 0, mode: 'chord', chordQualityId: '7' },
    workbenchLink: { space: 'workbench', subView: 'progression', root: 0, progressionTemplateId: 'jazz-2516' },
  },
  {
    id: 'fretboard-3nps',
    domain: 'fretboard-geometry',
    tier: 3,
    lane: 3,
    titleZh: '3NPS 每弦三音速弹体系',
    titleEn: '3-Notes-Per-String System',
    briefZh: '每根弦严格安排 3 个音阶音，构建 7 个对称斜向把位，天生契合交替拨弦、经济拨弦与高流动性连奏（Legato）。',
    formulaOrKeyPoints: ['7 声音阶对应 7 套规律 3NPS 指型', '跨弦拨片方向高度规整，助力高速模进', '可作为 CAGED 纵向把位的横向斜向补充'],
    commonPitfallZh: '手掌过度紧绷硬拉 5 品大跨度，应将左手拇指下移至琴颈中线后方放松手腕打开指距。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 4, mode: 'scale', scaleId: 'phrygian-dominant' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 4, scaleId: 'phrygian-dominant', positionSystem: '3nps' },
  },
  {
    id: 'scale-symmetric-jazz',
    domain: 'scales-modes',
    tier: 3,
    lane: 4,
    titleZh: '对称音阶与 Bebop 进阶',
    titleEn: 'Symmetric & Bebop Scales',
    briefZh: '减音阶（每 3 品循环）与全音阶（每 2 品循环）自带移位对称性；8 音 Bebop 音阶让爵士长线条的和弦内音天然对齐正拍。',
    formulaOrKeyPoints: ['半全减音阶配 7b9/7#9 ｜ 全半减配 dim7', 'Dominant Bebop = Mixolydian + 大七经过音', 'Altered 音阶集齐 b9/#9/b5/#5 极致属张力'],
    commonPitfallZh: '在高张力对称音阶里逗留太久忘记解决，记住“张力越强，解决到目标和弦 3 音越要果断”。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 7, mode: 'scale', scaleId: 'dominant-bebop' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 7, scaleId: 'dominant-bebop', positionSystem: 'full' },
  },
  {
    id: 'scale-exotic-heavy',
    domain: 'scales-modes',
    tier: 3,
    lane: 5,
    titleZh: '异域与重型特色音阶',
    titleEn: 'Exotic & Heavy Scales',
    briefZh: 'Phrygian Dominant、匈牙利小调、日式平调子（Hirajoshi）与双和声大调，用增二度与东方宽音程瞬间塑造高辨识度风格。',
    formulaOrKeyPoints: ['Phrygian Dominant：和声小调第 5 调式（金属/弗拉门戈）', 'Hirajoshi：1-2-b3-5-b6 冷冽东方五声', '搭配低音空弦持续音（Drone）最出彩'],
    commonPitfallZh: '忽视强弱节奏与低音空弦锚点，把特色音阶弹成平淡练习曲。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 4, mode: 'scale', scaleId: 'phrygian-dominant' },
    workbenchLink: { space: 'workbench', subView: 'scales', root: 4, scaleId: 'phrygian-dominant', positionSystem: 'full' },
  },

  // Tier 4: Style Synthesis & Real-World Guitar Application
  {
    id: 'style-blues-rock',
    domain: 'styles-arrangement',
    tier: 4,
    lane: 0,
    titleZh: '布鲁斯与摇滚电吉他语汇',
    titleEn: 'Blues & Rock Vocabulary',
    briefZh: '将五声、布鲁斯、Mixolydian、强力和弦与微/全音推弦融为一体，掌握 12 小节与经典摇滚 Riff 编排。',
    formulaOrKeyPoints: ['大小调五声无缝切换（b3→3 滑推）', 'Drop D / Eb 调弦拓展低频冲击力', '微过载到英伦电子管过载动态控制'],
    commonPitfallZh: '推弦音准不到位（偏低 20–40 cents）或节奏拖拍，远比音阶数量少更影响听感。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'scale', scaleId: 'minor-blues' },
    workbenchLink: { space: 'atlas', atlasTab: 'styles', focusItemId: 'blues' },
  },
  {
    id: 'style-funk-pop',
    domain: 'styles-arrangement',
    tier: 4,
    lane: 1,
    titleZh: 'Funk / Neo-Soul 与独立流行织体',
    titleEn: 'Funk, Neo-Soul & Pop/Indie Textures',
    briefZh: '用清透 Clean 音色、九和弦切音、双音击勾装饰、add9 开放分解与空间延迟混响塑造现代精致吉他编曲。',
    formulaOrKeyPoints: ['高把位精简 Voicing 为贝斯与人声留出频段', '十六分护弦切音打造核心律动', 'Open D / DADGAD 拓展氛围分解共鸣'],
    commonPitfallZh: '清音伴奏力度失控或扫弦范围过大，抢占主唱核心中频。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 9, mode: 'chord', chordQualityId: 'm9' },
    workbenchLink: { space: 'atlas', atlasTab: 'styles', focusItemId: 'funk-neosoul' },
  },
  {
    id: 'style-metal-fusion',
    domain: 'styles-arrangement',
    tier: 4,
    lane: 2,
    titleZh: '重金属与现代爵士融合实战',
    titleEn: 'Metal & Jazz/Fusion Mastery',
    briefZh: '左手 3NPS/琶音扫拨与高阶和声（次属、三全音替代、Lydian Dominant、Shell/Drop-2）的终极融合。',
    formulaOrKeyPoints: ['手掌闷音踏板 + 异域增二度构建紧凑重型 Riff', 'ii-V-I 导向音 + 比波普线条打通现代融合即兴', '精准增益控制决定高阶和声在过载下的清晰度'],
    commonPitfallZh: '片面追求速度或生僻音阶名，忽视和弦解决时机与音色颗粒度控制。',
    miniFretboardPreset: { tuningId: 'standard-e', root: 7, mode: 'scale', scaleId: 'lydian-dominant' },
    workbenchLink: { space: 'atlas', atlasTab: 'styles', focusItemId: 'jazz-fusion' },
  },
];

export const ATLAS_EDGES: readonly AtlasEdge[] = [
  // Tier 0 -> Tier 1
  { from: 'pitch-tuning', to: 'chord-power-sus', relation: 'prerequisite', labelZh: '调弦几何决定强力指型' },
  { from: 'pitch-tuning', to: 'fretboard-caged', relation: 'prerequisite', labelZh: '构建跨弦把位锚点' },
  { from: 'intervals-core', to: 'chord-triads', relation: 'derives', labelZh: '三度叠置构成三和弦' },
  { from: 'intervals-core', to: 'chord-power-sus', relation: 'derives', labelZh: '纯五/二/四度构建' },
  { from: 'intervals-core', to: 'scale-pentatonic-blues', relation: 'derives', labelZh: '筛选协和五音框架' },
  { from: 'intervals-core', to: 'scale-diatonic-modes', relation: 'derives', labelZh: '全半音排列生成七调式' },
  { from: 'enharmonic-spelling', to: 'scale-diatonic-modes', relation: 'prerequisite', labelZh: '规范七字母唯一拼写' },
  { from: 'enharmonic-spelling', to: 'harmony-circle', relation: 'derives', labelZh: '归纳 12 调升降号规律' },

  // Tier 1 -> Tier 2
  { from: 'chord-triads', to: 'chord-sevenths', relation: 'derives', labelZh: '再叠三度升级七和弦' },
  { from: 'chord-triads', to: 'harmony-diatonic', relation: 'applies-to', labelZh: '各级音阶生成顺阶三和弦' },
  { from: 'chord-triads', to: 'fretboard-caged', relation: 'applies-to', labelZh: '开放五指型全指板移动' },
  { from: 'scale-pentatonic-blues', to: 'fretboard-caged', relation: 'applies-to', labelZh: '五把位框线完全重合' },
  { from: 'scale-pentatonic-blues', to: 'style-blues-rock', relation: 'applies-to', labelZh: '布鲁斯摇滚核心语汇' },
  { from: 'scale-diatonic-modes', to: 'harmony-diatonic', relation: 'derives', labelZh: '自然音阶衍生顺阶功能' },
  { from: 'scale-diatonic-modes', to: 'scale-minor-variations', relation: 'derives', labelZh: '升高导音/六音演变' },
  { from: 'scale-diatonic-modes', to: 'fretboard-caged', relation: 'applies-to', labelZh: '纵向五把位展开' },
  { from: 'chord-power-sus', to: 'style-blues-rock', relation: 'applies-to', labelZh: '摇滚失真节奏骨架' },
  { from: 'chord-power-sus', to: 'style-funk-pop', relation: 'applies-to', labelZh: '独立流行开放挂留分解' },

  // Tier 2 -> Tier 3
  { from: 'chord-sevenths', to: 'chord-extended', relation: 'derives', labelZh: '叠加 9/11/13 延伸色彩' },
  { from: 'chord-sevenths', to: 'chord-shell-drop2', relation: 'derives', labelZh: '提取 3-7 骨架与四弦展开' },
  { from: 'chord-sevenths', to: 'harmony-progression', relation: 'applies-to', labelZh: '驱动爵士/布鲁斯和声张力' },
  { from: 'harmony-circle', to: 'harmony-diatonic', relation: 'prerequisite', labelZh: '三扇区速查顺阶和弦组' },
  { from: 'harmony-diatonic', to: 'harmony-progression', relation: 'derives', labelZh: 'T→S→D→T 编排与 Solo 选音' },
  { from: 'fretboard-caged', to: 'fretboard-3nps', relation: 'contrasts', labelZh: '纵向框线 vs 斜向速弹' },
  { from: 'scale-minor-variations', to: 'scale-symmetric-jazz', relation: 'derives', labelZh: '派生现代属和弦张力音阶' },
  { from: 'scale-minor-variations', to: 'scale-exotic-heavy', relation: 'derives', labelZh: '第 5 调式弗里吉亚属' },

  // Tier 3 -> Tier 4
  { from: 'harmony-progression', to: 'style-blues-rock', relation: 'applies-to', labelZh: '12小节与降七级摇滚实战' },
  { from: 'chord-extended', to: 'style-funk-pop', relation: 'applies-to', labelZh: 'Funk 9音与 Neo-Soul 律动' },
  { from: 'harmony-progression', to: 'style-funk-pop', relation: 'applies-to', labelZh: '流行四和弦与多利亚 Vamp' },
  { from: 'chord-shell-drop2', to: 'style-metal-fusion', relation: 'applies-to', labelZh: 'Jazz/Fusion 高阶伴奏' },
  { from: 'fretboard-3nps', to: 'style-metal-fusion', relation: 'applies-to', labelZh: '金属与融合高速连奏' },
  { from: 'scale-symmetric-jazz', to: 'style-metal-fusion', relation: 'applies-to', labelZh: '比波普与变化属音阶即兴' },
  { from: 'scale-exotic-heavy', to: 'style-metal-fusion', relation: 'applies-to', labelZh: '金属异域 Riff 与新古典' },
];
