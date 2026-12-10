// Sound libraries, read from the machai-library repository (the `library` submodule): one
// folder per library with a `library.json` and its library file, named for the plugin it's
// for (`house.machai-library`, `pumps.sidechain-library`). To add a library, add it there,
// not here.

import { statSync } from 'node:fs';
import { join } from 'node:path';

interface LibraryFile {
  name: string;
  author: string;
  description: string;
  plugins: string[];
  minVersion: string;
  sounds: number;
}

export interface Library extends LibraryFile {
  id: string;
  download: { url: string; size: string; file: string };
}

const metas = import.meta.glob<LibraryFile>('../../library/libraries/*/library.json', { eager: true, import: 'default' });
const files = import.meta.glob<string>('../../library/libraries/*/*-library', { eager: true, query: '?url', import: 'default' });

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export const libraries: Library[] = Object.entries(metas)
  .flatMap(([path, meta]) => {
    const id = path.split('/').at(-2)!;
    const file = `${id}.${meta.plugins[0] ?? 'machai'}-library`;
    const url = files[path.replace('library.json', file)];
    if (!url) return [];
    const bytes = statSync(join(process.cwd(), 'library/libraries', id, file)).size;
    return [{ ...meta, id, download: { url, size: formatSize(bytes), file } }];
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const LIBRARY_REPO = 'https://github.com/machai-audio/machai-library';
