// The suite. Add a plugin here and it appears on the home carousel and the Plugins page.
// Versions, dates and downloads come from the published releases (see releases.ts).

import { releasesOf, type Release } from './releases';

/** `released`: it has a page and downloads. Until its release is published, its version and
 * download are missing and the pages say it's coming soon. */
/** The families the suite is ordered and numbered by: instruments first, then the notes they play, then effects
 * in the order a sound passes through them. Each has ten numbers, 01–09, 11–19 and so on. */
export const sections = [
  { id: 'daw', name: 'DAW', first: 0, about: 'Where the plugins come together into songs. Reserved for later.' },
  { id: 'instruments', name: 'Instruments', first: 1, about: 'Where a sound starts: synths, samplers and drum machines.' },
  { id: 'midi', name: 'MIDI', first: 11, about: 'Tools that play, shape and pattern the notes an instrument plays.' },
  { id: 'pitch', name: 'Pitch and time', first: 21, about: 'Getting the notes right: tuning, pitch shifting and changing timing.' },
  { id: 'cleanup', name: 'Cleaning up', first: 31, about: 'Getting a sound right before anything else: gating, EQ and keeping its level in hand.' },
  { id: 'colour', name: 'Colouring', first: 41, about: 'Giving it character: saturation and the moving, swirling effects.' },
  { id: 'space', name: 'Space', first: 51, about: 'Putting it somewhere: echoes and rooms.' },
  { id: 'mastering', name: 'Mastering', first: 61, about: 'The last steps on a mix: loudness, width and final balance.' },
  { id: 'analysis', name: 'Analysis', first: 71, about: 'Seeing what you hear: spectrum, loudness and stereo. They change nothing, so they go anywhere.' },
  { id: 'utility', name: 'Utility', first: 81, about: 'Tools that do one plain job, like setting a level, anywhere on a channel.' },
  { id: 'apps', name: 'Apps', first: 101, about: 'Standalone apps that run outside your DAW.' },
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
    section: 'daw',
    name: 'Machai',
    byMachai: false,
    kind: 'DAW',
    status: 'planned',
    summary: 'A DAW for making whole songs with the Machai plugins. Reserved for later.',
  },
  {
    id: 'synth',
    section: 'instruments',
    name: 'Synth',
    byMachai: true,
    kind: 'Wavetable synth',
    status: 'released',
    colors: ['#c6f05a', '#62d2ff'],
    summary:
      'Three wavetable oscillators, a filter, three envelopes, four LFOs, a 16-slot mod matrix and nine effects, on one screen.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/synth',
    screenshot: '/images/plugins/synth/oscillators.png',
    screenshotSize: [2400, 1408],
  },
  {
    id: 'drum-machine',
    colors: ['#ffd23f', '#3a86ff'],
    section: 'instruments',
    name: 'Drum Machine',
    byMachai: true,
    kind: 'Drum machine',
    status: 'released',
    summary: 'Eight pads of synthesised 909 and 808 drums or your own samples, and a step sequencer with four patterns, repeats and swing, in time with your song. The pads play from MIDI notes too.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/drum-machine',
    screenshot: '/images/plugins/drum-machine/editor.png',
    screenshotSize: [2400, 1408],
  },
  {
    id: 'arpeggiator',
    section: 'midi',
    name: 'Arpeggiator',
    byMachai: true,
    kind: 'MIDI effect',
    status: 'released',
    colors: ['#7bdff2', '#f2b5d4'],
    summary: 'Turn held chords into patterns in time with your song, and see every note it plays: nine orders over up to four octaves, with steps that rest, repeat, tie and jump an octave.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/arpeggiator',
    screenshot: '/images/plugins/arpeggiator/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'tune',
    colors: ['#00ffdd', '#f7a8ff'],
    section: 'pitch',
    name: 'Tune',
    byMachai: true,
    kind: 'Pitch correction',
    status: 'released',
    summary: 'Pitch correction for vocals, from natural tuning to the hard, robotic effect: Auto corrects live to a key and scale, and Manual records a take so you can drag its notes into place.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/tune',
    screenshot: '/images/plugins/tune/editor.png',
    screenshotSize: [2400, 1408],
  },
  {
    id: 'gate',
    colors: ['#ff5f7e', '#e8e4da'],
    section: 'cleanup',
    name: 'Gate',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Opens on its input, a sidechain or MIDI notes: drag the open and close lines over the last few seconds of sound, with lookahead, hold and a key filter.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/gate',
    screenshot: '/images/plugins/gate/editor.png',
    screenshotSize: [1920, 1120],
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
    status: 'released',
    summary: 'A compressor that shows what it takes: the last few seconds of sound with the gain it took, the threshold to drag over them, and the curve with your signal on it. Four characters and a sidechain.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/compressor',
    screenshot: '/images/plugins/compressor/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'sidechain',
    section: 'cleanup',
    name: 'Sidechain',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    colors: ['#ffa8a8', '#1aa89c'],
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
    status: 'released',
    summary: 'Seven ways to saturate, from tape and tube to fold, fuzz and crush, drawn three ways: the curve you drag, the waveform before and after, and the harmonics it adds.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/drive',
    screenshot: '/images/plugins/drive/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'chorus',
    colors: ['#c39bff', '#5ee6e0'],
    section: 'colour',
    name: 'Chorus',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Two to six voices you place by dragging them across a stereo field, swept by an LFO free or in time with your song, in Classic, Ensemble and Dimension.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/chorus',
    screenshot: '/images/plugins/chorus/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'phaser',
    section: 'colour',
    name: 'Phaser',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    colors: ['#ff88cc', '#7a8cff'],
    summary: 'A phaser that shows its notches moving: 2 to 12 stages, feedback, stereo spread and an LFO free or in time with your song.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/phaser',
    screenshot: '/images/plugins/phaser/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'flanger',
    colors: ['#65a30d', '#ff9e7a'],
    section: 'colour',
    name: 'Flanger',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'A flanger that shows its comb moving: feedback through a tone filter, a stereo spread, through zero, and an LFO free or in time with your song.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/flanger',
    screenshot: '/images/plugins/flanger/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'trance-gate',
    colors: ['#ff2e97', '#3df5ff'],
    section: 'colour',
    name: 'Trance Gate',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Chop a sound into stuttering, rhythmic patterns in time with your song: click steps open, drag their level, and repeat any step as a stutter that fades, pans and bends in pitch.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/trance-gate',
    screenshot: '/images/plugins/trance-gate/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'vocoder',
    colors: ['#ffb000', '#5df25d'],
    section: 'colour',
    name: 'Vocoder',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Play chords and your voice sings them, through its own eight-voice synth or any track on the sidechain, with every band drawn live and the formants shifted by dragging. With no notes held, Robot follows the voice’s own pitch.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/vocoder',
    screenshot: '/images/plugins/vocoder/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'delay',
    colors: ['#2ec4b6', '#ffb547'],
    section: 'space',
    name: 'Delay',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Stereo, ping-pong and mono echoes, free or in time with your song, with every repeat drawn: tone, wow and drive in the feedback, and ducking under the input.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/delay',
    screenshot: '/images/plugins/delay/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'reverb',
    colors: ['#4f6bff', '#b8ecff'],
    section: 'space',
    name: 'Reverb',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Halls, rooms, plates and chambers with the decay drawn as it falls: pre-delay, early reflections, a moving tail, damping and freeze.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/reverb',
    screenshot: '/images/plugins/reverb/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'granular',
    colors: ['#e86bff', '#ffd166'],
    section: 'space',
    name: 'Granular',
    byMachai: true,
    kind: 'Effect',
    status: 'released',
    summary: 'Turns whatever is on the track into a cloud of tiny grains of its last few seconds, drawn as they play: position, spray, size and density, freeze and feedback, with a filter, LFOs, a mod matrix and effects.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/granular',
    screenshot: '/images/plugins/granular/editor.png',
    screenshotSize: [2400, 1320],
  },
  {
    id: 'limiter',
    section: 'mastering',
    name: 'Limiter',
    byMachai: true,
    kind: 'Mastering',
    status: 'released',
    colors: ['#ffe9a8', '#7a5cff'],
    summary: 'A limiter that makes a mix loud without it clipping and shows what it takes off, with true peak, lookahead and loudness in LUFS for streaming.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/limiter',
    screenshot: '/images/plugins/limiter/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'analyzer',
    section: 'analysis',
    name: 'Analyzer',
    byMachai: true,
    kind: 'Analysis',
    status: 'released',
    colors: ['#b8f2e6', '#ff7ab6'],
    summary: 'See a sound or a mix: its spectrum against a reference track, its loudness in LUFS against a streaming, CD or film target, and its stereo image. It changes nothing.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/analyzer',
    screenshot: '/images/plugins/analyzer/editor.png',
    screenshotSize: [1920, 1120],
  },
  {
    id: 'gain',
    colors: ['#f2f2f2', '#8a8a8a'],
    section: 'utility',
    name: 'Gain',
    byMachai: true,
    kind: 'Utility',
    status: 'released',
    summary: 'One big gain knob with meters in and out, stereo tools from width to bass mono, and a button that makes what comes out as loud as what goes in. In a small window, for every track.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/gain',
    screenshot: '/images/plugins/gain/editor.png',
    screenshotSize: [1280, 720],
  },
  {
    id: 'tuner',
    colors: ['#4ade80', '#f87171'],
    section: 'utility',
    name: 'Tuner',
    byMachai: true,
    kind: 'Utility',
    status: 'released',
    summary: 'A tuner you can read from across the room: the note big, how many cents off, and a tick on each string once it’s in tune, for guitar, bass, ukulele and strings, with a strobe for fine work and a mute to tune silently.',
    formats: ['AU', 'VST3', 'CLAP'],
    page: '/plugins/tuner',
    screenshot: '/images/plugins/tuner/editor.png',
    screenshotSize: [1280, 720],
  },
  {
    id: 'plugin-manager',
    section: 'apps',
    name: 'Plugin Manager',
    byMachai: true,
    kind: 'App',
    status: 'planned',
    summary:
      'One app for all your plugins, from any maker. Makers publish their plugins and updates to it, and it installs them and keeps them up to date in every DAW on your Mac.',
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
