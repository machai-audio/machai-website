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

/** The plugin's header: logo, name, preset selector and IN/OUT meters, or `readout` in their
 *  place (a MIDI effect shows its notes). */
function header(name: string, readout?: string) {
  const right = readout ?? `<span class="io mono mu" style="margin-left:auto">IN</span><span class="mt io-m"><i style="width:88%;background:var(--mu)"></i></span>
<span class="io mono mu">OUT</span><span class="mt io-m"><i style="width:82%;background:var(--me)"></i></span>`;
  return `<div class="hd"><svg class="logo" viewBox="0 0 24 16" width="18" height="12"><path d="M2 14 6 3l5 9 4-9 3 11" stroke="var(--ac)" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>
<b class="nm">${name}</b><span class="mu by">by Machai</span>
<div class="preset"><span>‹</span><span class="pv-name"><span class="mu">Init /</span> Default</span><span>›</span></div>
${right}</div>`;
}

const footer = `<div class="ft"><span class="mono" style="color:var(--mo)">Double-click a knob to reset it · Shift-drag for fine control</span><span class="mono mu">Theme: <span class="tx" data-theme-name>Machai</span></span></div>`;

/** A dark well for a graph, with an SVG drawn in a w×h box stretched to fill it. */
const well = (w: number, h: number, svg: string, style = '') =>
  `<div class="well" style="${style}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg></div>`;

/** A well that fills its positioned container, whatever the SVG's own proportions. */
const fillWell = (w: number, h: number, svg: string) =>
  `<div class="well" style="position:absolute;inset:0"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${svg}</svg></div>`;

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

// ---- Shared by the new effects --------------------------------------------------------

const toggle = (on: boolean) => `<span class="tg${on ? '' : ' off'}"><i></i></span>`;

/** A low and high cut's curve over a w×h graph: 0 dB at `top`, falling away each side. */
function cutCurve(w: number, h: number, lowHz: number, highHz: number, order: number, top: number, span = 30) {
  const g = freqGrid(w, h, false);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const hz = 20 * Math.pow(1000, i / 120);
    const gain = 1 / Math.sqrt((1 + Math.pow(lowHz / hz, order)) * (1 + Math.pow(hz / highHz, order)));
    const db = Math.max(-span, 20 * Math.log10(gain));
    pts.push([(i / 120) * w, top - (db / span) * (h - top)]);
  }
  return { g, pts };
}

function toneWell(w: number, h: number, lowHz: number, highHz: number, order: number, c: string, style: string) {
  const { g, pts } = cutCurve(w, h, lowHz, highHz, order, h * 0.22);
  const svg = g.s + hline(h * 0.22, w, 'var(--bd)') +
    `<path d="${path(pts)}L${w} ${h}L0 ${h}Z" fill="${c}" fill-opacity="0.14"/>` +
    `<path d="${path(pts)}" stroke="${c}" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const at = (hz: number) => f1((g.x(hz) / w) * 100);
  const y = (hz: number) => f1((pts[Math.round((Math.log10(hz / 20) / 3) * 120)][1] / h) * 100);
  return `<div class="gw" style="${style}">${fillWell(w, h, svg)}<i class="hd-pt" style="left:${at(lowHz)}%;top:${y(lowHz)}%;border-color:${c}"></i><i class="hd-pt" style="left:${at(highHz)}%;top:${y(highHz)}%;border-color:${c}"></i>
<span class="gl" style="left:${at(100)}%;bottom:4px">100</span><span class="gl" style="left:${at(1000)}%;bottom:4px">1k</span><span class="gl" style="left:${at(10000)}%;bottom:4px">10k</span></div>`;
}

const outputPanel = (knobs: string) =>
  panel('Output', `<div class="pb" style="padding:10px 12px 0">${meter('In', 0.85, '-8.0', 'var(--mu)', 30)}${meter('Out', 0.82, '-10.5', 'var(--me)', 30)}</div><div class="knobs" style="padding:10px 0">${knobs}</div>`, { style: 'flex:none' });

// ---- Delay ----------------------------------------------------------------------------

function delay(): Preview {
  const W = 620, H = 260;
  const x = (t: number) => (0.02 + (t / 2.1) * 0.96) * W;
  let svg = '';
  for (const t of [0.5, 1, 1.5, 2]) svg += `<line x1="${f1(x(t))}" y1="0" x2="${f1(x(t))}" y2="${H}" stroke="${t % 1 ? 'var(--bs)' : 'var(--bd)'}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  svg += hline(H / 2, W, 'var(--bd)');
  const wob: [number, number][] = [];
  for (let i = 0; i <= 120; i++) wob.push([(i / 120) * W, H / 2 + 8 * Math.sin(2 * Math.PI * 3 * (i / 120))]);
  svg += `<path d="${path(wob)}" stroke="var(--mo)" stroke-opacity="0.55" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const taps: [number, boolean, number][] = [];
  for (let n = 1; n <= 4; n++) taps.push([0.5 * n, false, Math.pow(0.5, n - 1)], [0.375 * n, true, Math.pow(0.5, n - 1)]);
  const top = (r: boolean, g: number) => (r ? H / 2 + 0.44 * g * H : H / 2 - 0.44 * g * H);
  for (const r of [false, true]) {
    const line = taps.filter((t) => t[1] === r).map(([t, rr, g]) => [x(t), top(rr, g)] as [number, number]);
    svg += `<path d="${path(line)}" stroke="var(--ac)" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="4 4" fill="none" vector-effect="non-scaling-stroke"/>`;
  }
  for (const [t, r, g] of taps) {
    const h = 0.44 * g * H;
    svg += `<rect x="${f1(x(t) - 3)}" y="${f1(r ? H / 2 : H / 2 - h)}" width="6" height="${f1(h)}" rx="2" fill="var(--ac)" fill-opacity="${Math.min(1, Math.max(0.35, g + 0.25))}"/>`;
  }
  const labels = `<span class="gl" style="left:8px;top:6px">L</span><span class="gl" style="left:8px;bottom:4px">R</span>` +
    [0.5, 1, 1.5, 2].map((t) => `<span class="gl" style="left:calc(${f1((x(t) / W) * 100)}% + 4px);bottom:4px">${t < 1 ? '500 ms' : `${t} s`}</span>`).join('') +
    `<span class="gl" style="right:10px;top:8px;color:var(--mo)">L every 1/4 · R every 1/8., in time with the host</span>`;
  const html = `${header('Delay')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Echoes', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'every repeat, left above and right below', right: selector('Stereo', 128), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Delay', `<div class="knobs" style="padding:12px 0">${knob('Time L', '1/4', 0.55)}${knob('Time R', '1/8.', 0.45)}${knob('Feedback', '55%', 0.55)}${knob('Wow', '10%', 0.1, { c: 'var(--mo)' })}${knob('Mix', '35%', 0.35)}</div>`, { right: `${seg(['ms', 'Sync'], 1)}<span class="mu" style="margin:0 8px 0 6px">Link</span>${toggle(false)}`, style: 'flex:none' })}
</div><div class="col">
${panel('Tone', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0">${toneWell(250, 120, 200, 6000, 2, 'var(--ac)', 'flex:1')}</div><div class="knobs" style="padding:10px 0">${knob('Low cut', '200.0 Hz', 0.4)}${knob('High cut', '6.0 kHz', 0.55)}${knob('Drive', '0%', 0)}</div>`, { sub: 'of the repeats', style: 'flex:1;display:flex;flex-direction:column' })}
${outputPanel(knob('Duck', '0%', 0, { c: 'var(--mo)' }) + knob('Width', '100%', 1) + knob('Output', '0.0 dB', 0.67))}
</div></div>${footer}`;
  return { id: 'delay', width: 960, height: 560, html };
}

// ---- Reverb ---------------------------------------------------------------------------

function reverb(): Preview {
  const W = 620, H = 260;
  const win = 2.9;
  const x = (t: number) => (t / win) * W;
  const y = (db: number) => H - Math.max(0, (db + 66) / 66) * 0.92 * H;
  let svg = '';
  for (const t of [0.5, 1, 1.5, 2, 2.5]) svg += `<line x1="${f1(x(t))}" y1="0" x2="${f1(x(t))}" y2="${H}" stroke="${t % 1 ? 'var(--bs)' : 'var(--bd)'}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  svg += hline(y(-20), W) + hline(y(-40), W);
  let seed = 3;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const start = 0.043;
  const tail: [number, number][] = [];
  for (let i = 0; i <= 200; i++) {
    const t = start + (win - start) * (i / 200);
    const db = -8 - (60 * (t - start)) / 2.4 + (rnd() - 0.5) * 5;
    if (db < -66) break;
    tail.push([x(t), y(db)]);
  }
  svg += `<path d="${path(tail)}L${f1(tail[tail.length - 1][0])} ${H}L0 ${H}Z" fill="var(--ac)" fill-opacity="0.18"/><path d="${path(tail)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<path d="M${f1(x(start))} ${f1(y(-8))}L${f1(x(start + 1.15))} ${f1(y(-66))}" stroke="var(--mo)" stroke-opacity="0.8" stroke-width="1.5" stroke-dasharray="5 4" fill="none" vector-effect="non-scaling-stroke"/>`;
  for (let i = 0; i < 10; i++) {
    const t = 0.04 + [3.1, 7.9, 11.3, 17.2, 23.9, 29.7, 37.4, 44.1, 52.8, 61.9][i] * 0.00124;
    svg += `<line x1="${f1(x(t))}" y1="${f1(y(-4.4 - 1.3 * i))}" x2="${f1(x(t))}" y2="${H}" stroke="var(--mo)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
  }
  svg += `<line x1="${f1(x(start + 2.4))}" y1="0" x2="${f1(x(start + 2.4))}" y2="${H}" stroke="var(--ac)" stroke-opacity="0.6" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  const labels = [0.5, 1, 1.5, 2, 2.5].map((t) => `<span class="gl" style="left:calc(${f1((x(t) / W) * 100)}% + 4px);bottom:4px">${t < 1 ? '500 ms' : `${t} s`}</span>`).join('') +
    `<span class="gl" style="right:6px;top:calc(${f1((y(0) / H) * 100)}% + 2px)">0 dB</span><span class="gl" style="right:6px;top:calc(${f1((y(-20) / H) * 100)}% + 2px)">−20</span><span class="gl" style="right:6px;top:calc(${f1((y(-40) / H) * 100)}% + 2px)">−40</span>` +
    `<span class="gl" style="left:22px;top:6px;color:var(--mo);background:var(--bg);padding:0 4px">early reflections, after a 40 ms pre-delay</span>` +
    `<span class="gl" style="right:calc(${f1(100 - (x(start + 2.4) / W) * 100)}% + 6px);top:24px;color:var(--ac)">fades in 2.4 s</span>` +
    `<span class="gl" style="left:calc(${f1((x(0.45) / W) * 100)}% + 6px);top:${f1((y(-8 - 60 * 0.41 / 1.15) / H) * 100)}%;color:var(--mo);background:var(--bg);padding:0 4px">highs fade sooner</span>`;
  const { g, pts } = cutCurve(250, 120, 120, 9000, 4, 120 * 0.22);
  const damp = pts.map(([px, py], i) => {
    const hz = 20 * Math.pow(1000, i / 120);
    const extra = -10 * Math.log10(1 + Math.pow(hz / 7700, 2));
    return [px, py - (extra / 30) * (120 - 120 * 0.22)] as [number, number];
  });
  const tone = g.s + hline(120 * 0.22, 250, 'var(--bd)') +
    `<path d="${path(damp)}" stroke="var(--mo)" stroke-opacity="0.8" stroke-width="1.5" stroke-dasharray="4 4" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(pts)}L250 120L0 120Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(pts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const at = (hz: number) => f1((g.x(hz) / 250) * 100);
  const html = `${header('Reverb')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Decay', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'early reflections, then the tail', right: selector('Hall', 120), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Space', `<div class="knobs" style="padding:12px 0">${knob('Size', '70%', 0.7)}${knob('Decay', '2.40 s', 0.45)}${knob('Pre-delay', '40 ms', 0.3)}${knob('Diffusion', '80%', 0.8)}${knob('Motion', '15%', 0.15, { c: 'var(--mo)' })}</div>`, { right: `<span class="mu" style="margin-right:8px">Freeze</span>${toggle(false)}`, style: 'flex:none' })}
</div><div class="col">
${panel('Tone', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(250, 120, tone)}<i class="hd-pt" style="left:${at(120)}%;top:${f1(((pts[Math.round((Math.log10(6) / 3) * 120)][1]) / 120) * 100)}%"></i><i class="hd-pt" style="left:${at(9000)}%;top:${f1(((pts[Math.round((Math.log10(450) / 3) * 120)][1]) / 120) * 100)}%"></i><span class="gl" style="left:${at(100)}%;bottom:4px">100</span><span class="gl" style="left:${at(1000)}%;bottom:4px">1k</span><span class="gl" style="left:${at(10000)}%;bottom:4px">10k</span></div></div><div class="knobs" style="padding:10px 0">${knob('Low cut', '120.0 Hz', 0.3)}${knob('High cut', '9.0 kHz', 0.72)}${knob('Damping', '45%', 0.45, { c: 'var(--mo)' })}</div>`, { sub: 'of the tail', style: 'flex:1;display:flex;flex-direction:column' })}
${outputPanel(knob('Width', '100%', 1) + knob('Mix', '30%', 0.3) + knob('Output', '0.0 dB', 0.67))}
</div></div>${footer}`;
  return { id: 'reverb', width: 960, height: 560, html };
}

// ---- Gate -----------------------------------------------------------------------------

function gate(): Preview {
  const W = 620, H = 260;
  const y = (db: number) => (Math.min(0, Math.max(-80, db)) / -80) * H;
  let seed = 5;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const key: [number, number][] = [], out: [number, number][] = [];
  const spans: [number, number][] = [];
  let open = false, from = 0, gain = -60, hold = 0;
  for (let i = 0; i <= 320; i++) {
    const t = i / 320;
    const beat = (t * 6.4) % 1, loud = Math.floor(t * 6.4) % 2 === 0;
    let db = -50 + (rnd() - 0.5) * 4;
    if (t * 6.4 >= 0.6) db = Math.max(db, (loud ? -5 : -34) - beat * 75 + (rnd() - 0.5) * 2);
    if (db > -32) { open = open || ((from = t), true); hold = 4; }
    else if (db < -38) { if (hold-- <= 0 && open) { open = false; spans.push([from, t]); } }
    gain += ((open ? 0 : -60) - gain) * (open ? 0.9 : 0.25);
    key.push([t * W, y(db)]);
    out.push([t * W, y(db + gain)]);
  }
  if (open) spans.push([from, 1]);
  let svg = hline(y(-24), W) + hline(y(-48), W) + hline(y(-72), W);
  for (const [a, b] of spans) svg += `<rect x="${f1(a * W)}" y="0" width="${f1((b - a) * W)}" height="${H}" fill="var(--ac)" fill-opacity="0.08"/>`;
  svg += `<path d="${path(key)}L${W} ${H}L0 ${H}Z" fill="var(--mo)" fill-opacity="0.1"/><path d="${path(key)}" stroke="var(--mo)" stroke-opacity="0.55" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<path d="${path(out)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<line x1="0" y1="${f1(y(-32))}" x2="${W}" y2="${f1(y(-32))}" stroke="var(--ac)" stroke-width="1.5" vector-effect="non-scaling-stroke"/><line x1="0" y1="${f1(y(-38))}" x2="${W}" y2="${f1(y(-38))}" stroke="var(--ac)" stroke-width="1" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`;
  const pct = (db: number) => f1((y(db) / H) * 100);
  const labels = `<span class="gl" style="left:6px;top:4px">0 dB</span>` + [-24, -48, -72].map((d) => `<span class="gl" style="left:6px;top:calc(${pct(d)}% - 14px)">${String(d).replace('-', '−')}</span>`).join('') +
    `<span class="gl" style="right:10px;top:calc(${pct(-32)}% - 18px);color:var(--ac);background:var(--bg);padding:0 4px">Opens −32 dB</span><span class="gl" style="right:10px;top:calc(${pct(-38)}% + 4px);color:var(--ac);background:var(--bg);padding:0 4px">Closes −38 dB</span>` +
    `<i class="hd-pt" style="left:50%;top:${pct(-32)}%"></i><i class="hd-pt" style="left:62%;top:${pct(-38)}%"></i>`;
  const chip = `<span class="row" style="gap:6px;height:22px;padding:0 8px;border-radius:4px;border:1px solid var(--ac);background:var(--as)"><i class="dt" style="background:var(--ac)"></i><span class="mono small">Open</span></span>`;
  const html = `${header('Gate')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Level', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'drag the lines to set where it opens and closes', right: chip, style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Envelope', `<div class="knobs" style="padding:12px 0">${knob('Attack', '0.5 ms', 0.15)}${knob('Hold', '20 ms', 0.25)}${knob('Release', '120 ms', 0.35)}${knob('Range', '-60.0 dB', 0.25)}${knob('Output', '0.0 dB', 0.67)}</div>`, { right: `<span class="mu" style="margin-right:8px">Lookahead</span>${toggle(true)}`, style: 'flex:none' })}
</div><div class="col">
${panel('Detect', `<div class="pb" style="padding:10px 10px 0">${seg(['Audio', 'Sidechain', 'MIDI'], 0, 'mod full')}</div><div class="knobs" style="padding:8px 0">${knob('Threshold', '-32.0 dB', 0.6)}${knob('Hysteresis', '+6.0 dB', 0.3)}</div>`, { right: `<span class="mu" style="margin-right:8px">Flip</span>${toggle(false)}`, style: 'flex:none' })}
${panel('Key filter', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0">${toneWell(250, 80, 90, 4000, 4, 'var(--mo)', 'flex:1')}</div><div class="knobs" style="padding:8px 0">${knob('Low cut', '90.0 Hz', 0.3, { c: 'var(--mo)' })}${knob('High cut', '4.0 kHz', 0.6, { c: 'var(--mo)' })}</div>`, { right: `<span class="mu" style="margin-right:8px">Listen</span>${toggle(false)}`, style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Output', `<div class="pb" style="padding:8px 12px">${meter('In', 0.66, '-10.0', 'var(--mu)', 30)}${meter('Out', 0.52, '-13.5', 'var(--me)', 30)}</div>`, { style: 'flex:none' })}
</div></div>${footer}`;
  return { id: 'gate', width: 960, height: 560, html };
}

// ---- Chorus ---------------------------------------------------------------------------

function chorus(): Preview {
  const W = 600, H = 300;
  const arcPath = (rx: number, ry: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 60; i++) { const a = (Math.PI * i) / 60; pts.push([W / 2 - rx * W * Math.cos(a), H - (0.08 + ry * Math.sin(a)) * H]); }
    return path(pts);
  };
  let svg = `<path d="${arcPath(0.44, 0.86)}" stroke="var(--bs)" fill="none" vector-effect="non-scaling-stroke"/><path d="${arcPath(0.27, 0.53)}" stroke="var(--bs)" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<line x1="${W / 2}" y1="${f1(H * 0.03)}" x2="${W / 2}" y2="${f1(H * 0.92)}" stroke="var(--bs)" vector-effect="non-scaling-stroke"/>` + hline(H * 0.92, W, 'var(--bd)');
  const voices = [-0.62, -0.22, 0.2, 0.58];
  const vy = 1 - (0.24 + 0.62 * 0.8);
  let over = '';
  voices.forEach((pan, v) => {
    const x = 0.5 + 0.42 * pan;
    svg += `<line x1="${f1((x - 0.028) * W)}" y1="${f1(vy * H)}" x2="${f1((x + 0.028) * W)}" y2="${f1(vy * H)}" stroke="var(--ac)" stroke-opacity="0.45" stroke-width="5" vector-effect="non-scaling-stroke"/>`;
    over += `<i class="pt mo" style="width:6px;height:6px;left:${f1((x + 0.028 * Math.sin(v * 1.7 + 1)) * 100)}%;top:${f1(vy * 100)}%"></i>`;
    over += `<i class="band${v === 0 ? '' : ''}" style="left:${f1(x * 100)}%;top:${f1(vy * 100)}%;width:20px;height:20px;border:none;background:var(--ac);color:var(--bg);font:500 10px/20px var(--mono);${v === 0 ? 'box-shadow:0 0 0 2px var(--tx)' : ''}">${v + 1}</i>`;
  });
  over += `<i class="pt" style="width:12px;height:12px;left:50%;top:92%"></i><span class="gl" style="left:8px;bottom:calc(8% + 4px)">L</span><span class="gl" style="right:8px;bottom:calc(8% + 4px)">R</span><span class="gl" style="left:calc(50% + 10px);bottom:4px">you</span><span class="gl" style="right:10px;top:8px;color:var(--mo)">drag a voice: across to pan, up for level</span>`;
  const rows = [['62 L', '13.6'], ['22 L', '8.8'], ['20 R', '10.4'], ['58 R', '15.2']]
    .map(([pan, ms], i) => `<div class="row" style="gap:8px;height:24px;padding:0 8px;border-radius:4px;${i === 0 ? 'background:var(--el)' : ''}">${dot()}<span class="mono">${i + 1}</span><span class="mu">${pan}</span><span class="sp"></span><span class="mono small">${ms} ms</span></div>`).join('');
  const SW = 200, SH = 60;
  let sweep = hline(SH / 2, SW);
  for (let v = 0; v < 4; v++) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 60; i++) pts.push([(i / 60) * SW, SH / 2 - 0.42 * 0.4 * SH * Math.sin(2 * Math.PI * (i / 60 + v / 4))]);
    sweep += `<path d="${path(pts)}" stroke="var(--ac)" stroke-opacity="${1 - 0.12 * v}" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  }
  const group = (name: string, body: string, style: string, c = 'var(--ac)', first = false) =>
    `<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;${first ? '' : 'border-left:1px solid var(--bs);'}${style}"><div class="row" style="gap:6px">${dot(c)}<span class="mu" style="font-size:10px">${name}</span></div>${body}</div>`;
  const html = `${header('Chorus')}
<div class="bd" style="display:flex;flex-direction:column;gap:13px">
<div style="flex:1;min-height:0;display:flex;gap:13px">
${panel('Stereo', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${over}</div></div>`, { sub: 'where each voice sits, and how far it drifts', right: selector('Classic', 128), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Voices', `<div style="display:flex;flex-direction:column;gap:2px;padding:8px">${rows}</div><div class="gw" style="flex:1;min-height:0;margin:0 10px 10px">${fillWell(SW, SH, sweep)}</div>
<div style="border-top:1px solid var(--bs);padding:8px 10px 10px"><span class="mu" style="font-size:10px">VOICE 1</span><div class="knobs" style="margin-top:6px">${knob('Pan', '62 L', 0.19)}${knob('Level', '0.0 dB', 0.8)}</div></div>`, { right: selector('4', 84), style: 'width:230px;flex:none;display:flex;flex-direction:column' })}
</div>
<section class="p" style="display:flex;flex:none">
${group('SWEEP', `<div class="knobs" style="flex:1;align-items:center">${knob('Rate', '0.8 Hz', 0.3, { c: 'var(--mo)' })}${knob('Depth', '40%', 0.4)}${knob('Delay', '12.0 ms', 0.4)}</div>`, 'width:230px', 'var(--ac)', true)}
${group('COLOUR', `<div class="knobs" style="flex:1;align-items:center">${knob('Feedback', '+10%', 0.55, { bi: true })}${knob('Tone', '8.0 kHz', 0.75)}</div>`, 'width:160px')}
${group('LFO', `<div style="display:flex;flex-direction:column;justify-content:center;gap:8px;flex:1;width:146px">${seg(['Hz', 'Sync'], 0, 'mod full')}${selector('Sine', 146)}</div>`, '', 'var(--mo)')}
${group('OUT', `<div class="knobs" style="flex:1;align-items:center">${knob('Width', '85%', 0.85)}${knob('Mix', '50%', 0.5)}${knob('Output', '0.0 dB', 0.67)}</div>`, 'flex:1')}
</section></div>${footer}`;
  return { id: 'chorus', width: 960, height: 560, html };
}

// ---- Compressor -----------------------------------------------------------------------

/** A drum loop's level, in dB, at t (0..1 across the graph): a hit every eighth. */
function drums(t: number, beats = 8) {
  const beat = (t * beats) % 1, loud = Math.floor(t * beats) % 2 === 0;
  return Math.max(-44, (loud ? -2 : -9) - beat * 40);
}

function compressor(): Preview {
  const W = 620, H = 260;
  const y = (db: number) => (Math.min(0, Math.max(-48, db)) / -48) * H;
  const th = -18, ratio = 4, knee = 6;
  const curveDb = (x: number) => {
    const over = x - th;
    if (2 * over <= -knee) return x;
    if (2 * over >= knee) return x + (1 / ratio - 1) * over;
    return x + ((1 / ratio - 1) * (over + knee / 2) ** 2) / (2 * knee);
  };
  const ins: [number, number][] = [], outs: [number, number][] = [], taken: [number, number][] = [];
  let gr = 0;
  for (let i = 0; i <= 320; i++) {
    const t = i / 320, db = drums(t);
    const want = db - curveDb(db);
    gr += (want - gr) * (want > gr ? 0.6 : 0.12);
    ins.push([t * W, y(db)]);
    outs.push([t * W, y(db - gr + 4)]);
    taken.push([t * W, (gr / 48) * H]);
  }
  let svg = hline(y(-12), W) + hline(y(-24), W) + hline(y(-36), W);
  svg += `<path d="${path(ins)}L${W} ${H}L0 ${H}Z" fill="var(--mu)" fill-opacity="0.07"/><path d="${path(ins)}" stroke="var(--mu)" stroke-opacity="0.5" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<path d="${path(taken)}L${W} 0L0 0Z" fill="var(--mo)" fill-opacity="0.18"/><path d="${path(taken)}" stroke="var(--mo)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<path d="${path(outs)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<line x1="0" y1="${f1(y(th))}" x2="${W}" y2="${f1(y(th))}" stroke="var(--ac)" stroke-width="1.2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`;
  const pct = (db: number) => f1((y(db) / H) * 100);
  const labels = [-12, -24, -36].map((d) => `<span class="gl" style="left:8px;top:calc(${pct(d)}% + 2px)">${String(d).replace('-', '−')}</span>`).join('') +
    `<span class="gl" style="left:8px;top:6px;color:var(--mo);background:var(--bg);padding:0 4px">gain taken</span>` +
    `<span class="gl" style="right:22px;top:calc(${pct(th)}% - 18px);color:var(--ac);background:var(--bg);padding:0 4px">threshold −18 dB</span>` +
    `<span class="gl" style="left:8px;bottom:6px">in</span><span class="gl" style="left:28px;bottom:6px;color:var(--ac)">out</span><i class="hd-pt" style="left:97%;top:${pct(th)}%"></i>`;
  const CW = 250, CH = 110;
  const cx = (db: number) => ((db + 48) / 48) * CW, cy = (db: number) => CH - ((Math.max(-48, db) + 48) / 48) * CH;
  const cpts: [number, number][] = [];
  for (let d = -48; d <= 0; d += 0.5) cpts.push([cx(d), cy(curveDb(d))]);
  let cs = '';
  for (const d of [-36, -24, -12]) cs += `<line x1="${f1(cx(d))}" y1="0" x2="${f1(cx(d))}" y2="${CH}" stroke="var(--bs)" vector-effect="non-scaling-stroke"/>` + hline(cy(d), CW);
  cs += `<rect x="${f1(cx(th - knee / 2))}" y="0" width="${f1(cx(th + knee / 2) - cx(th - knee / 2))}" height="${CH}" fill="var(--ac)" fill-opacity="0.08"/>`;
  cs += `<line x1="0" y1="${CH}" x2="${CW}" y2="0" stroke="var(--bd)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`;
  cs += `<path d="${path(cpts)}L${CW} ${CH}L0 ${CH}Z" fill="var(--ac)" fill-opacity="0.12"/><path d="${path(cpts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const cl = (x: number, yv: number) => `left:${f1((x / CW) * 100)}%;top:${f1((yv / CH) * 100)}%`;
  const html = `${header('Compressor')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Level', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'in, out, and the gain it takes', right: selector('Clean', 110), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Dynamics', `<div class="knobs" style="padding:12px 0">${knob('Threshold', '-18.0 dB', 0.7)}${knob('Ratio', '4.0:1', 0.45)}${knob('Attack', '10 ms', 0.55)}${knob('Release', '120 ms', 0.5)}${knob('Knee', '6 dB', 0.25)}</div>`, { right: `<span class="mu" style="margin-right:8px">Auto release</span>${toggle(false)}`, style: 'flex:none' })}
</div><div class="col">
${panel('Curve', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(CW, CH, cs)}<i class="hd-pt" style="${cl(cx(th), cy(curveDb(th)))}"></i><i class="hd-pt" style="${cl(cx(-2), cy(curveDb(-2)))}"></i><i class="pt" style="width:8px;height:8px;${cl(cx(-26), cy(-26))}"></i><span class="gl" style="right:8px;top:6px;color:var(--ac)">4.0:1</span><span class="gl" style="left:6px;top:6px">out</span><span class="gl" style="right:8px;bottom:6px">in →</span></div></div><div class="knobs" style="padding:10px 0">${knob('SC low cut', '20.0 Hz', 0, { c: 'var(--mo)' })}${knob('Link', '100%', 1, { c: 'var(--mo)' })}</div>`, { right: seg(['Peak', 'RMS'], 0), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Output', `<div class="pb" style="padding:10px 12px 0">${meter('In', 0.8, '-12.6', 'var(--mu)', 40)}${meter('Taken', 0.12, '−1.4', 'var(--mo)', 40)}${meter('Out', 0.86, '-8.3', 'var(--me)', 40)}</div><div class="knobs" style="padding:10px 0">${knob('Makeup', '0.0 dB', 0, { dim: true })}${knob('Mix', '100%', 1)}${knob('Output', '0.0 dB', 0.67)}</div>`, { right: `<span class="mu" style="margin-right:8px">Auto</span>${toggle(true)}`, style: 'flex:none' })}
</div></div>${footer}`;
  return { id: 'compressor', width: 960, height: 560, html };
}

// ---- Limiter --------------------------------------------------------------------------

function limiter(): Preview {
  const W = 620, H = 260;
  const ceiling = 0.891, top = 1.259;
  const half = (v: number) => (0.5 * Math.min(v, top)) / top;
  const up: [number, number][] = [], dn: [number, number][] = [], inUp: [number, number][] = [], inDn: [number, number][] = [], taken: [number, number][] = [];
  let gr = 1;
  for (let i = 0; i <= 320; i++) {
    const t = i / 320, beat = (t * 8) % 1, loud = Math.floor(t * 8) % 2 === 0;
    const v = Math.max(0.12, (loud ? 1.45 : 0.95) * Math.exp(-beat * 3.2));
    const need = v > ceiling ? ceiling / v : 1;
    gr = need < gr ? need : gr + (1 - gr) * 0.1;
    const out = Math.min(ceiling, v * gr);
    up.push([t * W, H * (0.5 - half(out))]); dn.push([t * W, H * (0.5 + half(out))]);
    inUp.push([t * W, H * (0.5 - half(v))]); inDn.push([t * W, H * (0.5 + half(v))]);
    taken.push([t * W, (Math.max(0, -20 * Math.log10(gr)) / 24) * 0.5 * H]);
  }
  const yc = H * (0.5 - half(ceiling)), yb = H * (0.5 + half(ceiling));
  let svg = hline(H / 2, W);
  for (const side of [up, dn]) svg += `<path d="${path(side)}L${W} ${H / 2}L0 ${H / 2}Z" fill="var(--ac)" fill-opacity="0.35"/><path d="${path(side)}" stroke="var(--ac)" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
  for (const side of [inUp, inDn]) svg += `<path d="${path(side)}" stroke="var(--mu)" stroke-opacity="0.7" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
  svg += `<path d="${path(taken)}L${W} 0L0 0Z" fill="var(--mo)" fill-opacity="0.15"/><path d="${path(taken)}" stroke="var(--mo)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  for (const yy of [yc, yb]) svg += `<line x1="0" y1="${f1(yy)}" x2="${W}" y2="${f1(yy)}" stroke="var(--ac)" stroke-width="1.2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>`;
  const labels = `<span class="gl" style="left:8px;top:6px;background:var(--bg);padding:0 4px"><span style="color:var(--mo)">gain taken</span>&nbsp;&nbsp;in&nbsp;&nbsp;<span style="color:var(--ac)">out</span></span>` +
    `<span class="gl" style="right:22px;top:calc(${f1((yc / H) * 100)}% - 18px);color:var(--ac);background:var(--bg);padding:0 4px">ceiling −1.0 dB</span><i class="hd-pt" style="left:97%;top:${f1((yc / H) * 100)}%"></i>`;
  const LW = 250, LH = 90;
  const ly = (l: number) => LH - ((l + 36) / 32) * LH;
  const lpts: [number, number][] = [];
  for (let i = 15; i <= 300; i++) {
    const sec = [0.35, 1, 0.6, 1.25, 0.8][Math.floor(i / 60) % 5];
    lpts.push([(i / 300) * LW, ly(-11 + 20 * Math.log10(sec) * 0.9 + Math.sin(i / 9) * 0.3)]);
  }
  let ls = hline(ly(-30), LW) + hline(ly(-22), LW) + hline(ly(-6), LW);
  ls += `<line x1="0" y1="${f1(ly(-14))}" x2="${LW}" y2="${f1(ly(-14))}" stroke="var(--mu)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`;
  ls += `<path d="${path(lpts)}L${LW} ${LH}L${f1(lpts[0][0])} ${LH}Z" fill="var(--ac)" fill-opacity="0.12"/><path d="${path(lpts)}" stroke="var(--ac)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  const read = (label: string, value: string, unit: string, big: boolean, ac: boolean) =>
    `<div style="flex:1;display:flex;flex-direction:column;gap:2px"><span class="mu" style="font-size:10px">${label}</span><span><span class="mono" style="font-size:${big ? 22 : 15}px;color:${ac ? 'var(--ac)' : 'var(--tx)'}">${value}</span> <span class="mu" style="font-size:10px">${unit}</span></span></div>`;
  const html = `${header('Limiter')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Level', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'what goes in, what comes out', right: selector('Transparent', 140), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Limiter', `<div class="knobs" style="padding:12px 0">${knob('Gain', '0.0 dB', 0)}${knob('Ceiling', '-1.0 dB', 0.92)}${knob('Release', '100 ms', 0.55)}${knob('Lookahead', '3.0 ms', 0.6)}${knob('Link', '100%', 1, { c: 'var(--mo)' })}</div>`, { right: `<span class="mu" style="margin-right:8px">True peak</span>${toggle(true)}`, style: 'flex:none' })}
</div><div class="col">
${panel('Loudness', `<div style="display:flex;flex-direction:column;gap:10px;padding:10px 12px 0"><div style="display:flex">${read('Integrated', '−11.3', 'LUFS', true, true)}${read('Short-term', '−11.1', 'LUFS', true, false)}</div><div style="display:flex">${read('True peak', '−1.0', 'dBTP', false, false)}${read('Range', '4.8', 'LU', false, false)}</div></div><div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(LW, LH, ls)}<span class="gl" style="left:8px;top:6px">short-term, 30 s</span><span class="gl" style="left:8px;top:calc(${f1((ly(-14) / LH) * 100)}% + 3px)">target −14</span></div></div>`, { right: '<span class="sel" style="padding:0 10px;color:var(--mu)">Reset</span>', style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Output', `<div class="pb" style="padding:10px 12px">${meter('In', 0.83, '-10.1', 'var(--mu)', 40)}${meter('Taken', 0.02, '−0.1', 'var(--mo)', 40)}${meter('Out', 0.78, '-13.1', 'var(--me)', 40)}</div>`, { style: 'flex:none' })}
</div></div>${footer}`;
  return { id: 'limiter', width: 960, height: 560, html };
}

// ---- Flanger --------------------------------------------------------------------------

function flanger(): Preview {
  const W = 620, H = 260;
  const g = freqGrid(W, H, false);
  const y = (db: number) => H - ((Math.max(-30, Math.min(18, db)) + 30) / 48) * H;
  const tau = 0.0021, fb = 0.5;
  const pts: [number, number][] = [];
  for (let i = 0; i <= 900; i++) {
    const hz = 20 * Math.pow(1000, i / 900), w = 2 * Math.PI * hz * tau;
    const c = Math.cos(w), sn = -Math.sin(w);
    const dr = 1 - fb * c, di = -fb * sn, d2 = dr * dr + di * di;
    const wr = (c * dr + sn * di) / d2, wi = (sn * dr - c * di) / d2;
    const hr = 0.5 + 0.5 * wr, hi = 0.5 * wi;
    pts.push([(i / 900) * W, y(10 * Math.log10(Math.max(1e-8, hr * hr + hi * hi)))]);
  }
  let svg = g.s + hline(y(0), W, 'var(--bd)') + hline(y(-12), W) + hline(y(-24), W) + hline(y(12), W);
  svg += `<path d="${path(pts)}L${W} ${H}L0 ${H}Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(pts)}" stroke="var(--ac)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  const at = (hz: number) => f1((g.x(hz) / W) * 100);
  const labels = `<span class="gl" style="left:6px;top:calc(${f1((y(0) / H) * 100)}% + 2px)">0 dB</span><span class="gl" style="left:6px;top:calc(${f1((y(-24) / H) * 100)}% + 2px)">−24</span>` +
    `<span class="gl" style="right:8px;top:6px;background:var(--bg);padding:0 4px">the notches move as the delay sweeps</span>` +
    [100, 1000, 10000].map((hz) => `<span class="gl" style="left:calc(${at(hz)}% + 4px);bottom:4px">${hz >= 1000 ? `${hz / 1000}k` : hz}</span>`).join('');
  const LW = 250, LH = 100;
  const ly = (ms: number) => LH - (ms / 10) * LH;
  const tri = (ph: number) => 4 * Math.abs(((ph - 0.25) % 1 + 1) % 1 - 0.5) - 1;
  const lfo = (behind: number) => { const p: [number, number][] = []; for (let i = 0; i <= 120; i++) { const x = i / 120; p.push([x * LW, ly(1 + 2 * (1 + tri(x - behind)))]); } return p; };
  let ls = hline(ly(1), LW) + hline(ly(5), LW);
  ls += `<path d="${path(lfo(0.25))}" stroke="var(--mo)" stroke-opacity="0.4" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/><path d="${path(lfo(0))}" stroke="var(--mo)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const ph = 0.08;
  const dot2 = (v: number) => `<i class="pt" style="width:8px;height:8px;left:${f1(ph * 100)}%;top:${f1((ly(v) / LH) * 100)}%"></i>`;
  const html = `${header('Flanger')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Comb', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`, { sub: 'the notches the sweep moves', right: selector('Classic', 130), style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Flanger', `<div class="knobs" style="padding:12px 0">${knob('Delay', '1.00 ms', 0.25)}${knob('Depth', '50%', 0.5)}${knob('Feedback', '+50%', 0.75, { bi: true })}${knob('Stereo', '90°', 0.5, { c: 'var(--mo)' })}${knob('Tone', '12.0 kHz', 0.8)}</div>`, { right: `<span class="mu" style="margin-right:8px">Through zero</span>${toggle(false)}`, style: 'flex:none' })}
</div><div class="col">
${panel('LFO', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(LW, LH, ls)}${dot2(1 + 2 * (1 + tri(ph)))}${dot2(1 + 2 * (1 + tri(ph - 0.25)))}<span class="gl" style="left:8px;top:6px;color:var(--mo)">L <span style="opacity:0.6">R</span></span><span class="gl" style="right:6px;top:calc(${f1((ly(5) / LH) * 100)}% - 15px)">5.0 ms</span><span class="gl" style="right:6px;top:calc(${f1((ly(1) / LH) * 100)}% + 2px)">1.00 ms</span></div></div>
<div class="row" style="gap:12px;padding:10px 12px"><div style="width:150px;display:flex;flex-direction:column;gap:8px">${seg(['Hz', 'Sync'], 0, 'mod full')}${selector('Triangle', 150)}</div><div class="knobs" style="flex:1">${knob('Rate', '0.2 Hz', 0.25, { c: 'var(--mo)' })}</div></div>`, { sub: 'delay over time', c: 'var(--mo)', style: 'flex:1;display:flex;flex-direction:column' })}
${outputPanel(knob('Width', '100%', 1) + knob('Mix', '50%', 0.5) + knob('Output', '0.0 dB', 0.67))}
</div></div>${footer}`;
  return { id: 'flanger', width: 960, height: 560, html };
}

// ---- Trance Gate ----------------------------------------------------------------------

function tranceGate(): Preview {
  // Offbeat Chop: closed, open (1 or 2 repeats), soft (0.6).
  const steps: [boolean, number, number][] = '..1a..1a..1a..2a'.split('').map((c) =>
    c === '.' ? [false, 0, 1] : [true, c >= 'a' ? 0.6 : 1, c >= 'a' ? c.charCodeAt(0) - 96 : Number(c)]);
  const playing = 7;
  let cells = '';
  steps.forEach(([on, level, rep], i) => {
    const marker = on ? `<i style="position:absolute;left:12%;right:12%;top:8px;height:4px;border-radius:2px;background:${rep > 1 ? 'var(--mo)' : 'var(--bd)'}"></i>` : '';
    let bars = '';
    if (!on) bars = `<i style="position:absolute;left:12%;right:12%;bottom:24px;height:4px;border-radius:2px;background:var(--el)"></i>`;
    else for (let k = 0; k < rep; k++) {
      const w = 76 / rep;
      bars += `<i style="position:absolute;left:calc(12% + ${f1(k * w)}% + ${k}px);width:calc(${f1(w)}% - ${rep > 1 ? 2 : 0}px);bottom:24px;height:calc((100% - 46px) * ${level});border-radius:2px;background:var(--ac);opacity:${i === playing ? 1 : 0.8}"></i>`;
    }
    const num = i % 4 === 0 ? `<span class="gl" style="left:4px;bottom:5px">${i / 4 + 1}</span>` : '';
    const head = i === playing ? `<span class="gl" style="left:calc(50% - 4px);bottom:5px;color:var(--ac)">▾</span>` : '';
    cells += `<div style="position:relative;flex:1;${i === playing ? 'background:var(--as);opacity:1;' : ''}">${marker}${bars}${num}${head}</div>`;
  });
  // The gain the steps make, in white over the bars.
  const W = 640, H = 200;
  const env = (u: number) => (u < 0.02 ? u / 0.02 : u < 0.6 ? 1 : u < 0.75 ? 1 - (u - 0.6) / 0.15 : 0);
  const gpts: [number, number][] = [];
  for (let j = 0; j <= 16 * 48; j++) {
    const pos = j / 48, st = Math.min(15, Math.floor(pos)), [on, level, rep] = steps[st];
    const u = (pos - st) * rep, g = on ? env(u % 1) * level : 0;
    gpts.push([(pos / 16) * W, H - g * H]);
  }
  const gain = `<div style="position:absolute;left:0;right:0;top:22px;bottom:24px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:100%"><path d="${path(gpts)}" stroke="var(--tx)" stroke-opacity="0.55" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/></svg></div>`;
  const SW = 250, SH = 100;
  const sx = (a: number) => (a / 1.5) * SW, sy = (v: number) => SH - (0.2 + v * 0.7) * SH;
  const spts: [number, number][] = [];
  for (let i = 0; i <= 150; i++) { const a = (i / 150) * 1.5; spts.push([sx(a), sy(env(a))]); }
  let ss = hline(sy(0), SW) + `<line x1="${f1(sx(1))}" y1="0" x2="${f1(sx(1))}" y2="${SH}" stroke="var(--bd)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`;
  ss += `<path d="${path(spts)}L${SW} ${f1(sy(0))}L0 ${f1(sy(0))}Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(spts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const hp = (a: number, v: number) => `<i class="hd-pt" style="left:${f1((sx(a) / SW) * 100)}%;top:${f1((sy(v) / SH) * 100)}%"></i>`;
  const html = `${header('Trance Gate')}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Pattern', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1"><div class="well" style="position:absolute;inset:0;display:flex">${cells}</div>${gain}</div></div>`, { sub: 'click a step to open it, its marker to repeat it', right: `<span class="row" style="gap:6px">${selector('Offbeat Chop', 140)}${selector('16', 70)}</span>`, style: 'flex:1;display:flex;flex-direction:column' })}
<div style="display:flex;gap:13px;flex:none">
${panel('Gate', `<div class="knobs" style="padding:12px 0">${knob('Rate', '1/16', 0.8)}${knob('Swing', '0%', 0)}${knob('Depth', '100%', 1)}${knob('Mix', '100%', 1)}</div>`, { right: seg(['Free', 'Sync'], 1), style: 'flex:1' })}
${panel('Step', `<div class="knobs" style="padding:12px 0">${knob('Stereo', '0%', 0, { c: 'var(--mo)' })}${knob('Fade', '0%', 0, { c: 'var(--mo)' })}${knob('Pitch', '0.0 st', 0.5, { c: 'var(--mo)', bi: true })}</div>`, { sub: 'and its repeats', c: 'var(--mo)', style: 'width:272px;flex:none' })}
</div></div><div class="col">
${panel('Shape', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(SW, SH, ss)}${hp(0.02, 1)}${hp(0.6, 1)}${hp(0.75, 0)}<span class="gl" style="left:8px;bottom:5px">one step</span><span class="gl" style="left:calc(66.7% + 6px);bottom:5px">next step</span></div></div><div class="knobs" style="padding:10px 0">${knob('Attack', '2%', 0.04)}${knob('Length', '60%', 0.58)}${knob('Release', '15%', 0.3)}</div>`, { sub: 'of each step', style: 'flex:1;display:flex;flex-direction:column' })}
${outputPanel(knob('Width', '100%', 1) + knob('Output', '0.0 dB', 0.67))}
</div></div>${footer}`;
  return { id: 'trance-gate', width: 960, height: 560, html };
}

// ---- Arpeggiator ----------------------------------------------------------------------

function arpeggiator(): Preview {
  // A held C major seventh, Up over two octaves, on sixteen steps with two rests, two
  // repeated steps, a tie and two octave shifts.
  const held = [60, 64, 67, 71];
  const order = [0, 12].flatMap((o) => held.map((n) => n + o));
  const accents = [1, 0.55, 0.8, 0.6];
  const steps = Array.from({ length: 16 }, (_, i) => ({
    on: i !== 5 && i !== 13, vel: accents[i % 4], rep: i === 3 ? 2 : i === 11 ? 3 : 1,
    oct: i === 7 ? 1 : i === 15 ? -1 : 0, tie: i === 10,
  }));
  const playing = 4;
  const name = (n: number) => `${['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'][n % 12]}${Math.floor(n / 12) - 2}`;

  // The roll: what the steps play, as notes over pitch.
  const W = 640, H = 300, lo = 56, hi = 93, rows = hi - lo + 1, rh = H / rows, col = W / 16;
  const y = (n: number) => H - (n - lo + 1) * rh;
  let roll = '';
  for (let n = lo; n <= hi; n++) {
    if ([1, 3, 6, 8, 10].includes(n % 12)) roll += `<rect x="0" y="${f1(y(n))}" width="${W}" height="${f1(rh)}" fill="#000" fill-opacity="0.18"/>`;
    if (held.includes(n)) roll += `<rect x="0" y="${f1(y(n))}" width="${W}" height="${f1(rh)}" fill="var(--ac)" fill-opacity="0.07"/>`;
    if (n % 12 === 0) roll += hline(y(n) + rh, W);
  }
  for (let i = 1; i < 16; i++) roll += `<line x1="${f1(i * col)}" y1="0" x2="${f1(i * col)}" y2="${H}" stroke="${i % 4 ? 'var(--bs)' : 'var(--bd)'}" vector-effect="non-scaling-stroke"/>`;
  roll += `<rect x="${f1(playing * col)}" y="0" width="${f1(col)}" height="${H}" fill="var(--tx)" fill-opacity="0.05"/><line x1="${f1(playing * col + col * 0.4)}" y1="0" x2="${f1(playing * col + col * 0.4)}" y2="${H}" stroke="var(--tx)" stroke-opacity="0.5" vector-effect="non-scaling-stroke"/>`;
  let k = 0, now = 0;
  steps.forEach((s, i) => {
    if (!s.on) return;
    const note = order[k++ % order.length] + 12 * s.oct;
    if (i === playing) now = note;
    const part = col / s.rep;
    for (let r = 0; r < s.rep; r++) {
      const w = s.tie ? part : part * 0.5;
      const v = s.vel * Math.pow(0.7, r);
      roll += `<rect x="${f1(i * col + r * part + 1)}" y="${f1(y(note) + 0.5)}" width="${f1(Math.max(2, w - (s.rep > 1 ? 2 : 1)))}" height="${f1(rh - 1)}" rx="1.5" fill="${s.rep > 1 ? 'var(--mo)' : 'var(--ac)'}" fill-opacity="${(0.45 + 0.55 * v).toFixed(2)}"/>`;
    }
  });
  const rollLabels = [60, 72, 84].map((n) => `<span class="gl" style="right:6px;top:calc(${f1((y(n) / H) * 100)}% - 12px)">${name(n)}</span>`).join('')
    + [1, 2, 3].map((b) => `<span class="gl" style="left:calc(${b * 25}% + 5px);top:5px">${b + 1}</span>`).join('');

  // The steps: velocity bars, repeat markers, the tie and the octave row.
  let cells = '';
  steps.forEach((s, i) => {
    let inner = s.on ? `<i style="position:absolute;left:12%;right:12%;top:7px;height:4px;border-radius:2px;background:${s.rep > 1 ? 'var(--mo)' : 'var(--bd)'}"></i>` : '';
    if (!s.on) inner += `<i style="position:absolute;left:12%;right:12%;bottom:22px;height:4px;border-radius:2px;background:var(--el)"></i>`;
    else for (let r = 0; r < s.rep; r++) {
      const w = 76 / s.rep;
      inner += `<i style="position:absolute;left:calc(12% + ${f1(r * w)}% + ${r}px);width:calc(${f1(w)}% - ${s.rep > 1 ? 2 : 0}px);bottom:22px;height:calc((100% - 46px) * ${s.vel});border-radius:2px;background:var(--ac);opacity:${i === playing ? 1 : (0.55 + 0.4 * s.vel).toFixed(2)}"></i>`;
    }
    if (s.tie) inner += `<i style="position:absolute;left:50%;width:100%;bottom:calc(22px + (100% - 46px) * ${s.vel} + 5px);height:4px;border:2px solid var(--tx);border-bottom:0;opacity:0.75;z-index:1"></i>`;
    const oct = s.oct ? `<span class="gl" style="left:0;right:0;text-align:center;bottom:4px;color:var(--mo)">${s.oct > 0 ? '+' : '−'}${Math.abs(s.oct)}</span>` : `<span class="gl" style="left:0;right:0;text-align:center;bottom:4px;color:var(--bd)">·</span>`;
    const beat = i % 4 === 0 && i ? 'border-left:1px solid var(--bd);' : '';
    cells += `<div style="position:relative;flex:1;${beat}${i === playing ? 'background:color-mix(in srgb, var(--tx) 5%, transparent);' : ''}">${inner}${oct}</div>`;
  });

  // The order: one pass of it, joined, the first note white.
  const OW = 250, OH = 100;
  const ox = (i: number) => 10 + (i / (order.length - 1)) * (OW - 20);
  const oy = (n: number) => OH - 10 - ((n - 60) / (83 - 60)) * (OH - 20);
  const opts: [number, number][] = order.map((n, i) => [ox(i), oy(n)]);
  let os = `<path d="${path(opts)}" stroke="var(--ac)" stroke-opacity="0.6" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  const dots = opts.map(([x, yy], i) => `<i style="position:absolute;left:${f1((x / OW) * 100)}%;top:${f1((yy / OH) * 100)}%;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:${i ? 'var(--ac)' : 'var(--tx)'}"></i>`).join('');
  const row = (label: string, body: string) => `<div class="row" style="gap:8px;padding:0 12px"><span class="mu" style="width:56px;flex:none">${label}</span><div style="flex:1;min-width:0;display:flex">${body}</div></div>`;

  const chip = (t: string, on = false) => `<span class="mono" style="font-size:11px;padding:1px 5px;border-radius:3px;background:${on ? 'color-mix(in srgb, var(--ac) 18%, transparent)' : 'var(--el)'};color:${on ? 'var(--ac)' : 'var(--tx)'}">${t}</span>`;
  const readout = `<span class="row mono mu" style="margin-left:auto;gap:6px;font-size:11px">HELD<span class="row" style="gap:4px">${held.map((n) => chip(name(n))).join('')}</span><span style="margin-left:4px">PLAYING</span>${chip(name(now), true)}</span>`;

  const html = `${header('Arpeggiator', readout)}
<div class="bd" style="display:grid;grid-template-columns:1fr 270px;gap:13px"><div class="col">
${panel('Notes', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, roll)}${rollLabels}</div></div>`, { sub: 'what it plays from the notes you hold', right: `<span class="row" style="gap:8px"><span class="mu">Restart</span>${seg(['Note', 'Loop', 'Off'], 1)}<span class="mu" style="margin-left:4px">Hold</span>${toggle(false)}</span>`, style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Steps', `<div class="pb" style="padding:10px;flex:none"><div class="gw" style="height:118px"><div class="well" style="position:absolute;inset:0;display:flex">${cells}</div></div></div>`, { sub: 'click to rest, drag for velocity, ⌥-click to tie; the marker repeats', right: selector('16', 70), style: 'flex:none' })}
</div><div class="col">
${panel('Order', `<div style="display:flex;flex-direction:column;gap:8px;padding-top:10px">${row('Order', selector('Up', 172))}${row('Octaves', seg(['1', '2', '3', '4'], 1, 'full'))}</div><div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(OW, OH, os)}${dots}</div></div>`, { style: 'flex:1;display:flex;flex-direction:column' })}
${panel('Rhythm', `<div class="knobs" style="padding:10px 0">${knob('Rate', '1/16', 0.8)}${knob('Gate', '50%', 0.47)}${knob('Swing', '0%', 0)}</div>`, { right: seg(['Free', 'Sync'], 1), style: 'flex:none' })}
${panel('Feel', `<div class="knobs" style="padding:10px 0">${knob('Velocity', '100%', 1, { c: 'var(--mo)' })}${knob('Fade', '30%', 0.3, { c: 'var(--mo)' })}${knob('Humanize', '0%', 0, { c: 'var(--mo)' })}</div>`, { c: 'var(--mo)', style: 'flex:none' })}
</div></div>${footer}`;
  return { id: 'arpeggiator', width: 960, height: 560, html };
}

// ---- Shared by the instruments --------------------------------------------------------

/** A seeded random number generator, so the previews draw the same every build. */
function seeded(seed: number) {
  return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
}

/** An instrument's header: logo, name, page tabs, the preset selector and `right`. */
function instrumentHeader(name: string, tabs: string[], right: string) {
  const tab = (t: string, i: number) =>
    `<span class="row" style="height:100%;padding:0 14px;font-size:13px;${i ? 'color:var(--mu)' : 'box-shadow:inset 0 -2px var(--ac)'}">${t}</span>`;
  return `<div class="hd" style="height:44px;gap:10px"><svg class="logo" viewBox="0 0 24 16" width="18" height="12"><path d="M2 14 6 3l5 9 4-9 3 11" stroke="var(--ac)" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>
<b class="nm" style="margin-right:10px">${name}</b><div class="row" style="height:100%">${tabs.map(tab).join('')}</div>
<div class="preset"><span>‹</span><span class="pv-name"><span class="mu">Init /</span> Default</span><span>›</span></div>
<span class="row" style="margin-left:auto;gap:10px">${right}</span></div>`;
}

/** An instrument's footer: what it's set to, the hint, and the theme. */
const instrumentFooter = (state: string) =>
  `<div class="ft"><span class="mono mu">${state} <span style="color:var(--mo);margin-left:10px">Double-click a knob to reset it · Shift-drag for fine control</span></span><span class="mono mu">Theme: <span class="tx" data-theme-name>Machai</span></span></div>`;

/** A small outlined button. */
const button = (text: string, style = '') =>
  `<span class="mono" style="height:24px;flex:none;display:inline-flex;align-items:center;padding:0 9px;border:1px solid var(--bd);border-radius:4px;font-size:11px;color:var(--mu);${style}">${text}</span>`;

/** Tabs along the top of a panel, the first chosen. */
const panelTabs = (names: string[], right: string, c = 'var(--ac)') =>
  `<header class="tabs">${names.map((n, i) => `<span class="${i ? '' : 'on'}" style="--c:${c}">${n}</span>`).join('')}<span class="sp"></span>${right}</header>`;

// ---- Granular -------------------------------------------------------------------------

function granular(): Preview {
  const rnd = seeded(11);
  // The sample, as 240 columns of peaks, with the spray shaded round the position and the
  // grains playing over it.
  const W = 850, H = 200, centre = 0.66, spray = 0.09;
  let svg = `<rect x="${f1((centre - spray) * W)}" y="0" width="${f1(2 * spray * W)}" height="${H}" fill="var(--mo)" fill-opacity="0.08"/>`;
  for (let c = 0; c < 240; c++) {
    const a = Math.min(0.95, Math.max(0.25, 0.58 + 0.14 * Math.sin(c / 9) + 0.1 * Math.sin(c / 23 + 1) + (rnd() - 0.5) * 0.3));
    const half = a * H * 0.42;
    svg += `<rect x="${f1(((c + 0.5) / 240) * W - 0.75)}" y="${f1(H / 2 - half)}" width="1.5" height="${f1(half * 2)}" fill="var(--ac)" fill-opacity="0.8"/>`;
  }
  for (const [at, level] of [[0.6, 0.58], [0.615, 0.56], [0.645, 0.55]]) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 24; i++) pts.push([at * W - 11 + (i / 24) * 22, H - Math.pow(Math.sin((Math.PI * i) / 24), 2) * level * H * 0.72]);
    svg += `<path d="${path(pts)}Z" fill="var(--mo)" fill-opacity="0.18" stroke="var(--mo)" stroke-width="1.25" vector-effect="non-scaling-stroke"/>`;
  }
  svg += `<line x1="${f1(centre * W)}" y1="0" x2="${f1(centre * W)}" y2="${H}" stroke="var(--tx)" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
  const labels = `<span class="gl" style="left:calc(${centre * 100}% + 6px);top:6px;color:var(--tx);background:var(--bg);padding:0 4px">position 66%</span>` +
    `<span class="gl" style="left:calc(${(centre + spray) * 100}% + 4px);bottom:6px;color:var(--mo)">spray ±9%</span><span class="gl" style="left:6px;bottom:6px">0:00</span><span class="gl" style="right:6px;bottom:6px">0:08.0</span>`;
  const chip = `<span class="mono" style="padding:2px 7px;border-radius:4px;font-size:11px;color:var(--ac);background:color-mix(in srgb, var(--ac) 12%, transparent)">→ Filter</span>`;
  const sample = panel('Sample', `<div class="gw" style="flex:1;margin:10px">${fillWell(W, H, svg)}${labels}</div>
<div class="knobs" style="padding:0 6px 10px">${knob('Position', '40%', 0.4)}${knob('Spray', '9%', 0.09, { c: 'var(--mo)' })}${knob('Size', '50 ms', 0.35)}${knob('Density', '24 /s', 0.45)}${knob('Pitch', '0 st', 0.5)}${knob('Detune', '±12 ct', 0.12, { c: 'var(--mo)' })}${knob('Pan', '±40%', 0.4, { c: 'var(--mo)' })}${knob('Reverse', '25%', 0.25, { c: 'var(--mo)' })}</div>`,
    { sub: 'Glass Pad', right: `${button('Import')}<span class="mu">Freeze</span>${toggle(false)}${chip}`, style: 'flex:1;display:flex;flex-direction:column' });

  // One grain, in its window.
  const GW = 260, GH = 160;
  const bell: [number, number][] = [];
  for (let i = 0; i <= 60; i++) bell.push([8 + (i / 60) * (GW - 16), GH - 10 - Math.pow(Math.sin((Math.PI * i) / 60), 2) * (GH - 30)]);
  const grainSvg = hline(GH - 10, GW) + `<path d="${path(bell)}Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(bell)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const grain = panel('Grain', `<div class="gw" style="flex:1;margin:10px 10px 8px">${fillWell(GW, GH, grainSvg)}<span class="gl" style="left:6px;top:6px">one grain</span><span class="gl" style="right:6px;top:6px;color:var(--tx)">50 ms</span></div>
<div style="padding:0 10px">${seg(['Hann', 'Tri', 'Tukey', 'Rect'], 0, 'full')}</div>
<div class="knobs" style="padding:12px 0 10px">${knob('Skew', '0%', 0.5)}${knob('Sync', 'off', 0, { dim: true })}${knob('Voices', '8', 0.22)}</div>`,
    { sub: 'the shape of each', style: 'width:289px;flex:none;display:flex;flex-direction:column' });

  // Envelope 1, LFO 1 on the position, and the filter.
  const EW = 270, EH = 150;
  const env = `<path d="M0 ${EH}L16 8C40 50 60 52 120 52L170 52C185 110 200 ${EH} ${EW} ${EH}" stroke="var(--ac)" stroke-width="2" fill="var(--ac)" fill-opacity="0.12" vector-effect="non-scaling-stroke"/>`;
  const envPts = [[6, 5], [44, 35], [63, 35]].map(([x, y]) => `<i class="hd-pt" style="left:${x}%;top:${y}%"></i>`).join('');
  const envelope = `<section class="p" style="flex:1;display:flex;flex-direction:column">${panelTabs(['ENV 1', 'ENV 2', 'ENV 3'], '<span class="mu">→ amp</span>')}
<div class="pb" style="flex:1;display:grid;grid-template-columns:1fr 130px;gap:10px;padding:10px;min-height:0"><div class="gw">${fillWell(EW, EH, env)}${envPts}</div>
<div class="kg2">${knob('Attack', '0.005 s', 0.1, { size: 30 })}${knob('Decay', '0.600 s', 0.4, { size: 30 })}${knob('Sustain', '70%', 0.7, { size: 30 })}${knob('Release', '0.250 s', 0.3, { size: 30 })}</div></div></section>`;
  const LW = 270, LH = 150;
  const lp: [number, number][] = [];
  for (let i = 0; i <= 120; i++) lp.push([(i / 120) * LW, LH / 2 - 62 * Math.sin(2 * Math.PI * (i / 120) * 2)]);
  const lfo = `<section class="p" style="flex:1;display:flex;flex-direction:column">${panelTabs(['LFO 1', 'LFO 2', 'LFO 3', 'LFO 4'], '<span style="color:var(--mo)">→ position</span>', 'var(--mo)')}
<div class="pb" style="flex:1;display:grid;grid-template-columns:1fr 130px;gap:10px;padding:10px;min-height:0"><div class="gw">${fillWell(LW, LH, hline(LH / 2, LW) + `<path d="${path(lp)}" stroke="var(--mo)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`)}<i class="pt" style="left:30%;top:75%"></i></div>
<div style="display:flex;flex-direction:column;justify-content:space-between"><div class="kg2">${knob('Rate', '2.0 Hz', 0.4, { c: 'var(--mo)', size: 30 })}${knob('Shape', 'Sine', 0, { c: 'var(--mo)', size: 30 })}${knob('Phase', '0%', 0, { c: 'var(--mo)', size: 30 })}</div>
<div class="row" style="gap:10px;justify-content:center"><span class="mu">Sync</span><span class="mono" style="padding:2px 8px;border:1px solid var(--mo);border-radius:4px;background:color-mix(in srgb, var(--mo) 18%, transparent)">Retrig</span></div></div></div></section>`;
  const FW = 260, FH = 75;
  const fpts: [number, number][] = [];
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    fpts.push([t * FW, 20 - (t > 0.6 && t < 0.86 ? Math.sin(((t - 0.6) / 0.26) * Math.PI) * 4 : 0) + (t > 0.86 ? Math.pow((t - 0.86) / 0.14, 1.6) * 30 : 0)]);
  }
  const filter = panel('Filter', `<div class="gw" style="flex:1;margin:10px">${fillWell(FW, FH, `<path d="${path(fpts)}L${FW} ${FH}L0 ${FH}Z" fill="var(--ac)" fill-opacity="0.14"/><path d="${path(fpts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`)}<i class="hd-pt" style="left:86%;top:24%"></i></div>
<div class="knobs" style="padding:0 0 10px">${knob('Cutoff', '8.0 kHz', 0.8, { size: 30 })}${knob('Res', '10%', 0.1, { size: 30 })}${knob('Drive', '0%', 0, { size: 30 })}${knob('Key', '0%', 0, { size: 30 })}</div>`,
    { sub: 'LP 24', right: '<span class="chip tx">Main</span>', style: 'width:289px;flex:none;display:flex;flex-direction:column' });

  // Seven octaves of keys, C1 to B7, with C, E and G above middle C held.
  const whites = 49, held = new Set([21, 23, 25]);
  let keys = '';
  for (let i = 0; i < whites; i++) keys += `<i class="wk${held.has(i) ? ' on' : ''}" style="left:${f1((i / whites) * 100)}%;width:${f1(100 / whites - 0.12)}%">${i % 7 === 0 ? `<span>C${i / 7 + 1}</span>` : ''}</i>`;
  for (let i = 0; i < whites - 1; i++) if (![2, 6].includes(i % 7)) keys += `<i class="bk" style="left:${f1(((i + 0.68) / whites) * 100)}%;width:${f1((100 / whites) * 0.62)}%"></i>`;

  const voices = `<span class="mono mu" style="font-size:11px">3 / 16 voices</span><span class="mt" style="width:60px"><i style="width:19%;background:var(--ac)"></i></span>`;
  const html = `${instrumentHeader('Granular', ['Grains', 'FX', 'Matrix', 'Global'], voices)}
<div class="bd" style="display:flex;flex-direction:column;gap:12px;padding:12px">
<div style="height:340px;flex:none;display:flex;gap:12px">${sample}${grain}</div>
<div style="flex:1;min-height:0;display:flex;gap:12px">${envelope}${lfo}${filter}</div></div>
<div class="kb" style="margin:0">${keys}</div>
${instrumentFooter('Poly 16 · Glide 0 ms')}`;
  return { id: 'granular', width: 1200, height: 704, html };
}

// ---- Drum Machine ---------------------------------------------------------------------

function drumMachine(): Preview {
  // The pattern: each pad's steps (1–16) at full, most or some of their velocity.
  const pads: [string, Record<number, number>][] = [
    ['Kick', { 1: 1, 5: 0.8, 9: 1, 13: 0.8, 16: 0.6 }],
    ['Snare', { 5: 1, 13: 1 }],
    ['Clap', { 5: 0.8, 13: 0.8, 16: 0.6 }],
    ['Closed Hat', { 1: 0.8, 3: 0.8, 4: 0.6, 5: 0.8, 7: 0.8, 8: 0.6, 9: 0.8, 11: 0.8, 12: 0.6, 13: 0.8, 15: 0.8, 16: 0.8 }],
    ['Open Hat', { 3: 0.8, 7: 0.8, 11: 0.8, 15: 0.8 }],
    ['Low Tom', { 11: 0.8, 14: 0.8 }],
    ['High Tom', { 14: 0.8, 16: 0.8 }],
    ['Rim', { 4: 0.6, 11: 0.6 }],
  ];
  const playing = 6;
  const cells = (fill: (s: number) => string) =>
    Array.from({ length: 16 }, (_, i) => `<div style="flex:1;${i && i % 4 === 0 ? 'margin-left:6px;' : ''}${fill(i + 1)}"></div>`).join('');
  const numbers = `<div class="row mono" style="gap:5px;height:22px;font-size:11px"><span style="width:96px;flex:none"></span>${Array.from({ length: 16 }, (_, i) => `<span style="flex:1;text-align:center;${i && i % 4 === 0 ? 'margin-left:6px;' : ''}${i + 1 === playing ? 'color:var(--tx);font-weight:600' : 'color:var(--mu)'}">${i + 1}</span>`).join('')}</div>`;
  const rows = pads.map(([name, steps], p) => `<div style="flex:1;display:flex;gap:5px;min-height:0">
<span class="row" style="width:96px;flex:none;gap:8px;padding:0 10px;border-radius:3px;font-size:12px;${p ? '' : 'background:color-mix(in srgb, var(--ac) 12%, transparent)'}">${dot(p ? 'var(--mu)' : 'var(--ac)')}${name}</span>
${cells((s) => `border-radius:2px;background:${steps[s] ? `color-mix(in srgb, var(--ac) ${steps[s] * 100}%, var(--panel))` : 'var(--el)'}`)}</div>`).join('');
  const patternRight = `${selector('16', 70)}<span class="mu" style="margin-left:6px">Swing</span><span class="mono">8%</span>${button('Copy')}${button('Clear')}`;
  const pattern = panel('Pattern', `<div style="flex:1;display:flex;flex-direction:column;gap:5px;padding:8px 12px 12px;min-height:0">${numbers}${rows}</div>`,
    { sub: 'click a step to play it, drag up or down for its velocity', right: patternRight, style: 'flex:1;display:flex;flex-direction:column' });

  // The kick's lane: each step's velocity, the step playing lit.
  const kick = pads[0][1];
  const lane = Array.from({ length: 16 }, (_, i) => {
    const s = i + 1, v = kick[s];
    const bar = v
      ? `<i style="position:absolute;left:8%;right:8%;bottom:6px;height:calc((100% - 12px) * ${v});border-radius:2px;background:color-mix(in srgb, var(--ac) ${v * 100}%, var(--panel));${s === 1 ? 'box-shadow:0 0 0 2px var(--tx)' : ''}"></i>`
      : `<i style="position:absolute;left:8%;right:8%;bottom:6px;height:7px;border-radius:2px;background:var(--el)"></i>`;
    return `<div style="position:relative;flex:1;${i && i % 4 === 0 ? 'border-left:1px solid var(--bd);' : ''}${s === playing ? 'background:color-mix(in srgb, var(--ac) 8%, transparent);' : ''}">${bar}</div>`;
  }).join('');
  const laneRight = `<span class="mu">Steps</span>${selector('16', 70)}<span class="mu" style="margin-left:6px">Repeat step 1</span>${seg(['×1', '×2', '×3', '×4'], 0, 'mod')}`;
  const lanePanel = panel('Kick', `<div class="gw" style="flex:1;margin:10px 12px"><div class="well" style="position:absolute;inset:0;display:flex">${lane}</div><span class="gl" style="right:8px;top:6px">velocity</span></div>`,
    { sub: 'each step’s velocity', right: laneRight, style: 'height:140px;flex:none;display:flex;flex-direction:column' });

  // The kick's sound: its wave, the pitch falling under it and the level dashed over it.
  const VW = 300, VH = 260, mid = VH * 0.5;
  const wave: [number, number][] = [], pitch: [number, number][] = [], level: [number, number][] = [];
  let ph = 0;
  for (let i = 0; i <= 1200; i++) {
    const t = i / 1200;
    const hz = 14 + 70 * Math.exp(-t / 0.05);
    ph += (hz / 1200) * 2 * Math.PI;
    const amp = 0.44 * VH * Math.exp(-t / 0.4);
    wave.push([t * VW, mid - amp * Math.sin(ph)]);
    if (i % 12 === 0) {
      pitch.push([t * VW, VH * 0.82 - VH * 0.72 * Math.exp(-t / 0.06)]);
      level.push([t * VW, mid - 0.44 * VH * Math.exp(-t / 0.4)]);
    }
  }
  const voiceSvg = hline(mid, VW) +
    `<line x1="${VW * 0.7}" y1="0" x2="${VW * 0.7}" y2="${VH}" stroke="var(--bd)" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(level)}" stroke="var(--mu)" stroke-opacity="0.7" stroke-width="1.2" stroke-dasharray="4 4" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(wave)}" stroke="var(--ac)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(pitch)}" stroke="var(--mo)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>`;
  const voiceLabels = `<span class="gl" style="right:52px;top:8px;color:var(--mo)">pitch</span><span class="gl" style="right:10px;top:8px;color:var(--tx)">level</span><span class="gl" style="right:10px;bottom:8px">300 ms</span>`;
  const sound = panel('Kick', `<div class="row" style="gap:8px;padding:10px 12px 8px"><span class="mu" style="width:52px">Source</span>${seg(['Synth', 'Sample'], 0)}<span class="sp"></span>${selector('909 Kick', 118)}</div>
<div class="gw" style="height:264px;flex:none;margin:0 10px">${fillWell(VW, VH, voiceSvg)}${voiceLabels}</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);row-gap:10px;padding:14px 0 10px">${knob('Tune', '48 Hz', 0.35, { size: 30 })}${knob('Decay', '180 ms', 0.4, { size: 30 })}${knob('Pitch', '+28 st', 0.56, { c: 'var(--mo)', size: 30 })}${knob('Sweep', '25 ms', 0.3, { c: 'var(--mo)', size: 30 })}${knob('Click', '40%', 0.4, { size: 30 })}${knob('Drive', '25%', 0.25, { size: 30 })}${knob('Tone', '6.4 kHz', 0.72, { size: 30 })}${knob('Noise', '0%', 0, { size: 30 })}</div>
<div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr) 110px;align-items:center;border-top:1px solid var(--bs);padding:0 10px 0 0">${knob('Level', '0.0 dB', 0.75, { size: 30 })}${knob('Pan', 'C', 0.5, { size: 30, bi: true })}${knob('Bus A', '−∞', 0, { c: 'var(--mo)', size: 30 })}
<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><span class="mu" style="font-size:10px">Choke</span>${seg(['–', '1', '2'], 0)}</div></div>`,
    { sub: 'pad 1 · C1', right: button('Play'), style: 'display:flex;flex-direction:column' });

  const patterns = `<span class="mono mu" style="font-size:12px;letter-spacing:0.04em">PATTERN</span>${seg(['A', 'B', 'C', 'D'], 0)}`;
  const html = `${instrumentHeader('Drum Machine', ['Kit', 'FX', 'Mixer', 'Global'], patterns)}
<div class="bd" style="display:grid;grid-template-columns:1fr 329px;gap:12px;padding:12px"><div class="col" style="gap:12px">${pattern}${lanePanel}</div>${sound}</div>
${instrumentFooter('8 pads · 120 BPM (song)')}`;
  return { id: 'drum-machine', width: 1200, height: 704, html };
}

// ---- Drive ----------------------------------------------------------------------------

function drive(): Preview {
  // The curve: soft on top, harder below with the bias, and where the drive and the signal
  // sit on it.
  const shape = (x: number) => (x >= 0 ? 0.82 : 0.97) * (Math.tanh(2.8 * x) / Math.tanh(2.8));
  const CW = 280, CH = 280;
  const cx = (x: number) => ((x + 1) / 2) * CW, cy = (y: number) => ((1 - y) / 2) * CH;
  const curve: [number, number][] = [];
  for (let i = 0; i <= 120; i++) { const x = -1 + (2 * i) / 120; curve.push([cx(x), cy(shape(x))]); }
  const cs = `<line x1="${CW / 2}" y1="0" x2="${CW / 2}" y2="${CH}" stroke="var(--bs)" vector-effect="non-scaling-stroke"/>` + hline(CH / 2, CW) +
    `<line x1="0" y1="${CH}" x2="${CW}" y2="0" stroke="var(--mu)" stroke-opacity="0.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(curve)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const at = (x: number) => `left:${f1((cx(x) / CW) * 100)}%;top:${f1((cy(shape(x)) / CH) * 100)}%`;
  const curveLabels = `<span class="gl" style="left:calc(50% + 10px);top:8px">out</span><span class="gl" style="right:10px;top:calc(50% - 22px)">in →</span>` +
    `<i class="pt" style="width:10px;height:10px;background:var(--mo);${at(0.5)}"></i><i class="pt" style="width:7px;height:7px;${at(0.56)}"></i>`;

  // The waveform before and after, and the harmonics a sine comes out with.
  const WW = 340, WH = 135;
  const before: [number, number][] = [], after: [number, number][] = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    before.push([t * WW, WH / 2 - 0.42 * WH * Math.sin(2 * Math.PI * (3 * t + 0.1))]);
    after.push([t * WW, WH / 2 - (0.42 * WH * shape(0.7 * Math.sin(2 * Math.PI * (3 * t + 0.16)))) / shape(0.7)]);
  }
  const ws = hline(WH / 2, WW) + `<path d="${path(before)}" stroke="var(--mu)" stroke-opacity="0.7" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/><path d="${path(after)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const harmonics = [1, 0.64, 0.79, 0.54, 0.64, 0.42, 0.48, 0.31, 0.33, 0.19, 0.19, 0.07];
  const hs = harmonics.map((h, i) => `<rect x="${f1(8 + i * 28.6)}" y="${f1(WH - 2 - h * WH * 0.84)}" width="13" height="${f1(h * WH * 0.84)}" fill="${i ? 'var(--mo)' : 'var(--ac)'}" fill-opacity="${i ? 0.8 : 1}"/>`).join('');

  const shapeRight = seg(['Tape', 'Tube', 'Clip', 'Diode', 'Fold', 'Fuzz', 'Crush'], 0);
  const shapePanel = panel('Shape', `<div class="pb" style="flex:1;display:grid;grid-template-columns:285px 1fr;gap:12px;padding:10px;min-height:0"><div class="gw">${fillWell(CW, CH, cs)}${curveLabels}</div>
<div style="display:flex;flex-direction:column;gap:12px;min-height:0"><div class="gw" style="flex:1">${fillWell(WW, WH, ws)}<span class="gl" style="left:8px;top:8px">in <span style="color:var(--ac)">out</span></span></div><div class="gw" style="flex:1">${fillWell(WW, WH, hs)}<span class="gl" style="right:8px;top:8px">harmonics added</span></div></div></div>`,
    { sub: 'drag the dot to drive harder', right: shapeRight, style: 'flex:1;display:flex;flex-direction:column' });

  const group = (name: string, knobs: string, style: string, c = 'var(--mu)') =>
    `<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;${style}"><span style="font-size:10px;letter-spacing:0.06em;color:${c}">${name}</span><div class="knobs" style="flex:1;align-items:center">${knobs}</div></div>`;
  const controls = `<section class="p" style="display:flex;flex:none;height:111px">
${group('DRIVE', knob('Drive', '+18 dB', 0.6) + knob('Bias', '10%', 0.1) + knob('Character', '40%', 0.4), 'width:322px')}
${group('DYNAMICS', knob('Bloom', '30%', 0.3, { c: 'var(--mo)' }) + knob('Sag', '20%', 0.2, { c: 'var(--mo)' }), 'width:170px;border-left:1px solid var(--bs)', 'var(--mo)')}
${group('OUT', knob('Mix', '100%', 1) + knob('Output', '0.0 dB', 0.67), 'flex:1;border-left:1px solid var(--bs)')}</section>`;

  // After: a tilt down and a little air on top.
  const AW = 230, AH = 90, top = AH * 0.3;
  const g = freqGrid(AW, AH, false);
  const tilt: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const hz = 20 * Math.pow(1000, i / 120);
    const db = -2 * (Math.log10(hz / 20) / 3) + 1.4 / (1 + Math.pow(9000 / hz, 2));
    tilt.push([(i / 120) * AW, top - db * 4]);
  }
  const ax = (hz: number) => f1((g.x(hz) / AW) * 100);
  const afterWell = `<div class="gw" style="flex:1">${fillWell(AW, AH, g.s + `<path d="${path(tilt)}L${AW} ${AH}L0 ${AH}Z" fill="var(--mo)" fill-opacity="0.14"/><path d="${path(tilt)}" stroke="var(--mo)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`)}
<i class="hd-pt" style="left:${ax(4000)}%;top:${f1(((top + 7.2) / AH) * 100)}%;border-color:var(--mo)"></i><i class="hd-pt" style="left:${ax(15000)}%;top:${f1(((top + 4.6) / AH) * 100)}%;border-color:var(--mo)"></i>
<span class="gl" style="left:${ax(100)}%;bottom:4px">100</span><span class="gl" style="left:${ax(1000)}%;bottom:4px">1k</span><span class="gl" style="left:${ax(10000)}%;bottom:4px">10k</span></div>`;

  const html = `${header('Drive')}
<div class="bd" style="display:grid;grid-template-columns:1fr 258px;gap:13px"><div class="col">${shapePanel}${controls}</div><div class="col">
${panel('Before', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0">${toneWell(230, 90, 60, 12000, 2, 'var(--ac)', 'flex:1')}</div><div class="knobs" style="padding:12px 0">${knob('Low cut', '60.0 Hz', 0.25)}${knob('High cut', '12.0 kHz', 0.8)}</div>`, { sub: 'what drives it', style: 'flex:1;display:flex;flex-direction:column' })}
${panel('After', `<div class="pb" style="padding:10px 10px 0;flex:1;display:flex;min-height:0">${afterWell}</div><div class="knobs" style="padding:12px 0">${knob('Tone', '-2 dB', 0.42, { c: 'var(--mo)', bi: true })}${knob('Air', '+1 dB', 0.58, { c: 'var(--mo)', bi: true })}</div>`, { sub: 'tone', right: `<span class="mu" style="margin-right:4px">Auto gain</span>${toggle(true)}`, style: 'flex:1;display:flex;flex-direction:column' })}
</div></div>${footer}`;
  return { id: 'drive', width: 960, height: 560, html };
}

// ---- Analyzer -------------------------------------------------------------------------

function analyzer(): Preview {
  // The spectrum of a mix, tilted 4.5 dB an octave so it reads nearly flat, its peaks just
  // above it, and the reference track's on the sidechain below.
  const W = 620, H = 265;
  const g = freqGrid(W, H);
  const y = (db: number) => (Math.min(0, db) / -96) * H;
  const rnd = seeded(23);
  const mix: [number, number][] = [], peak: [number, number][] = [], ref: [number, number][] = [];
  for (let i = 0; i <= 240; i++) {
    const t = i / 240, oct = t * 10;
    const kick = 13 * Math.exp(-Math.pow((oct - 1.7) / 0.45, 2));
    const jag = t > 0.3 ? (rnd() - 0.5) * 6 : (rnd() - 0.5) * 1.5;
    const db = -47 + kick + 3 * Math.sin(t * 9) * (t > 0.3 ? 1 : 0.3) - (t > 0.75 ? (t - 0.75) * 18 : 0) + (t > 0.93 ? (t - 0.93) * 60 : 0) + jag;
    mix.push([t * W, y(db)]);
    peak.push([t * W, y(db + 2 + rnd() * 1.5)]);
    const rdb = -55 + 2 * Math.sin(t * 5) + 4 * Math.exp(-Math.pow((t - 0.55) / 0.15, 2)) - (t > 0.75 ? (t - 0.75) * 30 : 0) + (rnd() - 0.5) * (t > 0.3 ? 3 : 1);
    ref.push([t * W, y(rdb)]);
  }
  let svg = g.s;
  for (const d of [-12, -24, -36, -48, -60, -72, -84]) svg += hline(y(d), W);
  svg += `<path d="${path(mix)}L${W} ${H}L0 ${H}Z" fill="var(--ac)" fill-opacity="0.1"/>` +
    `<path d="${path(peak)}" stroke="var(--mu)" stroke-opacity="0.55" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(ref)}" stroke="var(--mo)" stroke-width="1.5" fill="none" vector-effect="non-scaling-stroke"/>` +
    `<path d="${path(mix)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const pct = (db: number) => f1((y(db) / H) * 100);
  const labels = [-12, -24, -36, -48, -60, -72].map((d) => `<span class="gl" style="right:8px;top:calc(${pct(d)}% - 15px)">${String(d).replace('-', '−')}</span>`).join('') +
    [[50, '50'], [100, '100'], [200, '200'], [500, '500'], [1000, '1k'], [2000, '2k'], [5000, '5k'], [10000, '10k']].map(([hz, l]) => `<span class="gl" style="left:calc(${f1((g.x(hz as number) / W) * 100)}% + 4px);bottom:8px">${l}</span>`).join('') +
    `<span class="gl" style="left:10px;top:8px;color:var(--tx)"><i class="dt" style="background:var(--ac);margin-right:5px"></i>this track&nbsp;&nbsp;<span style="color:var(--mo)"><i class="dt" style="background:var(--mo);margin-right:5px"></i>reference: sidechain</span>&nbsp;&nbsp;<span class="mu">— peak</span></span>` +
    `<span style="position:absolute;right:72px;top:6px">${button('Hold', 'height:20px')}</span>`;
  const spectrumRight = `<span class="mu">Compare</span>${selector('Sidechain', 112)}${seg(['Fast', 'Slow'], 1)}${selector('4.5 dB/oct', 112)}`;
  const spectrum = panel('Spectrum', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`,
    { sub: 'hover for frequency', right: spectrumRight, style: 'flex:1;display:flex;flex-direction:column' });

  // Thirty seconds of short-term loudness against the streaming target.
  const LW = 620, LH = 75, ly = (l: number) => LH * 0.5 - (l + 14) * 4;
  const lpts: [number, number][] = [];
  for (let i = 4; i <= 300; i++) lpts.push([(i / 300) * LW, ly(-11.4 + 0.5 * Math.sin(i / 23) + 0.3 * Math.sin(i / 7))]);
  const ls = `<line x1="0" y1="${f1(ly(-14))}" x2="${LW}" y2="${f1(ly(-14))}" stroke="var(--mo)" stroke-width="1.2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/><path d="${path(lpts)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  const history = panel('Loudness', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(LW, LH, ls)}<span class="gl" style="left:8px;top:calc(${f1((ly(-14) / LH) * 100)}% - 16px);color:var(--mo);background:var(--bg);padding:0 4px">−14 LUFS</span><span class="gl" style="left:8px;bottom:6px">−30 s</span><span class="gl" style="right:8px;bottom:6px">now</span></div></div>`,
    { sub: 'the last 30 s', right: seg(['Stream −14', 'CD −9', 'Film −23'], 0, 'mod'), style: 'height:129px;flex:none;display:flex;flex-direction:column' });

  const readout = panel('Loudness', `<div style="padding:12px 12px 8px;display:flex;flex-direction:column;gap:6px"><span class="mu" style="font-size:10px;letter-spacing:0.06em">INTEGRATED</span>
<div class="row" style="gap:6px;align-items:baseline"><span class="mono" style="font-size:34px;line-height:1;color:var(--ac)">−10.4</span><span class="mono mu">LUFS</span><span class="sp"></span>${button('Reset', 'color:var(--tx)')}</div>
<div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${meter('Momentary', 0.58, '−12.4', 'var(--ac)', 76)}${meter('Short-term', 0.59, '−12.2', 'var(--ac)', 76)}${meter('True peak', 0.88, '−1.0', 'var(--ac)', 76)}${meter('Range', 0.17, '3.5 LU', 'var(--mo)', 76)}</div></div>`,
    { style: 'flex:none' });

  // The vectorscope: a narrow cloud standing up the middle.
  const SW = 257, SH = 132, r = SH / 2;
  let scope = `<line x1="${SW / 2}" y1="0" x2="${SW / 2}" y2="${SH}" stroke="var(--bs)" vector-effect="non-scaling-stroke"/>` + hline(SH / 2, SW) +
    `<path d="M${SW / 2 - r} 0L${SW / 2 + r} ${SH}M${SW / 2 + r} 0L${SW / 2 - r} ${SH}" stroke="var(--bd)" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  for (let i = 0; i < 420; i++) scope += `<rect x="${f1(SW / 2 + gauss() * 22)}" y="${f1(SH / 2 + gauss() * 40 - 6)}" width="1.4" height="1.4" fill="var(--ac)" fill-opacity="0.75"/>`;
  const stereo = panel('Stereo', `<div class="gw" style="flex:1;margin:10px">${fillWell(SW, SH, scope)}<span class="gl" style="left:8px;top:6px">L</span><span class="gl" style="left:calc(50% + 5px);top:6px">M</span><span class="gl" style="right:8px;top:6px">R</span><span class="gl" style="left:8px;bottom:6px">width 35%</span></div>
<div class="row" style="gap:8px;padding:0 12px 10px"><span class="mono mu" style="font-size:11px">−1</span><span class="mt" style="flex:1;position:relative"><i style="position:absolute;left:50%;width:32%;background:var(--ac)"></i></span><span class="mono mu" style="font-size:11px">+1</span><span class="mono" style="font-size:13px">+0.65</span></div>`,
    { right: seg(['Scope', 'Width'], 0), style: 'flex:1;display:flex;flex-direction:column' });

  const html = `${header('Analyzer')}
<div class="bd" style="display:grid;grid-template-columns:1fr 279px;gap:13px"><div class="col">${spectrum}${history}</div><div class="col">${readout}${stereo}</div></div>
<div class="ft"><span class="mono">Hover the spectrum for a frequency · Double-click it to drop the peaks · Hold keeps it to compare</span><span class="mono mu">Theme: <span class="tx" data-theme-name>Machai</span></span></div>`;
  return { id: 'analyzer', width: 960, height: 560, html };
}

// ---- Gain -----------------------------------------------------------------------------

function gain(): Preview {
  // The big knob, +3.5 dB of ±24 dB.
  const a = (3.5 / 24) * 135;
  const rad = ((a - 90) * Math.PI) / 180;
  const big = `<svg viewBox="0 0 104 104" width="104" height="104"><path d="${arc(52, 52, 46, -135, 135)}" stroke="var(--el)" stroke-width="8" fill="none"/><path d="${arc(52, 52, 46, 0, a)}" stroke="var(--ac)" stroke-width="8" fill="none"/>
<circle cx="52" cy="52" r="34" fill="var(--el)"/><line x1="${f1(52 + 18 * Math.cos(rad))}" y1="${f1(52 + 18 * Math.sin(rad))}" x2="${f1(52 + 30 * Math.cos(rad))}" y2="${f1(52 + 30 * Math.sin(rad))}" stroke="var(--ac)" stroke-width="3"/></svg>`;
  const bar = (f: number, c: string) => `<span style="position:relative;width:8px;height:100%;border-radius:4px;background:var(--el);overflow:hidden"><i style="position:absolute;left:0;right:0;bottom:0;height:${f * 100}%;border-radius:4px;background:${c}"></i></span>`;
  const meters = `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 16px 26px 0"><div style="flex:1;display:flex;gap:14px"><div style="display:flex;gap:4px">${bar(0.68, 'var(--mu)')}${bar(0.71, 'var(--mu)')}</div><div style="display:flex;gap:4px">${bar(0.75, 'var(--ac)')}${bar(0.77, 'var(--ac)')}</div></div>
<div class="row mono mu" style="gap:22px;font-size:11px"><span>IN</span><span>OUT</span></div></div>`;
  const gainPanel = panel('Gain', `<div style="flex:1;display:flex;min-height:0"><div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">${big}<span class="mu" style="margin-top:8px">Gain</span><span class="mono" style="font-size:18px">+3.5 dB</span><div style="margin-top:8px">${seg(['±12 dB', '±24 dB', '±48 dB'], 1)}</div></div>${meters}</div>`,
    { style: 'display:flex;flex-direction:column' });

  const toggles = ['Phase L', 'Phase R', 'Swap', 'Mono', 'DC cut', 'Mute']
    .map((t) => `<span class="mono" style="height:26px;display:grid;place-items:center;border:1px solid ${t === 'DC cut' ? 'var(--ac)' : 'var(--bd)'};border-radius:4px;font-size:11px;${t === 'DC cut' ? 'background:var(--as);color:var(--tx)' : 'color:var(--mu)'}">${t}</span>`).join('');
  const stereo = panel('Stereo', `<div class="knobs" style="padding:14px 0 6px">${knob('Width', '100%', 0.5)}${knob('Pan', 'C', 0.5)}${knob('Bass mono', 'off', 0, { dim: true })}</div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:18px 12px 0">${toggles}</div>
<div class="row" style="gap:8px;margin-top:auto;padding:0 12px 12px">${button('Match loudness', 'height:24px')}<span class="mu">out as loud as in</span></div>`,
    { c: 'var(--mo)', style: 'display:flex;flex-direction:column' });

  const readout = `<span class="row mono" style="margin-left:auto;gap:10px;font-size:12px"><span class="mu">OUT</span>−14.2 dB</span>`;
  const html = `${header('Gain', readout).replace('class="preset"', 'class="preset" style="width:200px"').replace('</span> Default</span>', '</span> Default •</span>')}
<div class="bd" style="display:grid;grid-template-columns:353px 1fr;gap:13px">${gainPanel}${stereo}</div>${footer}`;
  return { id: 'gain', width: 640, height: 360, html };
}

// ---- Tuner ----------------------------------------------------------------------------

function tuner(): Preview {
  // The A string, 8 cents flat, after the low E has been tuned.
  const cents = -8;
  const x = (c: number) => 50 + c * 0.9; // ±50 cents across 90% of the scale
  let ticks = '';
  for (let c = -50; c <= 50; c += 5) {
    const major = c % 25 === 0;
    ticks += `<i style="position:absolute;left:${f1(x(c))}%;top:${major ? 0 : 6}px;width:1px;height:${major ? 36 : 24}px;background:${c === 0 ? 'var(--tx)' : 'var(--bd)'};z-index:1"></i>`;
  }
  const scale = `<div style="position:relative;height:36px;margin:0 12px">
<i style="position:absolute;left:calc(${x(0)}% - 11px);top:0;width:22px;height:36px;border-radius:3px;background:var(--as)"></i>${ticks}
<i style="position:absolute;left:${f1(x(cents))}%;width:${f1(x(0) - x(cents))}%;top:16px;height:4px;background:var(--mo);opacity:0.45"></i>
<i style="position:absolute;left:${f1(x(cents))}%;top:18px;width:18px;height:18px;margin:-9px;border-radius:50%;background:var(--mo);box-shadow:0 0 0 3px var(--bg);z-index:2"></i></div>
<div class="mono mu" style="position:relative;height:16px;margin:4px 12px 0;font-size:11px">${[-50, -25, 0, 25, 50].map((c) => `<span style="position:absolute;left:${f1(x(c))}%;transform:translateX(-50%);${c ? '' : 'color:var(--tx)'}">${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c)}</span>`).join('')}</div>`;
  const strings = ([['E', 2], ['A', 2], ['D', 3], ['G', 3], ['B', 3], ['E', 4]] as const)
    .map(([n, o], i) => `<span class="row" style="flex:1;height:32px;justify-content:center;gap:2px;border:1px solid ${i === 1 ? 'var(--ac)' : 'var(--bd)'};border-radius:4px;${i === 1 ? 'background:var(--as);color:var(--ac)' : i ? 'color:var(--mu)' : ''}"><b style="font-size:13px">${n}</b><span style="font-size:9px;opacity:0.8">${o}</span>${i === 0 ? '<span style="color:var(--ac);margin-left:5px">✓</span>' : ''}</span>`)
    .join('');
  const tri = (dir: 'r' | 'l', c: string) => `<svg width="14" height="16" viewBox="0 0 14 16"><path d="${dir === 'r' ? 'M1 1L13 8L1 15Z' : 'M13 1L1 8L13 15Z'}" fill="${c}"/></svg>`;
  const note = panel('Note', `<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:8px 0 12px">
<div class="row" style="justify-content:center;gap:40px;margin-top:6px">${tri('r', 'var(--mo)')}<span class="row" style="align-items:baseline;gap:2px"><b style="font-size:64px;line-height:1;letter-spacing:-0.02em">A</b><span class="mu" style="font-size:24px">2</span></span>${tri('l', 'var(--el)')}</div>
<div class="mono" style="text-align:center;font-size:12px"><span style="color:var(--mo)">−8 ct flat</span><span class="mu"> · 109.48 Hz</span></div>
<div>${scale}</div><div class="row" style="gap:6px;padding:0 12px">${strings}</div></div>`,
    { right: seg(['Needle', 'Strobe'], 0), style: 'display:flex;flex-direction:column' });
  const settings = panel('Settings', `<div style="flex:1;display:flex;flex-direction:column;gap:10px;padding:12px">
<div class="row" style="gap:10px"><span class="mu" style="width:40px">Mode</span>${seg(['Strings', 'Chromatic'], 0)}</div>
<div class="knobs">${knob('A4', '440 Hz', 0.5)}${knob('Transpose', '0 st', 0.5)}</div>
${button('Mute output', 'justify-content:center;height:26px')}<span class="mu" style="margin-top:-2px">silent while you tune, on a live track</span>
<div class="row" style="gap:10px;margin-top:auto"><span class="mu" style="width:40px">Input</span><span class="mt" style="flex:1"><i style="width:65%;background:var(--mu)"></i></span><span class="mono" style="width:30px;text-align:right">−21</span></div></div>`,
    { c: 'var(--mo)', style: 'display:flex;flex-direction:column' });

  const readout = `<span class="row mono" style="margin-left:auto;gap:10px;font-size:12px"><span class="mu">A4</span>440 Hz</span>`;
  const html = `${header('Tuner', readout).replace('class="preset"', 'class="preset" style="width:200px"').replace('<span class="mu">Init /</span> Default', '<span class="mu">Guitar /</span> Standard')}
<div class="bd" style="display:grid;grid-template-columns:383px 1fr;gap:13px">${note}${settings}</div>${footer}`;
  return { id: 'tuner', width: 640, height: 360, html };
}

// ---- Vocoder --------------------------------------------------------------------------

function vocoder(): Preview {
  // 24 bands: how much of the voice each hears, behind what it lets out of the synth.
  const voice = [0.1, 0.3, 0.46, 0.26, 0.3, 0.5, 0.43, 0.6, 0.68, 0.65, 0.55, 0.4, 0.32, 0.33, 0.48, 0.47, 0.47, 0.39, 0.29, 0.22, 0.15, 0.08, 0.02, 0];
  const out = [0, 0, 0, 0, 0.07, 0.48, 0.49, 0.68, 0.82, 0.68, 0.55, 0.43, 0.29, 0.28, 0.41, 0.39, 0.38, 0.27, 0.15, 0.07, 0, 0, 0, 0];
  const W = 630, H = 280, n = voice.length, col = W / n;
  let svg = hline(H * 0.25, W) + hline(H * 0.5, W) + hline(H * 0.75, W);
  voice.forEach((v, i) => {
    if (v > 0) svg += `<rect x="${f1(i * col + 2)}" y="${f1(H - v * H)}" width="${f1(col - 4)}" height="${f1(v * H)}" fill="var(--mo)" fill-opacity="0.22"/>`;
  });
  out.forEach((v, i) => {
    svg += `<rect x="${f1(i * col + col * 0.22)}" y="${f1(H - Math.max(v, 0.006) * H)}" width="${f1(col * 0.56)}" height="${f1(Math.max(v, 0.006) * H)}" rx="1" fill="var(--ac)"/>`;
  });
  // The synthesis filters along the bottom.
  for (let i = 0; i < n; i++) {
    const pts: [number, number][] = [];
    for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push([i * col - col * 0.5 + u * col * 2, H - 22 * Math.exp(-Math.pow((u - 0.5) / 0.22, 2))]); }
    svg += `<path d="${path(pts)}" stroke="var(--mu)" stroke-opacity="0.35" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
  }
  const at = (hz: number) => f1((Math.log(hz / 80) / Math.log(12000 / 80)) * 100);
  const labels = [[100, '100 Hz'], [300, '300'], [1000, '1k'], [3000, '3k']].map(([hz, l]) => `<span class="gl" style="left:${at(hz as number)}%;top:8px;transform:translateX(-50%)">${l}</span>`).join('') +
    `<span class="gl" style="right:10px;top:8px"><i style="display:inline-block;width:8px;height:8px;margin-right:4px;background:var(--mo);opacity:0.6"></i><span style="color:var(--mo)">voice</span>&nbsp;&nbsp;<i style="display:inline-block;width:8px;height:8px;margin-right:4px;background:var(--ac)"></i><span style="color:var(--ac)">out</span></span>`;
  const bands = panel('Bands', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`,
    { sub: 'drag sideways to shift the formants', right: `${seg(['16', '24', '32'], 1)}${button('Freeze')}`, style: 'flex:1;display:flex;flex-direction:column' });

  const group = (name: string, knobs: string, style: string, c = 'var(--mu)') =>
    `<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;${style}"><span style="font-size:10px;letter-spacing:0.06em;color:${c}">${name}</span><div class="knobs" style="flex:1;align-items:center">${knobs}</div></div>`;
  const mo = { c: 'var(--mo)' };
  const controls = `<section class="p" style="display:flex;flex:none;height:117px">
${group('VOICE', knob('Attack', '4 ms', 0.15, mo) + knob('Release', '60 ms', 0.3, mo) + knob('Sibilance', '40%', 0.4, mo) + knob('Emphasis', '+3 dB', 0.25, mo), 'width:403px', 'var(--mo)')}
${group('OUTPUT', knob('Formant', '0 st', 0.5) + knob('Width', '60%', 0.6) + knob('Mix', '100%', 1), 'flex:1;border-left:1px solid var(--bs)')}</section>`;

  const carrier = panel('Carrier', `<div style="padding:12px 12px 0">${seg(['Synth', 'Sidechain'], 0, 'full')}</div>
<div style="flex:1;display:grid;grid-template-columns:repeat(3,1fr);align-content:center;row-gap:10px">${knob('Wave', 'saw', 0)}${knob('Unison', '3', 0.33)}${knob('Detune', '12 ct', 0.3)}${knob('Noise', '15%', 0.15)}${knob('Glide', '0 ms', 0)}${knob('Octave', '0', 0.5)}</div>`,
    { style: 'height:236px;flex:none;display:flex;flex-direction:column' });

  // Three octaves from C2, with C3 E♭3 G3 B♭3 held.
  const whites = 21, heldWhite = new Set([7, 11]), heldBlack = new Set([8, 12]);
  let keys = '';
  for (let i = 0; i < whites; i++) keys += `<i class="wk${heldWhite.has(i) ? ' on' : ''}" style="left:${f1((i / whites) * 100)}%;width:${f1(100 / whites - 0.4)}%">${i % 7 === 0 ? `<span>C${i / 7 + 2}</span>` : ''}</i>`;
  for (let i = 0; i < whites - 1; i++) if (![2, 6].includes(i % 7)) keys += `<i class="bk${heldBlack.has(i) ? ' on' : ''}" style="left:${f1(((i + 0.68) / whites) * 100)}%;width:${f1((100 / whites) * 0.62)}%"></i>`;
  const row = (label: string, body: string) => `<div class="row" style="gap:8px"><span class="mu" style="width:66px">${label}</span>${body}</div>`;
  const notes = panel('Notes', `<div style="flex:1;display:flex;flex-direction:column;gap:10px;padding:12px">
<div class="kb" style="margin:0;height:58px">${keys}</div>${row('Hold', seg(['Off', 'Latch'], 0))}${row('No notes', seg(['Silent', 'Robot'], 1))}
<span class="mu">Robot follows the voice’s own pitch while you hold no notes</span></div>`, { style: 'flex:1;display:flex;flex-direction:column' });

  const chip = `<span class="mono" style="padding:2px 6px;border-radius:3px;font-size:11px;color:var(--ac);background:color-mix(in srgb, var(--ac) 18%, transparent)">C3 E♭3 G3 B♭3</span>`;
  const readout = `<span class="row mono mu" style="margin-left:auto;gap:8px;font-size:11px">PLAYING ${chip}<span style="margin-left:4px">VOICE</span><span class="mt" style="width:54px"><i style="width:70%;background:var(--mo)"></i></span></span>`;
  const html = `${header('Vocoder', readout).replace('<span class="mu">Init /</span> Default', '<span class="mu">Classic /</span> Robot Choir')}
<div class="bd" style="display:grid;grid-template-columns:1fr 269px;gap:13px"><div class="col">${bands}${controls}</div><div class="col">${carrier}${notes}</div></div>${footer}`;
  return { id: 'vocoder', width: 960, height: 560, html };
}

// ---- Tune -----------------------------------------------------------------------------

function tune(): Preview {
  // Four seconds of a phrase in E minor: what was sung, a little off, and what came out.
  const W = 840, H = 420, lo = 45, hi = 60; // A2 to C4
  const rh = H / (hi - lo + 0.6);
  const y = (n: number) => H - (n - lo + 0.3) * rh;
  const inScale = (n: number) => [4, 6, 7, 9, 11, 0, 2].includes(n % 12);
  const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  let svg = '';
  for (let n = lo; n <= hi; n++) {
    if (!inScale(n)) svg += `<rect x="0" y="${f1(y(n) - rh / 2)}" width="${W}" height="${f1(rh)}" fill="#000" fill-opacity="0.18"/>`;
    else svg += hline(y(n), W);
  }
  for (const t of [0.24, 0.48, 0.72]) svg += `<line x1="${t * W}" y1="0" x2="${t * W}" y2="${H}" stroke="var(--bs)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke"/>`;
  const phrase: [number, number, number, number][] = [[0.03, 0.15, 55, 0.15], [0.15, 0.29, 57, 0.12], [0.29, 0.5, 55, 0.18], [0.55, 0.71, 52, 0.3], [0.71, 0.85, 50, 0.22], [0.85, 0.96, 48, 0.35]];
  for (const [a, b, note, off] of phrase) {
    const sung: [number, number][] = [], tuned: [number, number][] = [];
    for (let i = 0; i <= 60; i++) {
      const t = a + ((b - a) * i) / 60;
      const vib = 0.18 * Math.sin((t - a) * 90);
      sung.push([t * W, y(note + off + vib)]);
      tuned.push([t * W, y(note + vib * 0.6 - 0.05)]);
    }
    svg += `<path d="${path(sung)}" stroke="var(--mu)" stroke-opacity="0.8" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/><path d="${path(tuned)}" stroke="var(--ac)" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
  }
  svg += `<line x1="${0.96 * W}" y1="0" x2="${0.96 * W}" y2="${H}" stroke="var(--mu)" stroke-opacity="0.6" vector-effect="non-scaling-stroke"/>`;
  const labels = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(inScale)
    .map((n) => `<span class="gl" style="left:8px;top:calc(${f1((y(n) / H) * 100)}% - 7px);${n === 48 ? 'color:var(--ac)' : n === 60 ? 'color:var(--tx)' : ''}">${names[n % 12]}${Math.floor(n / 12) - 1}</span>`).join('') +
    `<span class="gl" style="right:12px;top:8px">— sung&nbsp;&nbsp;<span style="color:var(--ac)">— tuned</span></span><span class="gl" style="left:44px;bottom:6px">−4 s</span><span class="gl" style="left:calc(96% + 8px);bottom:6px;color:var(--tx)">now</span>`;
  const pitch = panel('Pitch', `<div class="pb" style="padding:10px;flex:1;display:flex;min-height:0"><div class="gw" style="flex:1">${fillWell(W, H, svg)}${labels}</div></div>`,
    { sub: 'what was sung, and what comes out, live', right: `${seg(['4 s', '8 s', '16 s'], 0)}${button('Freeze')}`, style: 'flex:1;display:flex;flex-direction:column' });

  const group = (name: string, knobs: string, style: string, c = 'var(--mu)') =>
    `<div style="display:flex;flex-direction:column;gap:6px;padding:10px 12px;${style}"><span style="font-size:10px;letter-spacing:0.06em;color:${c}">${name}</span><div class="knobs" style="flex:1;align-items:center">${knobs}</div></div>`;
  const mo = { c: 'var(--mo)' };
  const controls = `<section class="p" style="display:flex;flex:none;height:117px">
${group('CORRECTION', knob('Speed', '20 ms', 0.3) + knob('Amount', '100%', 1) + knob('Humanize', '30%', 0.3), 'flex:1')}
${group('VIBRATO', knob('Keep', '60%', 0.6, mo) + knob('Add', '0%', 0, mo) + knob('Rate', '5.5 Hz', 0.5, mo), 'flex:1;border-left:1px solid var(--bs)', 'var(--mo)')}
${group('VOICE', knob('Formant', '0 st', 0.5) + knob('Shift', '0 st', 0.5) + knob('Mix', '100%', 1), 'flex:1;border-left:1px solid var(--bs)')}</section>`;

  // One octave: the notes of E minor lit, F left out.
  const whites = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const white = whites.map((k) => `<span style="flex:1;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;border-radius:0 0 3px 3px;font:10px var(--mono);${k === 'F' ? 'background:var(--el);color:var(--mu)' : 'background:color-mix(in srgb, var(--ac) 75%, var(--panel));color:var(--bg)'}">${k}</span>`).join('');
  const black = [0, 1, 3, 4, 5].map((i) => `<i style="position:absolute;top:0;height:58%;left:calc(${f1(((i + 0.72) / 7) * 100)}% - 1px);width:${f1(56 / 7)}%;border-radius:0 0 3px 3px;background:${i === 3 ? 'color-mix(in srgb, var(--ac) 90%, var(--tx))' : 'var(--bg)'};${i === 3 ? 'box-shadow:0 0 0 1px var(--bg)' : ''}"></i>`).join('');
  const row = (label: string, body: string) => `<div class="row" style="gap:8px"><span class="mu" style="width:52px">${label}</span>${body}</div>`;
  const scale = panel('Scale', `<div style="flex:1;display:flex;flex-direction:column;gap:10px;padding:12px">${row('Key', selector('E', 150))}${row('Scale', selector('Minor', 150))}
<div style="position:relative;flex:1;display:flex;gap:2px;margin-top:4px">${white}${black}</div>
<span class="mu">click a key to leave it out or put it back</span>${row('MIDI', seg(['Off', 'Scale', 'Pitch'], 0))}</div>`, { style: 'height:410px;flex:none;display:flex;flex-direction:column' });
  const bar = (f: number, c: string) => `<span class="mt" style="flex:1"><i style="width:${f * 100}%;background:${c}"></i></span>`;
  const input = panel('Input', `<div style="flex:1;display:flex;flex-direction:column;gap:12px;padding:12px">${row('Voice', seg(['Soprano', 'Alto', 'Tenor', 'Bass'], 1))}
${row('Level', `${bar(0.73, 'var(--mu)')}<span class="mono" style="width:36px;text-align:right">−16</span>`)}${row('Sure', `${bar(1, 'var(--ac)')}<span class="mono" style="width:36px;text-align:right">100%</span>`)}
<span class="mu">how sure it is of the pitch; breaths and noise are left alone. Speed at 0 ms gives the hard, robotic effect.</span></div>`, { c: 'var(--mu)', style: 'flex:1;display:flex;flex-direction:column' });

  const chip = (t: string, on = false) => `<span class="mono" style="padding:2px 6px;border-radius:3px;font-size:11px;${on ? 'color:var(--ac);background:color-mix(in srgb, var(--ac) 18%, transparent)' : 'background:var(--el)'}">${t}</span>`;
  const readout = `<span class="mono mu" style="font-size:11px">SUNG</span>${chip('C3 +36 ct')}<span class="mono mu" style="font-size:11px;margin-left:6px">TUNED</span>${chip('C3', true)}`;
  const html = `${instrumentHeader('Tune', ['Auto', 'Manual'], readout).replace('</span> Default</span>', '</span> Default <span style="color:var(--ac)">•</span></span>')}
<div class="bd" style="display:grid;grid-template-columns:1fr 300px;gap:12px;padding:12px"><div class="col" style="gap:12px">${pitch}${controls}</div><div class="col" style="gap:12px">${scale}${input}</div></div>
${instrumentFooter('Mono · 18 ms latency')}`;
  return { id: 'tune', width: 1200, height: 704, html };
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
  return { id: 'synth', width: 1200, height: 704, html };
}

export const previews: Preview[] = [machai(), granular(), drumMachine(), arpeggiator(), phaser(), sidechain(), eq(), delay(), reverb(), gate(), chorus(), compressor(), limiter(), flanger(), tranceGate(), drive(), analyzer(), gain(), tuner(), vocoder(), tune()];
