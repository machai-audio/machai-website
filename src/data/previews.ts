// Live previews of each plugin's editor for the Themes page, drawn in HTML and SVG at the
// editor's own size and coloured entirely by CSS variables, so any theme applies instantly:
// --bg background, --panel, --el elevated, --bd border, --bs border.soft, --tx text,
// --mu text.muted, --ac accent, --as accent.soft, --mo modulation, --me meter.

export interface Preview {
  id: string;
  width: number;
  height: number;
  html: string;
}

// ---- Pieces ---------------------------------------------------------------------------

const f1 = (n: number) => n.toFixed(1);

/** An arc around (cx, cy) from angle a0 to a1, in degrees clockwise from 12 o'clock. */
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const pt = (a: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return `${f1(cx + r * Math.cos(rad))} ${f1(cy + r * Math.sin(rad))}`;
  };
  return `M${pt(a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${pt(a1)}`;
}

/** A knob: `f` is 0–1 round its 270° travel; a bipolar knob fills from the top. */
function knob(label: string, value: string, f: number, o: { c?: string; bi?: boolean; dim?: boolean; size?: number } = {}) {
  const c = o.c ?? 'var(--ac)';
  const s = o.size ?? 34;
  const a = -135 + 270 * f;
  const from = o.bi ? Math.min(0, a) : -135;
  const to = o.bi ? Math.max(0, a) : a;
  const rad = ((a - 90) * Math.PI) / 180;
  return `<div class="k${o.dim ? ' dim' : ''}"><svg viewBox="0 0 40 40" width="${s}" height="${s}">
<path d="${arc(20, 20, 15, -135, 135)}" stroke="var(--el)" stroke-width="4" fill="none" stroke-linecap="round"/>
${to - from > 0.5 ? `<path d="${arc(20, 20, 15, from, to)}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ''}
<circle cx="20" cy="20" r="10" fill="var(--el)"/>
<line x1="${f1(20 + 4 * Math.cos(rad))}" y1="${f1(20 + 4 * Math.sin(rad))}" x2="${f1(20 + 8 * Math.cos(rad))}" y2="${f1(20 + 8 * Math.sin(rad))}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>
</svg><span class="kl">${label}</span><span class="kv">${value}</span></div>`;
}

const dot = (c = 'var(--ac)') => `<i class="dt" style="background:${c}"></i>`;

function panel(title: string, body: string, o: { sub?: string; right?: string; c?: string; cls?: string; style?: string } = {}) {
  return `<section class="p ${o.cls ?? ''}" style="${o.style ?? ''}"><header>${dot(o.c)}<b>${title}</b>${o.sub ? `<span class="mu">${o.sub}</span>` : ''}<span class="sp"></span>${o.right ?? ''}</header>${body}</section>`;
}

const selector = (value: string, w: number) =>
  `<div class="sel" style="width:${w}px"><span>‹</span><span class="sv">${value}</span><span>›</span></div>`;

const seg = (items: string[], on: number, cls = '') =>
  `<div class="seg ${cls}">${items.map((t, i) => `<span class="${i === on ? 'on' : ''}">${t}</span>`).join('')}</div>`;

/** A horizontal meter with its label and value. */
const meter = (label: string, f: number, value: string, c: string, lw = 40) =>
  `<div class="m"><span class="mu" style="width:${lw}px">${label}</span><span class="mt"><i style="width:${f * 100}%;background:${c}"></i></span><span class="mv">${value}</span></div>`;

/** The plugin's header: logo, name, preset selector and IN/OUT meters. */
function header(name: string) {
  return `<div class="hd"><svg class="logo" viewBox="0 0 24 16" width="18" height="12"><path d="M2 14 6 3l5 9 4-9 3 11" stroke="var(--ac)" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>
<b class="nm">${name}</b><span class="mu by">by Machai</span>
<div class="preset"><span>‹</span><span class="pv-name"><span class="mu">Init /</span> Default</span><span>›</span></div>
<span class="io mono mu" style="margin-left:auto">IN</span><span class="mt io-m"><i style="width:88%;background:var(--mu)"></i></span>
<span class="io mono mu">OUT</span><span class="mt io-m"><i style="width:82%;background:var(--me)"></i></span></div>`;
}

const footer = `<div class="ft"><span class="mono" style="color:var(--mo)">Double-click a knob to reset it · Shift-drag for fine control</span><span class="mono mu">Theme: <span class="tx" data-theme-name>Machai</span></span></div>`;

/** A dark well for a graph, with an SVG drawn in a w×h box stretched to fill it. */
const well = (w: number, h: number, svg: string, style = '') =>
  `<div class="well" style="${style}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg></div>`;

const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('');

/** Vertical lines at log-spaced frequencies across a w-wide graph, 20 Hz–20 kHz. */
function freqGrid(w: number, h: number, labels = true) {
  const x = (hz: number) => (Math.log10(hz / 20) / 3) * w;
  let s = '';
  for (const hz of [50, 100, 200, 500, 1000, 2000, 5000, 10000])
    s += `<line x1="${f1(x(hz))}" y1="0" x2="${f1(x(hz))}" y2="${h}" stroke="var(--bs)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  return { s, x, labels };
}

const hline = (y: number, w: number, c = 'var(--bs)') =>
  `<line x1="0" y1="${f1(y)}" x2="${w}" y2="${f1(y)}" stroke="${c}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;

// ---- Phaser ---------------------------------------------------------------------------

function phaser(): Preview {
  const W = 600, H = 250;
  const g = freqGrid(W, H);
  // The notches now, and where the sweep takes them.
  const curve = (shift: number, depth: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      const v = 0.5 + 0.5 * Math.cos(2 * Math.PI * (t * 3.2 + shift));
      const notch = Math.pow(v, 2.2) * depth;
      pts.push([t * W, 50 + notch * 110 + 10 * Math.sin(t * 7)]);
    }
    return pts;
  };
  const now = curve(0.15, 1);
  const swept = curve(0.55, 1.3);
  const graph =
    g.s +
    hline(62, W) + hline(125, W) + hline(187, W) +
    `<path d="${path(now)}L${W} ${H}L0 ${H}Z" fill="var(--ac)" fill-opacity="0.12"/>` +
    `<path d="${path(swept)}" stroke="var(--mo)" stroke-width="1.5" stroke-dasharray="5 4" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(now)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const labels = `<span class="gl" style="left:6px;top:58px">0 dB</span><span class="gl" style="left:6px;top:188px">-24</span>
<span class="gl" style="left:${f1((g.x(100) / W) * 100)}%;bottom:4px">100</span><span class="gl" style="left:${f1((g.x(1000) / W) * 100)}%;bottom:4px">1k</span><span class="gl" style="left:${f1((g.x(10000) / W) * 100)}%;bottom:4px">10k</span>`;

  const LW = 240, LH = 95;
  const sine = (ph: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 80; i++) pts.push([(i / 80) * LW, LH / 2 - 38 * Math.sin(2 * Math.PI * (i / 80) * 1.25 + ph)]);
    return pts;
  };
  const lfo =
    `<path d="${path(sine(Math.PI / 2))}" stroke="var(--mo)" stroke-opacity="0.4" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(sine(0))}" stroke="var(--mo)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;

  const html = `${header('Phaser')}
<div class="bd" style="display:grid;grid-template-columns:653px 1fr;gap:13px"><div class="col">
${panel('Response', `<div class="pb" style="padding:10px"><div class="gw">${well(W, H, graph, 'height:268px')}${labels}</div></div>`, { sub: 'the notches now, and how far the LFO sweeps them', style: 'height:322px;flex:none' })}
${panel('Phaser', `<div class="pb knobs" style="padding:14px 10px">${knob('Center', '800.0 Hz', 0.45)}${knob('Depth', '60%', 0.6)}${knob('Feedback', '+50%', 0.75, { bi: true })}${knob('Spread', '30%', 0.3)}</div>`, { right: `<span class="mu" style="margin-right:10px">Stages</span>${selector('6 stages', 118)}`, style: 'flex:1' })}</div><div class="col">
${panel('LFO', `<div class="pb" style="padding:10px"><div class="gw">${well(LW, LH, lfo, 'height:95px')}<i class="pt" style="left:76%;top:48%"></i><i class="pt" style="left:76%;top:91%"></i></div>
<div class="row" style="margin:11px 0 6px;justify-content:space-between"><span class="mu">Shape</span>${selector('Sine', 140)}</div>
<div class="knobs">${knob('Rate', '0.5 Hz', 0.3, { c: 'var(--mo)' })}${knob('Phase', '90°', 0.25, { c: 'var(--mo)' })}</div></div>`, { c: 'var(--mo)', right: seg(['Hz', 'Sync'], 0, 'mod'), style: 'height:273px;flex:none' })}

${panel('Output', `<div class="pb" style="padding:10px 12px">${meter('In', 0.85, '-8.0', 'var(--mu)', 36)}${meter('Out', 0.82, '-10.5', 'var(--me)', 36)}<div class="knobs" style="margin-top:8px">${knob('Mix', '100%', 1)}${knob('Output', '0.0 dB', 0.5, { bi: true })}</div></div>`, { style: 'flex:1' })}
</div></div>${footer}`;
  return { id: 'phaser', width: 960, height: 560, html };
}

// ---- Sidechain ------------------------------------------------------------------------

function sidechain(): Preview {
  const W = 630, H = 380;
  let grid = '';
  for (let i = 1; i < 16; i++) grid += `<line x1="${f1((i / 16) * W)}" y1="0" x2="${f1((i / 16) * W)}" y2="${H}" stroke="${i % 4 ? 'var(--bs)' : 'var(--bd)'}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  const top = 46;
  const beat = W / 4;
  const pts: [number, number][] = [];
  for (let b = 0; b < 4; b++) {
    const x0 = b * beat;
    pts.push([x0, top], [x0 + 1, H - 6]);
    for (let i = 1; i <= 30; i++) {
      const t = i / 30;
      pts.push([x0 + 1 + t * beat * 0.4, H - 6 - (H - 6 - top) * (1 - Math.pow(1 - t, 3))]);
    }
    pts.push([x0 + beat, top]);
  }
  const first = pts.slice(0, 32);
  const graph =
    grid + hline(top, W) +
    `<path d="${path(pts)}L${W} ${H}L0 ${H}Z" fill="var(--ac)" fill-opacity="0.1"/>` +
    `<path d="${path(pts)}" stroke="var(--ac)" stroke-opacity="0.45" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(first)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<line x1="${f1(beat * 0.33)}" y1="0" x2="${f1(beat * 0.33)}" y2="${H}" stroke="var(--tx)" stroke-opacity="0.5" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  const beats = [0, 1, 2, 3].map((b) => `<i class="pt mo" style="left:${b * 25}%;top:12px"></i>`).join('');
  const handles = [[0.2, 98], [3.2, 41.7], [10.2, 12.1]].map(([x, y]) => `<i class="hd-pt" style="left:${x}%;top:${y}%"></i>`).join('');

  const html = `${header('Sidechain')}
<div class="bd" style="display:grid;grid-template-columns:653px 1fr;gap:13px">
${panel('Shape', `<div class="pb" style="padding:10px;display:flex;flex-direction:column;gap:8px;height:100%"><div class="gw" style="flex:1">${well(W, H, graph, 'height:100%')}${beats}${handles}<span class="gl" style="right:10px;top:22px;color:var(--mo)">every 1/4, in time with the host</span></div>
<div class="row" style="gap:20px">${meter('Input', 0.9, '-6.0', 'var(--mu)', 46)}${meter('Reduction', 0.05, '-2.0', 'var(--mo)', 64)}${meter('Output', 0.88, '-8.0', 'var(--me)', 52)}</div></div>`, { sub: 'drag the points', right: selector('Pump', 148) })}
<div style="display:flex;flex-direction:column;gap:13px">
${panel('Trigger', `<div class="pb" style="padding:10px">${seg(['Tempo', 'MIDI', 'Audio'], 0, 'mod full')}<div class="knobs" style="margin-top:12px">${knob('Length', '1/4', 0.55, { c: 'var(--mo)' })}${knob('Threshold', '-24.0 dB', 0.6, { c: 'var(--mo)', dim: true })}${knob('Output', '0.0 dB', 0.5, { bi: true })}</div></div>`, { c: 'var(--mo)' })}
${panel('Envelope', `<div class="pb" style="padding:10px;display:grid;grid-template-columns:repeat(3,1fr);align-content:center;row-gap:28px;flex:1">${knob('Depth', '-18.0 dB', 0.35)}${knob('Attack', '2 ms', 0.2)}${knob('Hold', '10 ms', 0.3)}${knob('Release', '180 ms', 0.5)}${knob('Curve', '+40%', 0.7, { bi: true })}${knob('Mix', '100%', 1)}</div>`, { style: 'flex:1;display:flex;flex-direction:column' })}
</div></div>${footer}`;
  return { id: 'sidechain', width: 960, height: 560, html };
}

// ---- EQ -------------------------------------------------------------------------------

function eq(): Preview {
  const W = 920, H = 262;
  const g = freqGrid(W, H);
  const mid = 130;
  // A gently falling spectrum with some ragged detail.
  const spec: [number, number][] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i <= 260; i++) {
    const t = i / 260;
    spec.push([t * W, 66 + t * 60 + (rnd() - 0.5) * 16 * (0.4 + t) + 8 * Math.sin(t * 19)]);
  }
  const graph =
    g.s + hline(52, W) + hline(mid, W) + hline(208, W) +
    `<path d="${path(spec)}L${W} ${H}L0 ${H}Z" fill="var(--tx)" fill-opacity="0.04"/>` +
    `<path d="${path(spec)}" stroke="var(--mo)" stroke-width="1.3" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="M0 ${mid}L${W} ${mid}" stroke="var(--ac)" stroke-width="2.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  const bands = [
    [2, 100], [3, 300], [4, 1200], [5, 4000], [6, 10000],
  ]
    .map(([n, hz]) => `<i class="band${n === 4 ? ' on' : ''}" style="left:${f1((g.x(hz) / W) * 100)}%;top:${f1((mid / H) * 100)}%">${n}</i>`)
    .join('');
  const labels = `<span class="gl" style="left:6px;top:42px">+12</span><span class="gl" style="left:6px;top:120px">0</span><span class="gl" style="left:6px;top:198px">-12</span>
<span class="gl" style="left:${f1((g.x(100) / W) * 100)}%;bottom:4px">100</span><span class="gl" style="left:${f1((g.x(1000) / W) * 100)}%;bottom:4px">1k</span><span class="gl" style="left:${f1((g.x(10000) / W) * 100)}%;bottom:4px">10k</span>`;
  const list = [
    ['1', 'Low cut', '30', true], ['2', 'Low shelf', '100'], ['3', 'Bell', '300'], ['4', 'Bell', '1.2k'], ['5', 'Bell', '4.0k'], ['6', 'High shelf', '10k'],
  ]
    .map(([n, t, hz, off]) => `<div class="bl${n === '4' ? ' on' : ''}${off ? ' off' : ''}">${dot(off ? 'var(--el)' : 'var(--ac)')}<span class="n">${n}</span><span>${t}</span><span class="sp"></span><span class="mono">${hz}</span></div>`)
    .join('');
  const html = `${header('EQ')}
<div class="bd" style="display:grid;grid-template-rows:314px 1fr;gap:13px">
${panel('Curve', `<div class="pb" style="padding:10px"><div class="gw">${well(W, H, graph, 'height:262px')}${bands}${labels}</div></div>`, {
    sub: 'drag a point · scroll it for Q · double-click the graph to add a band',
    right: `<span class="leg"><i style="background:var(--mo)"></i>Output</span><span class="leg"><i style="background:var(--el);height:6px"></i>Input</span><span class="vr"></span><span class="mu" style="margin-right:8px">Analyzer</span><span class="tg"><i></i></span>`,
  })}
<section class="p" style="display:grid;grid-template-columns:200px 1fr 90px">
<div class="blist">${list}</div>
<div style="border-left:1px solid var(--bs);border-right:1px solid var(--bs);display:flex;flex-direction:column">
<header>${dot()}<b>Band 4</b><span class="sp"></span><span class="mu" style="margin-right:10px">Type</span>${selector('Bell', 140)}</header>
<div class="knobs" style="flex:1;align-items:center">${knob('Frequency', '1.2 kHz', 0.62)}${knob('Gain', '0.0 dB', 0.5, { bi: true })}${knob('Q', '0.71', 0.3)}</div></div>
<div class="knobs" style="align-items:center">${knob('Output', '0.0 dB', 0.5, { c: 'var(--mo)', bi: true })}</div>
</section></div>${footer}`;
  return { id: 'eq', width: 960, height: 560, html };
}

// ---- Machai ---------------------------------------------------------------------------

function machai(): Preview {
  const oscWave = (kind: 'saw' | 'sine', on: boolean) => {
    const W = 200, H = 60;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      pts.push([t * W, kind === 'saw' ? (t < 0.5 ? 6 : H - 6) : H / 2 - 22 * Math.sin(2 * Math.PI * t * 2)]);
    }
    const ghost = kind === 'saw' ? `<path d="M0 ${H - 6}L${W / 2} 8M${W / 2} ${H - 6}L${W} 8" stroke="var(--mu)" stroke-opacity="0.5" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>` : '';
    return well(W, H, ghost + `<path d="${path(pts)}" stroke="var(--ac)" stroke-opacity="${on ? 1 : 0.55}" stroke-width="1.8" fill="none" vector-effect="non-scaling-stroke"/>`, 'height:60px');
  };
  const osc = (n: number, on: boolean) => {
    const ks = [
      ['Pos', n === 1 ? '67%' : '0%', n === 1 ? 0.67 : 0], ['Level', '75%', 0.75], ['Pan', 'C', 0.5], ['Unison', '1', 0],
      ['Detune', '25%', 0.25], ['Blend', '75%', 0.75], ['Width', '100%', 1], ['Warp', '0%', 0],
    ] as const;
    return panel(`OSC ${n}`, `<div class="pb" style="padding:8px 10px 0">${oscWave(n === 1 ? 'saw' : 'sine', on)}<span class="gl wl">frame ${n === 1 ? 4 : 1} / 4</span>
<div class="kg">${ks.map(([l, v, f]) => knob(l, v, f, { dim: !on, size: 28, bi: l === 'Pan' })).join('')}</div></div>
<div class="osc-ft"><span class="mu">OCT</span> 0 <span class="mu">SEMI</span> 0 st <span class="mu">FINE</span> 0.0 ct<span class="sp"></span>Off</div>`,
      { sub: 'Basic Shapes', c: on ? 'var(--ac)' : 'var(--el)', right: `<span class="mu small" style="margin-right:6px">Import</span><span class="chip">⇢ Filter</span>`, style: 'display:flex;flex-direction:column' });
  };
  const FW = 200, FH = 60;
  const fpts: [number, number][] = [];
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    fpts.push([t * FW, 12 + (t > 0.8 ? Math.pow((t - 0.8) / 0.2, 2) * 18 : 0)]);
  }
  const filter = panel('Filter', `<div class="pb" style="padding:8px 10px">${well(FW, FH, `<path d="${path(fpts)}L${FW} ${FH}L0 ${FH}Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(fpts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`, 'height:60px')}
<div class="knobs" style="margin-top:8px">${knob('Cutoff', '8.0 kHz', 0.8, { size: 28 })}${knob('Res', '10%', 0.1, { size: 28 })}${knob('Drive', '0%', 0, { size: 28 })}${knob('Key', '0%', 0, { size: 28 })}</div></div>
<div class="inputs"><span class="sl">Inputs</span><div class="row" style="gap:6px">${[1, 2, 3].map((n) => `<span class="sw${n === 1 ? ' on' : ''}">${dot(n === 1 ? 'var(--ac)' : 'var(--el)')}OSC ${n}</span>`).join('')}</div></div>`,
    { sub: 'LP 24', right: '<span class="chip tx">Main</span>', style: 'display:flex;flex-direction:column' });

  const EW = 220, EH = 130;
  const env = `<path d="M0 ${EH}L8 8L60 70L130 70L${EW} ${EH}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/><path d="M0 ${EH}L8 8L60 70L130 70L${EW} ${EH}Z" fill="var(--ac)" fill-opacity="0.1"/>`;
  const envPts = [[0, 100], [3.6, 6], [27, 54], [59, 54]].map(([x, y]) => `<i class="hd-pt" style="left:${x}%;top:${y}%"></i>`).join('');
  const tabs = (names: string[], right: string, c = 'var(--ac)') =>
    `<header class="tabs">${names.map((n, i) => `<span class="${i ? '' : 'on'}" style="--c:${c}">${n}</span>`).join('')}<span class="sp"></span>${right}</header>`;
  const envelope = `<section class="p" style="display:flex;flex-direction:column">${tabs(['ENV 1', 'ENV 2', 'ENV 3'], '<span class="mu small">⇢ amp</span>')}
<div class="pb" style="flex:1;display:grid;grid-template-columns:1fr 110px;gap:10px;padding:10px"><div class="gw">${well(EW, EH, env, 'height:100%')}${envPts}</div>
<div class="kg2">${knob('Attack', '0.005 s', 0.1, { size: 28 })}${knob('Decay', '0.600 s', 0.4, { size: 28 })}${knob('Sustain', '70%', 0.7, { size: 28 })}${knob('Release', '0.250 s', 0.3, { size: 28 })}</div></div></section>`;
  const LW = 220, LH = 130;
  const lp: [number, number][] = [];
  for (let i = 0; i <= 100; i++) lp.push([(i / 100) * LW, LH / 2 - 56 * Math.sin(2 * Math.PI * (i / 100) * 2)]);
  const lfo = `<section class="p" style="display:flex;flex-direction:column">${tabs(['LFO 1', 'LFO 2', 'LFO 3', 'LFO 4'], '<span class="small" style="color:var(--mo)">not routed</span>', 'var(--mo)')}
<div class="pb" style="flex:1;display:grid;grid-template-columns:1fr 100px;gap:10px;padding:10px">${well(LW, LH, `<path d="${path(lp)}" stroke="var(--mo)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`, 'height:100%')}
<div><div class="kg2">${knob('Rate', '2.0 Hz', 0.4, { c: 'var(--mo)', size: 28 })}${knob('Shape', 'Sine', 0, { c: 'var(--mo)', size: 28 })}${knob('Phase', '0%', 0, { c: 'var(--mo)', size: 28 })}</div>
<div class="row small" style="gap:6px;margin-top:8px"><span class="mu">Sync</span><span class="chip on">Retrig</span></div></div></div></section>`;
  const channels = `<section class="p" style="display:flex;flex-direction:column"><header><b>FX channels</b></header>
<div class="pb" style="padding:8px 10px;display:flex;flex-direction:column;gap:5px">${[['Main', 'out', 1], ['Bus A', 'Main', 0], ['Bus B', 'Main', 0]].map(([n, to, l]) => `<div class="card">${dot('var(--el)')}<b>${n}</b><span class="mu">→ ${to}</span><span class="mu small">no effects</span><span class="sp"></span><span class="mt" style="width:54px"><i style="width:${l ? 100 : 0}%;background:var(--ac)"></i></span></div>`).join('')}</div>
<div class="macros"><span class="sl">Macros</span><div class="knobs">${[1, 2, 3, 4].map((n) => knob(`Macro ${n}`, '0%', 0, { c: 'var(--mo)', size: 26 })).join('')}</div></div></section>`;

  // Three octaves and a bit of keys, C1–C8 squeezed, with a chord held.
  const whites = 52;
  const held = new Set([28, 30, 32]);
  let keys = '';
  for (let i = 0; i < whites; i++) keys += `<i class="wk${held.has(i) ? ' on' : ''}" style="left:${f1((i / whites) * 100)}%;width:${f1(100 / whites - 0.12)}%">${i % 7 === 0 ? `<span>C${i / 7 + 1}</span>` : ''}</i>`;
  for (let i = 0; i < whites - 1; i++) if (![2, 6].includes(i % 7)) keys += `<i class="bk${i === 29 ? ' on' : ''}" style="left:${f1(((i + 0.68) / whites) * 100)}%;width:${f1(100 / whites * 0.62)}%"></i>`;

  const html = `<div class="mhd"><svg class="logo" viewBox="0 0 24 16" width="16" height="11"><path d="M2 14 6 3l5 9 4-9 3 11" stroke="var(--ac)" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg><b>Machai</b>
<span class="mtab on">Oscillators</span><span class="mtab">FX</span><span class="mtab">Matrix</span><span class="mtab">Global</span>
<div class="preset small-preset"><span>‹</span><span class="pv-name"><span class="mu">Init /</span> Default</span><span>›</span></div>
<span class="mu small" style="margin-left:auto">3 / 16 voices</span><span class="mt" style="width:60px"><i style="width:20%;background:var(--me)"></i></span></div>
<div class="bd" style="display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:302px 1fr;gap:8px;padding:8px">
${osc(1, true)}${osc(2, false)}${osc(3, false)}${filter}
<div style="grid-column:span 4;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">${envelope}${lfo}${channels}</div></div>
<div class="kb">${keys}</div>
<div class="ft"><span class="mono mu">Poly 16 · Glide 0 ms <span style="color:var(--mo);margin-left:10px">Double-click a knob to reset it · Shift-drag for fine control</span></span><span class="mono mu">Theme: <span class="tx" data-theme-name>Machai</span></span></div>`;
  return { id: 'machai', width: 1200, height: 704, html };
}

export const previews: Preview[] = [machai(), phaser(), sidechain(), eq()];
