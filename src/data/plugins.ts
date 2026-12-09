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
      'Three wavetable oscillators, a filter, three envelopes, four LFOs, a 16-slot mod matrix and six effects, on one screen.',
    version: '0.1.0',
    formats: ['AU', 'VST3', 'CLAP'],
    // TODO: point at the hosted release once downloads are set up.
    download: { url: '/downloads/Machai-0.1.0-macOS.zip', file: 'Machai-0.1.0-macOS.zip', size: '[SIZE]' },
    page: '/plugins/machai',
    screenshot: '/images/plugins/machai/oscillators.png',
  },
  {
    id: 'sidechain',
    name: 'Sidechain',
    byMachai: true,
    kind: 'Effect',
    status: 'in-progress',
    summary: 'A sidechain and ducking effect with the same interface as Machai. Its colours are still to be chosen.',
  },
  {
    id: 'eq',
    name: 'EQ',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'An equaliser with the same interface as Machai. Planned, after Sidechain.',
  },
  {
    id: 'granular',
    name: 'Granular',
    byMachai: true,
    kind: 'Granular synth',
    status: 'planned',
    summary: 'A granular synth with the same interface as Machai: play sounds back as clouds of tiny grains.',
  },
  {
    id: 'delay',
    name: 'Delay',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A delay with the same interface as Machai.',
  },
  {
    id: 'chorus',
    name: 'Chorus',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A chorus with the same interface as Machai.',
  },
  {
    id: 'reverb',
    name: 'Reverb',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A reverb with the same interface as Machai.',
  },
  {
    id: 'compressor',
    name: 'Compressor',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A compressor with the same interface as Machai.',
  },
  {
    id: 'gate',
    name: 'Gate',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A noise gate with the same interface as Machai.',
  },
  {
    id: 'drive',
    name: 'Drive',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A drive and saturation effect with the same interface as Machai.',
  },
  {
    id: 'gain',
    name: 'Gain',
    byMachai: true,
    kind: 'Effect',
    status: 'planned',
    summary: 'A gain utility with the same interface as Machai.',
  },
];

export const statusLabel: Record<PluginStatus, string> = {
  released: 'out now',
  'in-progress': 'in progress',
  planned: 'planned',
};

export const released = plugins.filter((p) => p.status === 'released');
