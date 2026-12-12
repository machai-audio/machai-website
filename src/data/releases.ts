// Published releases, read from machai-releases on GitHub when the site builds (the deploy
// runs every six hours, so a new release shows up within that). Drafts aren't public, so
// they don't appear until they're published.
//
// Tags are `<plugin>-v<version>` (the synth's first, `v0.1.0`, came before there were others).
// Each release's installer is its `.pkg` asset.

const REPO = 'machai-audio/machai-releases';

export interface Release {
  /** Plugin id: "synth", "eq"… */
  plugin: string;
  version: string;
  /** "Machai 0.1.0", as the release is titled. */
  title: string;
  date: Date;
  /** The first paragraph of the release notes, as plain text. */
  summary: string;
  url: string;
  download?: { url: string; file: string; size: string };
}

interface GitHubRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  html_url: string;
  assets: { name: string; size: number; browser_download_url: string }[];
}

function megabytes(bytes: number): string {
  return `${(bytes / 1_000_000).toFixed(bytes < 10_000_000 ? 1 : 0)} MB`;
}

/** The first paragraph of Markdown notes, without the Markdown. */
function firstParagraph(body: string): string {
  const para = body.trim().split(/\n\s*\n/)[0] ?? '';
  return para
    .replace(/^#+\s*/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parse(r: GitHubRelease): Release | undefined {
  const tag = /^(?:([a-z0-9-]+)-)?v(\d+\.\d+\.\d+.*)$/.exec(r.tag_name);
  if (!tag || r.draft || r.prerelease || !r.published_at) return undefined;
  const plugin = tag[1] ?? 'synth';
  const pkg = r.assets.find((a) => a.name.endsWith('.pkg'));
  return {
    plugin,
    version: tag[2],
    title: r.name || r.tag_name,
    date: new Date(r.published_at),
    summary: firstParagraph(r.body ?? ''),
    url: r.html_url,
    download: pkg && { url: pkg.browser_download_url, file: pkg.name, size: megabytes(pkg.size) },
  };
}

async function load(): Promise<Release[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  // In the deploy, the workflow's token lifts the API's rate limit.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, { headers });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const all = (await response.json()) as GitHubRelease[];
    return all
      .map(parse)
      .filter((r): r is Release => r !== undefined)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  } catch (e) {
    // Build without them rather than fail: the pages say the release is on its way.
    console.warn(`Couldn't read releases from ${REPO}: ${e}`);
    return [];
  }
}

/** Every published release, newest first. */
export const releases: Release[] = await load();

/** A plugin's releases, newest first. */
export const releasesOf = (plugin: string) => releases.filter((r) => r.plugin === plugin);

/** "10 December 2026". */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
