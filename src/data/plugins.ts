// The suite. Add a plugin here and it appears on the home carousel and the Plugins page.
// Versions, dates and downloads come from the published releases (see releases.ts).

import { releasesOf, type Release } from './releases';

/** `released`: it has a page and downloads. Until its release is published, its version and
 * download are missing and the pages say it's coming soon. */
/** The families the suite is ordered and numbered by: instruments first, then effects in the
 * order a sound passes through them. Each has ten numbers, 01–09, 11–19 and so on. */
export const sections = [
  { id: 'instruments', name: 'Instruments', first: 1, about: 'Where a sound starts: synths, samplers and drum machines.' },
  { id: 'cleanup', name: 'Cleaning up', first: 11, about: 'Getting a sound right before anything else: tuning, gating, EQ and keeping its level in hand.' },
  { id: 'colour', name: 'Colouring', first: 21, about: 'Giving it character: saturation and the moving, swirling effects.' },
  { id: 'space', name: 'Space', first: 31, about: 'Putting it somewhere: echoes and rooms.' },
  { id: 'utility', name: 'Utility', first: 41, about: 'Tools that do one plain job, like setting a level.' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export type PluginStatus = 'released' | 'in-progress' | 'planned';

export interface Plugin {
  id: string;
  /** Its family, which sets its place and number. */
  section: SectionId;
  /** "01", "13"…: its family's first number plus its place in the family. Set below. */
  number?: string;
  /** The plugin's own name: "Machai", or "Sidechain" for "Sidechain by Machai". */
  name: string;
  /** Whether the full name reads "<name> by Machai". */
  byMachai: boolean;
  kind: string;
  status: PluginStatus;
  /** The plugin's two colours: accent and modulation. None until they're chosen. */
  colors?: [string, string];
  summary: string;
  formats?: string[];
  /** From the latest published release. */
  version?: string;
  released?: Date;
  /** The installer for the latest version. */
  download?: { url: string; file: string; size: string };
  /** Every published release, newest first. */
  releases?: Release[];
  /** Detail page, for released plugins. */
  page?: string;
  screenshot?: string;
  /** The screenshot's size in pixels. */
  screenshotSize?: [number, number];
}

const declared: Plugin[] = [
  {
    id: 'machai',
    section: 'instruments',
    name: 'Machai',
    byMachai: false,
    kind: 'Wavetable synth',
    status: 'released',
    colors: ['#c6f05a', '#62d2ff'],
    summary:
      'Three wavetable oscillators, a filter, three envelopes, four LFOs, a 16-slot mod matrix and nine effects, on one screen.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/machai',
    screenshot: '/images/plugins/machai/oscillators.png',
    screenshotSize: [2400, 1408],
  },
  {
    id: 'granular',
    colors: ['#e86bff', '#ffd166'],
    section: 'instruments',
    name: 'Granular',
    byMachai: true,
    kind: 'Granular synth',
    status: 'planned',
    summary: 'A granular synth with the same interface as Machai: play sounds back as clouds of tiny grains.',
  },
  {
    id: 'drum-machine',
    colors: ['#ffd23f', '#3a86ff'],
    section: 'instruments',
    name: 'Drum Machine',
    byMachai: true,
    kind: 'Drum machine',
    status: 'planned',
    summary: 'A drum machine with the same interface as Machai: synthesised and sampled kits, and a step sequencer.',
  },
  {
    id: 'tune',
    colors: ['#3ddc97', '#f7a8ff'],
    section: 'cleanup',
    name: 'Tune',
    byMachai: true,
    kind: 'Pitch correction',
    status: 'planned',
    summary: 'Pitch correction for vocals with the same interface as Machai, from natural tuning to the hard, robotic effect.',
  },
  {
    id: 'gate',
    colors: ['#ff4d5e', '#e8e4da'],
    section: 'cleanup',
    name: 'Gate',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A noise gate with the same interface as Machai.',
  },
  {
    id: 'eq',
    section: 'cleanup',
    name: 'EQ',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    colors: ['#5aa9ff', '#7cf0b4'],
    summary: 'A six-band EQ you shape by dragging points on the curve, over a live spectrum of what goes in and what comes out.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/eq',
    screenshot: '/images/plugins/eq/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'compressor',
    colors: ['#ff8a3d', '#6fa8dc'],
    section: 'cleanup',
    name: 'Compressor',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A compressor with the same interface as Machai.',
  },
  {
    id: 'sidechain',
    section: 'cleanup',
    name: 'Sidechain',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    colors: ['#ff7a59', '#a98bff'],
    summary: 'Pumping and ducking you draw: set off in time with your song, by MIDI notes or by a sidechain input, with ready-made shapes.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/sidechain',
    screenshot: '/images/plugins/sidechain/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'drive',
    colors: ['#ff4b3e', '#ffa62b'],
    section: 'colour',
    name: 'Drive',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A drive and saturation effect with the same interface as Machai.',
  },
  {
    id: 'chorus',
    colors: ['#c39bff', '#5ee6e0'],
    section: 'colour',
    name: 'Chorus',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A chorus with the same interface as Machai.',
  },
  {
    id: 'phaser',
    section: 'colour',
    name: 'Phaser',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    colors: ['#ff6ac1', '#7a8cff'],
    summary: 'A phaser that shows its notches moving: 2 to 12 stages, feedback, stereo spread and an LFO free or in time with your song.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/phaser',
    screenshot: '/images/plugins/phaser/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'flanger',
    colors: ['#8bd450', '#ff9e7a'],
    section: 'colour',
    name: 'Flanger',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A flanger with the same interface as Machai.',
  },
  {
    id: 'delay',
    colors: ['#2ec4b6', '#ffb547'],
    section: 'space',
    name: 'Delay',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A delay with the same interface as Machai.',
  },
  {
    id: 'reverb',
    colors: ['#4f6bff', '#b8ecff'],
    section: 'space',
    name: 'Reverb',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A reverb with the same interface as Machai.',
  },
  {
    id: 'gain',
    colors: ['#f2f2f2', '#8a8a8a'],
    section: 'utility',
    name: 'Gain',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A gain utility with the same interface as Machai.',
  },
];

export const plugins: Plugin[] = declared.map((p) => {
  const section = sections.find((s) => s.id === p.section)!;
  const place = declared.filter((q) => q.section === p.section).indexOf(p);
  p = { ...p, number: String(section.first + place).padStart(2, '0') };
  const releases = releasesOf(p.id);
  const latest = releases[0];
  if (!latest) return p;
  return { ...p, version: latest.version, released: latest.date, download: latest.download, releases };
});

export const statusLabel: Record<PluginStatus, string> = {
  released: 'out now',
  'in-progress': 'in progress',
  planned: 'planned',
};

export const released = plugins.filter((p) => p.status === 'released');
