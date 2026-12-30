#!/bin/sh
# Draws static/share.jpg, the 1200 by 630 picture shown when someone shares the page: the app
# itself, set to 25 minutes with three sessions done. Needs Node, ImageMagick and Noto Sans.
set -eu
cd "$(dirname "$0")"
fonts=/usr/share/fonts/truetype/noto
node -e '
const scale = Math.fround(0.95), w = Math.ceil(Math.fround(521 * scale)), h = Math.ceil(Math.fround(580 * scale)), n = w * h;
WebAssembly.instantiate(require("fs").readFileSync("static/timer/timer.wasm")).then(({ instance: { exports: x } }) => {
  x.__wasm_call_ctors();
  const widget = x.blood_alloc(1024, 16), base = x.blood_alloc(n * 4, 16), px = x.blood_alloc(n * 4, 16);
  x.tw_init(widget);
  for (let i = 0; i < 5; i++) x.tw_click(widget, 1, 0);
  x.tw_base(base, n, scale);
  x.tw_draw(widget, 0, 0, 3, base, n, px, n, scale);
  process.stdout.write(`P7\nWIDTH ${w}\nHEIGHT ${h}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`);
  process.stdout.write(Buffer.from(x.memory.buffer, px, n * 4));
});' | convert -size 1200x630 'xc:#f7f7f6' \
    \( pam:- \( +clone -background '#191817' -shadow 34x20+0+18 \) +swap -background none -layers merge +repage \) \
    -gravity east -geometry +30+8 -composite \
    -gravity northwest -fill '#191817' -font $fonts/NotoSans-Bold.ttf -pointsize 72 -kerning -2 -interline-spacing -14 \
    -annotate +70+160 'The kitchen\ntimer, for your\ndesktop.' \
    -fill '#5f5d5b' -font $fonts/NotoSans-Regular.ttf -pointsize 30 -kerning 0 \
    -annotate +73+452 'Timer Widget for Linux' -strip -quality 90 static/share.jpg
