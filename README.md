# FretLab · 电吉他乐理工坊

**FretLab** 是一款面向电吉他学习者、演奏者、编曲创作者与音乐教师的专业级响应式 Web 应用（Dark Studio / DAW 暗黑视觉风格 + 高对比度语义音程色标）。项目以纯 TypeScript 确定性乐理内核与高精度 6 弦 SVG 交互指板为统一底座，贯通「乐理工作台、学习与闯关中心、知识图谱与风格百科」三大空间，实现全站无后端纯前端离线/在线一体化运行。

---

## 核心功能一览

### 1. 空间一 · 乐理工作台（Theory Workbench）
- **6 弦 22/24 品高精度 SVG 指板**：支持 9 种预设调弦（Standard E / Eb / D / Drop D / Drop C# / Drop C / DADGAD / Open G / Open D）与逐弦自定义调弦（C1–G5）、左手翻转、把位聚焦遮罩、同音八度高亮、音名/音程/级数视图切换及智能等音拼写。
- **五大无缝联动子视角**（切换不丢上下文）：
  - **探索指板与反查（Chord Finder）**：自由点按发声标注，实时识别原位、省略五音（No5）与斜杠转位和弦。
  - **音阶与调式**：五大音阶家族 25 条音阶、七大教会调式明暗光谱（Lydian → Locrian）、全指板 / 动态 CAGED 五把位（支持双把位串联）/ 3NPS 每弦三音。
  - **和弦与琶音**：23 类和弦品质、跨任意调弦动态搜索 Standard / CAGED / Power / Shell (3-7) / Drop-2 / Drop-3 指型，支持「前景和弦内音 + 背景音阶」双层叠加对照。
  - **和声进行与伴奏循环**：大调/自然小调/和声小调顺阶三/七和弦推导、6 套经典进行模板与 1–16 小节自定义编排、25ms Lookahead 零漂移三轨伴奏（5 种鼓组律动 + 贝斯 + 电吉他 + Tap Tempo），播放时指板与 TAB/五线谱随小节实时切换和弦内音与推荐 Solo 音阶。
  - **交互式 SVG 五度圈**：外圈大调 + 内圈关系小调 + 调号，点击切调高亮 IV / V / vi 近关系三扇区。
- **同步多谱面与混合电吉他音频引擎**：同步 Guitar TAB（含 `b`/`h`/`p`/`/`/`PM` 技法标注）与吉他标准 `8vb` 高音五线谱；14 档轻量干声 MP3 采样（396 KB）接入 Clean/Overdrive 电子管过载 + 4×12 箱体模拟 EQ + Tone/Reverb/Delay 效果链，离线自动无缝降级至 Karplus-Strong 物理拨弦合成。
- **一键大屏教学演示模式（`P` 键）**：全屏纯净舞台、放大指板、浮动中英乐理摘要卡片、键盘快捷键（`Esc`/`Space`/`←`/`→`/`1`/`2`/`3`/`C`）与讲师临时点选高亮（Spotlight Pin）。

### 2. 空间二 · 学习与闯关中心（Learning & Practice Center）
- **L1–L4 四阶 16 节结构化课程**：每课配学习目标、核心要点、嵌入式可点击发声示范指板、随堂即时判题小测与本地打卡进度持久化。
- **AudioWorklet + YIN 实时收音引擎与 Studio 半音调音器**：覆盖 Drop C `C2 (65.4Hz)` 至 24 品 `E6 (1318.5Hz)` 全音域（精度 `<= ±3 cents`），具备 RMS 噪声门与防八度跳变平滑；支持浏览器麦克风/音频接口实弹收音及零设备「模拟电吉他输入」演示模式。
- **四大专项互动闯关与掌握度看板**：指板音名速认、音程听辨与定位、和弦性质听辨、音阶/调式特征音实弹闯关，自动追踪总/分题型正确率、连胜纪录、最高分与薄弱项智能诊断。

### 3. 空间三 · 知识图谱与风格百科（Theory Atlas & Style Encyclopedia）
- **全景乐理知识图谱与五大权威速查总表**：21 节点 / 33 条有向边的 5 层确定性 DAG 图谱（缩放平移、领域筛选、BFS 上下游链路高亮、易混点与互动迷你指板），配套音程/12 调顺阶/调式光谱/和弦-音阶矩阵/风格五大速查表、`⌘K` 全局中英检索与个人书签收藏夹。
- **五大音阶家族与六大电吉他风格实战馆**：Blues / Rock / Metal / Funk & Neo-Soul / Jazz & Fusion / Pop & Indie 全档案、一键应用风格音色预设及 12 条原创可变速循环示范乐句（`lickPlayer` 实时驱动指板与技法 TAB 游标）。
- **进阶乐理与电吉他编曲百科（11 篇专题）**：7 大进阶和声专题（次属和弦、三全音替代、调式互换、高阶声部进行、张力与避免音、转调、和弦-音阶理论）+ 4 大电吉他编曲专题（双吉他频段把位分工、动机发展、歌曲段落动态曲线、增益与空间效果链定位），均内置真实 **A/B 音频对比试听**与同步示范指板。

### 4. 数据持久化、预设管理与无状态 URL 分享
- 顶部栏「预设与分享」支持自定义调弦/和声进行/音色预设管理（`fretlab:v1:*`）、严格 Schema v1 校验的 JSON 全量备份导入导出（合并/覆盖），以及 `#s=...` 压缩 URL 一键无状态分享与跨设备 100% 还原。

---

## 本地开发与验证

环境要求：Node.js `>= 20` 与 npm `>= 10`。

```bash
# 安装依赖
npm install

# 启动本地开发服务器（默认监听 0.0.0.0:5173）
npm run dev

# 运行全量单元测试（Vitest：8 个测试套件 / 34 条用例）
npm test

# TypeScript 严格类型检查
npm run typecheck

# 生产构建（输出至 dist/，约 1.2 MB）
npm run build

# 本地预览生产包
npm run preview
```

---

## 一键在线部署指南

项目已配置 `base: './'` 并基于 `import.meta.env.BASE_URL` 加载音频采样，**同时原生兼容根路径与子路径（如 `/fretlab/`）静态托管**。

> **HTTPS 提示**：浏览器的 `navigator.mediaDevices.getUserMedia`（麦克风/电吉他音频接口实时收音）在手机端与公网环境下**必须通过 HTTPS 访问**（GitHub Pages、Vercel、Cloudflare Pages、Netlify 均默认提供 HTTPS）。

### 方式一：GitHub Pages（已内置自动化 Workflow）
仓库已包含 `.github/workflows/deploy-pages.yml`，会在每次推送 `main` 时自动执行类型检查、单测、构建并发布：
1. 打开 GitHub 仓库 → **Settings** → **Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 推送到 `main` 分支或在 **Actions** 页面手动触发 `Deploy FretLab to GitHub Pages`，等待约 1 分钟即可通过 `https://<username>.github.io/fretlab/` 访问。

### 方式二：Vercel / Cloudflare Pages / Netlify（零配置）
直接导入本 GitHub 仓库，保持默认预设即可自动部署：
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

---

## 模块架构与能力移植指南

项目采用严格分层的纯前端目录结构，支持按模块抽离复用或直接以整站/子页面嵌入外部系统：

```text
src/
├── theory/                 # 纯 TypeScript 确定性乐理内核（零 DOM / Audio 依赖，可直接复用至 Node/React/Vue/React Native）
│   ├── notes.ts            # PitchClass、MIDI/Hz 换算、智能等音拼写
│   ├── intervals.ts        # 0-11 半音音程与语义角色映射
│   ├── tuning.ts           # 9 种预设 + 自定义逐弦调弦与指板矩阵
│   ├── scales.ts           # 五大家族 25 条音阶与 7 调式明暗光谱
│   ├── positions.ts        # 跨任意调弦的动态 CAGED 与 3NPS 把位切分
│   ├── chords.ts           # 23 类和弦品质、Shell/Drop-2/Drop-3 动态 Voicing 与双层叠加
│   ├── chordFinder.ts      # 指板自由点按和弦反查（原位/省五音/转位）
│   └── harmony.ts          # 顺阶三/七和弦推导、五度圈与 Solo 选音推荐
├── audio/                  # Web Audio API 混合电吉他引擎（采样 + 箱模 DSP + Karplus-Strong 兜底 + Lookahead 伴奏 + 乐句播放器）
├── core/
│   ├── pitch/              # 纯函数 YIN 音高检测、防八度跳变平滑与 AudioWorklet 采集服务
│   ├── drills/             # 4 大专项测验出题与判题引擎
│   ├── atlas/              # 分层有向知识图谱布局/BFS 链路遍历与中英全局搜索索引
│   ├── share/              # 无状态压缩 URL (`#s=...`) 编解码器
│   └── storage/            # 版本化 localStorage 持久化与 JSON Schema 校验器
├── data/                   # 强类型静态知识库（图谱、速查表、6 大风格与 12 条乐句、11 篇进阶/编曲专题、L1-L4 16 课）
├── components/
│   ├── fretboard/          # 可独立复用的高精度 SVG 指板（支持 compact 只读迷你模式与完整交互模式）
│   ├── notation/           # 同步 Guitar TAB 与吉他 8vb 高音五线谱 SVG 组件
│   └── ...                 # 三空间业务视图与大屏演示层
└── store/useAppStore.ts    # Zustand 全局状态中心与统一深链接调度器 (`openDeepLink`)
```

### 快速移植建议
1. **独立复用乐理或音高识别内核**：直接拷贝 `src/theory/` 或 `src/core/pitch/yinDetector.ts`（零外部依赖），即可在其他前端、Electron 或服务端项目中复用全部推导与 YIN 测音能力。
2. **嵌入外部教学平台或博客**：通过静态构建产物部署后，结合压缩 URL 参数（`https://<host>/#s=<token>`）以新标签页或同域 `iframe` 精准载入指定的调弦、音阶、和弦或和声进行场景。
