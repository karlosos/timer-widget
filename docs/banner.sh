#!/bin/sh
# Draws docs/banner.png, the README's picture, from the web build of the app: the clock, a running
# countdown and the options. Run native/build.sh first. Needs Node and ImageMagick.
set -eu
cd "$(dirname "$0")"
draw() {
    node -e '
const scale = Math.fround(1), w = 521, h = 580, n = w * h, MIN = 60000;
WebAssembly.instantiate(require("fs").readFileSync("../site/static/timer/timer.wasm")).then(({ instance: { exports: x } }) => {
  x.__wasm_call_ctors();
  const widget = x.blood_alloc(1024, 16), base = x.blood_alloc(n * 4, 16), px = x.blood_alloc(n * 4, 16);
  x.tw_init(widget);
  const click = (...buttons) => buttons.forEach((b) => x.tw_click(widget, b, 0));
  if (process.argv[1] === "clock") click(4);
  if (process.argv[1] === "countdown") click(1, 1, 1, 1, 1, 6);
  if (process.argv[1] === "options") click(12);
  x.tw_base(base, n, scale);
  x.tw_draw(widget, 78200, (10 * 60 + 42) * MIN + 18000, 3, base, n, px, n, scale);
  process.stdout.write(`P7\nWIDTH ${w}\nHEIGHT ${h}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`);
  process.stdout.write(Buffer.from(x.memory.buffer, px, n * 4));
});' "$1"
}
{ draw clock; draw countdown; draw options; } |
    convert pam:- -bordercolor none -border 20x10 +append -strip -define png:compression-level=9 banner.png
