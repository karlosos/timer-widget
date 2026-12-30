# Development

The timer is one [Blood](https://github.com/anomalyco/blood) program with two builds: a native Linux app, and WebAssembly for the preview on the website. The website is written in Blood too.

| Folder | What's in it |
| --- | --- |
| `native/` | The timer: desktop app and WebAssembly build |
| `site/` | The website, [kitchen-timer.dzialowski.eu](https://kitchen-timer.dzialowski.eu) |
| `icon/` | The app icon and the Blender script that renders it |
| `docs/` | The README's picture and the script that draws it |

## Getting started

You will need:

- [Blood](https://github.com/anomalyco/blood/releases) 0.0.25
- Clang 16 or newer, and the X11 headers: `sudo apt install clang libx11-dev`
- `dpkg-deb`, which Debian and Ubuntu already have, to pack the downloads

1. Fetch the website's packages with `cd site && blood pkg fetch`. You only need this once.
1. Build everything with `native/build.sh`.
1. Run the app with `native/timer_widget`.
1. Serve the website with `cd site && blood run -- serve 8080` and open http://localhost:8080.

`native/build.sh` builds the app, the WebAssembly preview, the `.deb` and `.tar.gz` downloads, and the website, in that order. The preview and the downloads are not in git, so run it before building the website from a fresh checkout.

## Commands

Run these in `native/` or `site/`:

| Command | What it does |
| --- | --- |
| `blood test` | Run the tests |
| `blood check` | Check the types of the whole package |
| `blood lint` | Look for problems and style issues |
| `blood guide` | Explain the language, offline |

These redraw generated files. Run them from the root of the repository:

| Command | What it does |
| --- | --- |
| `python3 native/tools/gen_assets.py` | Regenerate `native/assets.blood`: letters, sounds and window icon |
| `site/share_image.sh` | Redraw the picture shown when someone shares the website |
| `docs/banner.sh` | Redraw the README's picture |

The two pictures come from the WebAssembly build, so run `native/build.sh` first. They need Node and ImageMagick.

## How the app works

`widget.blood` holds all the timer's logic and never reads the clock or draws. It takes a pointer event or the current time, and returns what the host should do, such as play a sound or save a session. This way the desktop app and the website behave the same, and tests don't have to wait.

| File in `native/` | What it does |
| --- | --- |
| `widget.blood` | Timer logic, buttons, options and animations |
| `render.blood` | Draws the timer into a pixel buffer |
| `main.blood`, `x11.blood` | The desktop app: window, input and sounds |
| `sessions.blood`, `settings.blood` | Save the finished sessions and the options |
| `web.blood` | The functions `site/static/preview.js` calls in the browser |
| `sounds/`, `fonts/` | The button and alarm sounds, and DSEG, the font on the display |
| `assets.blood` | Letters, sounds and icon. Generated, so don't edit it |

The display can only show characters that are in `assets.blood`. If you change its text, add any new characters to `tools/gen_assets.py` and run it. A test fails if one is missing.

## How the website works

`site/main.blood` writes the page, `_redirects` (Netlify sends `/download/deb` to the newest `.deb`), `sitemap.xml`, `robots.txt` and `llms.txt` to `site/dist`. Styles, images and scripts are in `site/static`. `preview.js` runs the timer you can click, and `demos.js` animates the other displays while they are on screen, unless the visitor asked for reduced motion. The public address is `ORIGIN` in `site/main.blood`.

## Icon

`icon/render_icon.py` models and renders the icon in Blender. To change it everywhere:

```sh
blender --background --factory-startup --python icon/render_icon.py
for s in 64 256; do convert icon/icon.png -resize ${s}x$s -strip site/static/icon-$s.png; done
python3 native/tools/gen_assets.py
native/build.sh
```

## Releasing

1. Change the version in both `native/package.blood` and `site/main.blood`.
1. Describe what changed at the top of `releases()` in `site/main.blood`, which is the changelog on the website. A test fails if the version there is different.
1. Merge to `master`. The website is published with the new downloads.

## Deployment

`.github/workflows/site.yml` tests and builds every pull request. On each push to `master` it also publishes the website to Netlify. It needs two repository secrets:

- `NETLIFY_AUTH_TOKEN`: a personal access token from your Netlify user settings. Deploys stop when it expires.
- `NETLIFY_SITE_ID`: the Project ID from the Netlify project's configuration

## The Electron version

The timer was an Electron app until 0.1.0. Its code is in the history: `git checkout f5b14cf` shows its last version.

## Ideas

- Show statistics, such as the average session
- Set a custom time with **CUSTOM**, which now switches to the clock
