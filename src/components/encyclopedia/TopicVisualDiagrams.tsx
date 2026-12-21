import React from 'react';
import type { TheoryTopicArticle } from '../../data/advancedTopics';

export const TopicVisualDiagrams: React.FC<{ topic: TheoryTopicArticle }> = ({ topic }) => {
  if (topic.visualType === 'dual-guitar-bands') {
    return (
      <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-sky-300">
            可视化图解 · 双吉他频段、把位与声像（L/R）错峰分工图
          </span>
          <span className="text-[11px] text-slate-400">避免 300Hz–2kHz 中频打架</span>
        </div>
        <svg viewBox="0 0 820 210" className="w-full h-auto block" role="img" aria-label="双吉他频段与把位分工图">
          <rect x={0} y={0} width={820} height={210} rx={10} fill="#0E1522" />
          {/* Frequency Axis Grid */}
          {[
            { x: 60, label: '80 Hz' },
            { x: 210, label: '250 Hz (低中频)' },
            { x: 400, label: '1 kHz (人声核心)' },
            { x: 600, label: '3 kHz (临场咬合)' },
            { x: 760, label: '6 kHz+' },
          ].map((g) => (
            <g key={g.label}>
              <line x1={g.x} y1={22} x2={g.x} y2={176} stroke="rgba(148,163,184,0.14)" strokeDasharray="3 3" />
              <text x={g.x} y={196} textAnchor="middle" fill="#64748B" fontSize={10.5} fontFamily="ui-monospace, monospace">
                {g.label}
              </text>
            </g>
          ))}

          {/* Bass & Kick Zone */}
          <rect x={55} y={136} width={150} height={30} rx={6} fill="rgba(100,116,139,0.22)" stroke="#64748B" />
          <text x={130} y={155} textAnchor="middle" fill="#CBD5E1" fontSize={11} fontWeight={700}>
            Bass + 底鼓专属底座
          </text>

          {/* Guitar 1 Rhythm (Left Pan, Low Frets 0-5) */}
          <rect x={175} y={84} width={285} height={38} rx={8} fill="rgba(244,63,94,0.22)" stroke="#F43F5E" strokeWidth={1.6} />
          <text x={317} y={100} textAnchor="middle" fill="#FFE4E6" fontSize={12} fontWeight={800}>
            Guitar 1 节奏（极左 L70% · 0–5 品低把位）
          </text>
          <text x={317} y={115} textAnchor="middle" fill="#FDA4AF" fontSize={10}>
            双线圈 Crunch / 强力和弦 / 手掌闷音稳住厚度
          </text>

          {/* Vocal Center Window */}
          <rect x={365} y={136} width={160} height={30} rx={6} fill="rgba(245,158,11,0.18)" stroke="#F59E0B" strokeDasharray="4 2" />
          <text x={445} y={155} textAnchor="middle" fill="#FDE68A" fontSize={11} fontWeight={700}>
            主唱人声中心留白区 (C)
          </text>

          {/* Guitar 2 High Texture / Lead (Right Pan, High Frets 7-15) */}
          <rect x={435} y={32} width={330} height={38} rx={8} fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth={1.6} />
          <text x={600} y={48} textAnchor="middle" fill="#E0F2FE" fontSize={12} fontWeight={800}>
            Guitar 2 织体/主音（极右 R70% · 7–15 品高把位）
          </text>
          <text x={600} y={63} textAnchor="middle" fill="#7DD3FC" fontSize={10}>
            单线圈 Clean/Sparkle · 1–3 弦三和弦转位 / add9 分解 / 双音 Hook
          </text>
        </svg>
      </div>
    );
  }

  if (topic.visualType === 'song-dynamics') {
    const sections = [
      { name: 'Intro', zh: '前奏', x: 75, energy: 35, desc: '抛核心 Hook' },
      { name: 'Verse', zh: '主歌', x: 195, energy: 30, desc: '清音/闷音留白' },
      { name: 'Pre-Ch', zh: '预副歌', x: 320, energy: 62, desc: 'sus4 渐强蓄力' },
      { name: 'Chorus', zh: '副歌', x: 450, energy: 88, desc: '过载全弦释放' },
      { name: 'Bridge', zh: '桥段', x: 580, energy: 50, desc: '借用和弦呼吸' },
      { name: 'Solo/Out', zh: '高潮尾声', x: 725, energy: 98, desc: '高把位峰值爆发' },
    ];
    const pts = sections.map((s) => `${s.x},${170 - s.energy * 1.3}`).join(' ');

    return (
      <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-emerald-300">
            可视化图解 · 歌曲六大段落动态能量与织体密度曲线
          </span>
          <span className="text-[11px] text-slate-400">主歌收敛（30%）反衬副歌与 Solo 爆发（90%+）</span>
        </div>
        <svg viewBox="0 0 820 215" className="w-full h-auto block" role="img" aria-label="歌曲段落动态能量曲线">
          <defs>
            <linearGradient id="fl-dyn-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={820} height={215} rx={10} fill="#0E1522" />
          {[25, 50, 75, 100].map((lvl) => {
            const y = 170 - lvl * 1.3;
            return (
              <g key={lvl}>
                <line x1={44} y1={y} x2={790} y2={y} stroke="rgba(148,163,184,0.12)" />
                <text x={36} y={y + 3} textAnchor="end" fill="#64748B" fontSize={9.5} fontFamily="ui-monospace, monospace">
                  {lvl}%
                </text>
              </g>
            );
          })}

          <polygon points={`75,170 ${pts} 725,170`} fill="url(#fl-dyn-fill)" />
          <polyline points={pts} fill="none" stroke="#38BDF8" strokeWidth={3} strokeLinejoin="round" />

          {sections.map((s) => {
            const y = 170 - s.energy * 1.3;
            return (
              <g key={s.name}>
                <circle cx={s.x} cy={y} r={6} fill={s.energy >= 80 ? '#F43F5E' : '#38BDF8'} stroke="#0B0F17" strokeWidth={2} />
                <text x={s.x} y={y - 12} textAnchor="middle" fill="#F8FAFC" fontSize={11} fontWeight={800}>
                  {s.zh} ({s.energy}%)
                </text>
                <text x={s.x} y={189} textAnchor="middle" fill="#CBD5E1" fontSize={10.5} fontWeight={700}>
                  {s.name}
                </text>
                <text x={s.x} y={204} textAnchor="middle" fill="#94A3B8" fontSize={9.5}>
                  {s.desc}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (topic.visualType === 'tone-space-stage') {
    return (
      <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-amber-300">
            可视化图解 · 增益清晰度边界与空间效果前后景深定位
          </span>
          <span className="text-[11px] text-slate-400">Gain 越低越适合延伸和弦 · Reverb 越湿越退向后景</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {[
            {
              title: 'Clean 清音 (Gain 15–35%)',
              depth: '后景氛围 / 宽阔织体',
              color: '#38BDF8',
              chords: 'maj9 / m9 / add9 / sus2 / Drop-2',
              fx: 'Reverb 35–55% + 立体声 Delay 营造空气感',
            },
            {
              title: 'Crunch 微过载 (Gain 40–65%)',
              depth: '中景核心律动',
              color: '#F59E0B',
              chords: '三和弦 / 属七 / 7#9 / 开放摇滚 Riff',
              fx: 'Reverb 20–30% 保持拨片颗粒与动态响应',
            },
            {
              title: 'High-Gain 高增益 (Gain 70–90%)',
              depth: '前景冲击 / 主音穿透',
              color: '#F43F5E',
              chords: '强力和弦 (5) / 单音 Pedal Riff / 3NPS Solo',
              fx: '节奏极干（Reverb <15%）；Solo 加短 Delay 增宽',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-lg bg-[#131A26] border border-slate-700/60 p-3 space-y-1.5"
              style={{ borderTopWidth: 3, borderTopColor: item.color }}
            >
              <div className="text-xs font-extrabold text-white">{item.title}</div>
              <div className="text-[11px] font-semibold" style={{ color: item.color }}>
                定位：{item.depth}
              </div>
              <div className="text-[11px] text-slate-300">
                适配和声：<span className="font-mono text-slate-200">{item.chords}</span>
              </div>
              <div className="text-[11px] text-slate-400">{item.fx}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (topic.visualType === 'motif-flow') {
    const steps = [
      { step: '01 · 提出动机 A', desc: '仅选 3–4 个和弦内音组成鲜明节奏短句', color: '#38BDF8' },
      { step: '02 · 变奏重复 A’', desc: '保留节奏轮廓微调尾音，建立听觉记忆', color: '#10B981' },
      { step: '03 · 模进爬升 B', desc: '顺着和声进行把动机上移高把位蓄力', color: '#F59E0B' },
      { step: '04 · 留白爆发 C', desc: '1–2 拍呼吸后高音全音推弦稳落目标三音', color: '#F43F5E' },
    ];
    return (
      <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5">
        <span className="text-xs font-bold text-sky-300 block">
          可视化图解 · 经典电吉他 Solo / Riff 四步动机演化流
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {steps.map((st) => (
            <div
              key={st.step}
              className="rounded-lg bg-[#131A26] border border-slate-700/60 p-3 space-y-1"
              style={{ borderLeftWidth: 3.5, borderLeftColor: st.color }}
            >
              <div className="text-xs font-extrabold" style={{ color: st.color }}>
                {st.step}
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (topic.visualType === 'tension-table') {
    const rows = [
      { chord: 'Maj7 (I / IV)', tensions: '9, #11, 13', avoid: '纯 4 度（与大三度小二度撞击）', scale: 'Ionian / Lydian' },
      { chord: 'm7 (ii Dorian)', tensions: '9, 11, 13 (6)', avoid: '几乎无避免音（极度百搭！）', scale: 'Dorian' },
      { chord: 'm7 (vi Aeolian)', tensions: '9, 11', avoid: 'b6（与纯五度小二度碰撞）', scale: 'Aeolian' },
      { chord: '7 (V7 属七)', tensions: '9, 13, b9, #9, #11, b13', avoid: '纯 4 度（属七允许全部变化张力！）', scale: 'Mixolydian / Altered' },
    ];
    return (
      <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2.5 overflow-x-auto">
        <span className="text-xs font-bold text-purple-300 block">
          可视化对照表 · 可用延伸张力音（Tensions）与避免音（Avoid Notes）判定速查
        </span>
        <table className="w-full text-left text-xs min-w-[560px]">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-3">和弦性质</th>
              <th className="py-2 pr-3">安全悦耳张力音</th>
              <th className="py-2 pr-3">避免音（慎长停留）</th>
              <th className="py-2">对应音阶</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((r) => (
              <tr key={r.chord}>
                <td className="py-2 pr-3 font-mono font-bold text-white">{r.chord}</td>
                <td className="py-2 pr-3 font-mono text-emerald-300 font-semibold">{r.tensions}</td>
                <td className="py-2 pr-3 text-rose-300">{r.avoid}</td>
                <td className="py-2 text-sky-300">{r.scale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // Default: harmony-diff side-by-side transformation visual
  return (
    <div className="rounded-xl bg-[#0B0F17] border border-slate-700/60 p-4 space-y-2">
      <span className="text-xs font-bold text-sky-300 block">
        可视化结构对照 · 基础原版（A）与进阶处理（B）逐小节演变路径
      </span>
      <div className="grid grid-cols-4 gap-2 text-center">
        {topic.comparison.variantB.bars.map((bBar, idx) => {
          const aBar = topic.comparison.variantA.bars[idx];
          const changed = aBar && (aBar.chordSymbol !== bBar.chordSymbol || aBar.roman !== bBar.roman);
          return (
            <div
              key={idx}
              className={`rounded-lg p-2.5 border ${
                changed
                  ? 'bg-purple-500/12 border-purple-400/45'
                  : 'bg-[#131A26] border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-500 font-mono">第 {idx + 1} 小节</div>
              <div className="text-xs text-slate-400 font-mono mt-0.5 line-through decoration-slate-600">
                {aBar?.chordSymbol}
              </div>
              <div className="text-sm font-extrabold font-mono text-white mt-0.5">
                {bBar.chordSymbol}
              </div>
              <div className="text-[10px] text-amber-300 mt-0.5 truncate">
                {bBar.highlightZh ?? bBar.roman}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
