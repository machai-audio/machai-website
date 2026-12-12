// The theme marketplace, read from the machai-themes repository (the `themes` submodule):
// one JSON file per theme in `themes/themes/`, and a screenshot per plugin in
// `themes/previews/<id>/<plugin>.jpg`. To add a theme, add it there, not here.

interface ThemeFile {
  name: string;
  author: string;
  basedOn?: string;
  appearance: 'dark' | 'light';
  colors: Record<string, string>;
}

const files = import.meta.glob<ThemeFile>('../../themes/themes/*.json', { eager: true, import: 'default' });
const raw = import.meta.glob<string>('../../themes/themes/*.json', { eager: true, query: '?raw', import: 'default' });
// The effects' own themes, built into every plugin but not in the marketplace repository.
const builtInFiles = import.meta.glob<ThemeFile>('./builtin-themes/*.json', { eager: true, import: 'default' });
const builtInRaw = import.meta.glob<string>('./builtin-themes/*.json', { eager: true, query: '?raw', import: 'default' });
const previewUrls = import.meta.glob<string>('../../themes/previews/*/*.jpg', { eager: true, query: '?url', import: 'default' });

/** Themes the plugins ship with, shown as built in rather than as a download. */
const BUILT_IN = new Set(['machai', 'phaser', 'sidechain', 'eq', 'delay', 'reverb', 'gate', 'chorus', 'compressor', 'limiter', 'flanger', 'trance-gate', 'arpeggiator', 'granular', 'drum-machine', 'analyzer', 'drive', 'gain', 'tuner', 'vocoder', 'tune']);
/** Built-in themes come first, in the suite's order. */
const BUILT_IN_ORDER = ['machai', 'granular', 'drum-machine', 'arpeggiator', 'tune', 'gate', 'eq', 'compressor', 'sidechain', 'drive', 'chorus', 'phaser', 'flanger', 'trance-gate', 'vocoder', 'delay', 'reverb', 'limiter', 'analyzer', 'gain', 'tuner'];

export interface Theme {
  id: string;
  name: string;
  appearance: 'dark' | 'light';
  colors: Record<string, string>;
  builtIn: boolean;
  author: string;
  basedOn?: string;
  /** The file people download and install. */
  json: string;
  /** Screenshot of the theme in each plugin, keyed by plugin id. */
  previews: Record<string, string>;
}

function previewsFor(id: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [path, url] of Object.entries(previewUrls)) {
    const [folder, file] = path.split('/').slice(-2);
    // The themes repository still names the synth's previews `machai.jpg`, from before it was Synth.
    const plugin = file.replace(/\.jpg$/, '');
    if (folder === id) out[plugin === 'machai' ? 'synth' : plugin] = url;
  }
  return out;
}

export const themes: Theme[] = [...Object.entries(files), ...Object.entries(builtInFiles)]
  .map(([path, file]) => {
    const id = path.split('/').pop()!.replace(/\.json$/, '');
    return {
      id,
      name: file.name,
      appearance: file.appearance,
      colors: file.colors,
      builtIn: BUILT_IN.has(id),
      author: file.author,
      basedOn: file.basedOn,
      json: raw[path] ?? builtInRaw[path],
      previews: previewsFor(id),
    };
  })
  .sort(
    (a, b) =>
      Number(b.builtIn) - Number(a.builtIn) ||
      BUILT_IN_ORDER.indexOf(a.id) - BUILT_IN_ORDER.indexOf(b.id) ||
      a.name.localeCompare(b.name),
  );

export const THEMES_REPO = 'https://github.com/machai-audio/machai-themes';
