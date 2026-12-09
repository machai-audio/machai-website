// The suite. Add a plugin here and it appears on the home carousel and the Plugins page.

export type PluginStatus = 'released' | 'in-progress' | 'planned';

export interface Plugin {
  id: string;
  /** The plugin's own name: "Machai", or "Sidechain" for "Sidechain by Machai". */
  name: string;
  /** Whether the full name reads "<name> by Machai". */
  byMachai: boolean;
  kind: string;
  status: PluginStatus;
  /** The plugin's two colours: accent and modulation. None until they're chosen. */
  colors?: [string, string];
  summary: string;
  version?: string;
  formats?: string[];
  /** The download for the latest version. */
  download?: { url: string; file: string; size: string };
  /** Detail page, for released plugins. */
  page?: string;
  screenshot?: string;
}

export const plugins: Plugin[] = [
  {
    id: 'machai',
    name: 'Machai',
    byMachai: false,
    kind: 'Wavetable synth',
    status: 'released',
    colors: ['#c6f05a', '#62d2ff'],
    summary:
      'Three wavetable oscillators, a filter, three envelopes, four LFOs, a 16-slot mod matrix and nine effects, on one screen.',
    version: '0.1.0',
    formats: ['AU', 'VST3', 'CLAP'],
    // TODO: point at the hosted release once downloads are set up.
    download: { url: '/downloads/Machai-0.1.0-macOS.zip', file: 'Machai-0.1.0-macOS.zip', size: '[SIZE]' },
    page: '/plugins/machai',
    screenshot: '/images/plugins/machai/oscillators.png',
  },
  {
    id: 'sidechain',
    colors: ['#ff7a59', '#a98bff'],
    name: 'Sidechain',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A sidechain and ducking effect with the same interface as Machai.',
  },
  {
    id: 'eq',
    colors: ['#5aa9ff', '#7cf0b4'],
    name: 'EQ',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'An equaliser with the same interface as Machai. Planned, after Sidechain.',
  },
  {
    id: 'granular',
    colors: ['#e86bff', '#ffd166'],
    name: 'Granular',
    byMachai: true,
    kind: 'Granular synth',
    status: 'planned',
    summary: 'A granular synth with the same interface as Machai: play sounds back as clouds of tiny grains.',
  },
  {
    id: 'delay',
    colors: ['#2ec4b6', '#ffb547'],
    name: 'Delay',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A delay with the same interface as Machai.',
  },
  {
    id: 'chorus',
    colors: ['#c39bff', '#5ee6e0'],
    name: 'Chorus',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A chorus with the same interface as Machai.',
  },
  {
    id: 'reverb',
    colors: ['#4f6bff', '#b8ecff'],
    name: 'Reverb',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A reverb with the same interface as Machai.',
  },
  {
    id: 'compressor',
    colors: ['#ff8a3d', '#6fa8dc'],
    name: 'Compressor',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A compressor with the same interface as Machai.',
  },
  {
    id: 'gate',
    colors: ['#ff4d5e', '#e8e4da'],
    name: 'Gate',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A noise gate with the same interface as Machai.',
  },
  {
    id: 'drive',
    colors: ['#ff4b3e', '#ffa62b'],
    name: 'Drive',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A drive and saturation effect with the same interface as Machai.',
  },
  {
    id: 'gain',
    colors: ['#f2f2f2', '#8a8a8a'],
    name: 'Gain',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A gain utility with the same interface as Machai.',
  },
  {
    id: 'phaser',
    colors: ['#ff6ac1', '#7a8cff'],
    name: 'Phaser',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A phaser with the same interface as Machai.',
  },
  {
    id: 'flanger',
    colors: ['#8bd450', '#ff9e7a'],
    name: 'Flanger',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A flanger with the same interface as Machai.',
  },
  {
    id: 'drum-machine',
    colors: ['#ffd23f', '#3a86ff'],
    name: 'Drum Machine',
    byMachai: true,
    kind: 'Drum machine',
    status: 'planned',
    summary: 'A drum machine with the same interface as Machai: synthesised and sampled kits, and a step sequencer.',
  },
  {
    id: 'tune',
    colors: ['#3ddc97', '#f7a8ff'],
    name: 'Tune',
    byMachai: true,
    kind: 'Pitch correction',
    status: 'planned',
    summary: 'Pitch correction for vocals with the same interface as Machai, from natural tuning to the hard, robotic effect.',
  },
];

export const statusLabel: Record<PluginStatus, string> = {
  released: 'out now',
  'in-progress': 'in progress',
  planned: 'planned',
};

export const released = plugins.filter((p) => p.status === 'released');
