# machai.samuel-roach.com

The website for Machai, a free suite of macOS audio plugins. Built with [Astro](https://astro.build)
and deployed to GitHub Pages on every push to `main`, and every six hours to pick up new themes
and libraries.

Themes and sound libraries live in their own repositories, pulled in as submodules:

- `themes/`: [machai-themes](https://github.com/Samuel-Roach/machai-themes)
- `library/`: [machai-library](https://github.com/Samuel-Roach/machai-library)

## Working on it

```sh
git clone --recurse-submodules https://github.com/Samuel-Roach/machai-website.git
cd machai-website
npm install
npm run dev
```

To pull the newest themes and libraries: `git submodule update --remote`.

Plugins are listed in `src/data/plugins.ts`; adding one there adds it to the home page carousel
and the Plugins page.
