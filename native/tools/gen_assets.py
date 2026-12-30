#!/usr/bin/env python3
"""Generates ../assets.blood: outlines of the glyphs the widget draws, its icon and its sounds.

Needs ImageMagick's `convert` to shrink the icon. Usage: python3 tools/gen_assets.py [LABEL_FONT.ttf]
"""
import base64
import pathlib
import struct
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
FONTS = ROOT / "app/public/fonts/DSEG7-Classic"
SOUNDS = ROOT / "app/assets/sounds"
LABEL_FONT = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"
CURVE_STEPS = 6
ICON_SIZE = 64
# The characters of `help_line`, `option_label` and `Options.value` in widget.blood.
DISPLAY_TEXT = ("Each dot is a finished countdown of 0123456789 minutes or more. They clear every day. Sessions are not counted. "
                "Turn them on in the options. Count sessions Shortest session Dots per day Sound Volume min %")


class Font:
    def __init__(self, path):
        self.d = d = pathlib.Path(path).read_bytes()
        self.t = {}
        for i in range(struct.unpack_from(">H", d, 4)[0]):
            tag, _, off, _ = struct.unpack_from(">4sIII", d, 12 + 16 * i)
            self.t[tag.decode()] = off
        self.upm = struct.unpack_from(">H", d, self.t["head"] + 18)[0]
        self.long_loca = struct.unpack_from(">h", d, self.t["head"] + 50)[0]
        self.n_hm = struct.unpack_from(">H", d, self.t["hhea"] + 34)[0]
        self.ascent, self.descent = struct.unpack_from(">hh", d, self.t["hhea"] + 4)
        self.cmap = self._cmap()

    def _cmap(self):
        d, base = self.d, self.t["cmap"]
        for i in range(struct.unpack_from(">H", d, base + 2)[0]):
            _, _, off = struct.unpack_from(">HHI", d, base + 4 + 8 * i)
            o = base + off
            if struct.unpack_from(">H", d, o)[0] != 4:
                continue
            n = struct.unpack_from(">H", d, o + 6)[0] // 2
            col = lambda k, f="H": struct.unpack_from(f">{n}{f}", d, o + 14 + 2 * n * k + (2 if k else 0))
            ends, starts, deltas, ro = col(0), col(1), col(2, "h"), col(3)
            ro_at = o + 16 + 6 * n
            m = {}
            for s, e, dl, r, k in zip(starts, ends, deltas, ro, range(n)):
                for c in range(s, min(e, 0x2FF) + 1):
                    if r:
                        g = struct.unpack_from(">H", d, ro_at + 2 * k + r + 2 * (c - s))[0]
                        g = (g + dl) & 0xFFFF if g else 0
                    else:
                        g = (c + dl) & 0xFFFF
                    if g:
                        m[c] = g
            return m
        raise SystemExit("no format 4 cmap")

    def advance(self, g):
        return struct.unpack_from(">H", self.d, self.t["hmtx"] + 4 * min(g, self.n_hm - 1))[0]

    def contours(self, g):
        d, loca = self.d, self.t["loca"]
        if self.long_loca:
            a, b = struct.unpack_from(">II", d, loca + 4 * g)
        else:
            a, b = (2 * v for v in struct.unpack_from(">HH", d, loca + 2 * g))
        if a == b:
            return []
        p = self.t["glyf"] + a
        nc = struct.unpack_from(">h", d, p)[0]
        if nc < 0:
            raise SystemExit("composite glyphs are not supported")
        ends = struct.unpack_from(f">{nc}H", d, p + 10)
        p += 10 + 2 * nc
        p += 2 + struct.unpack_from(">H", d, p)[0]
        n = ends[-1] + 1
        flags = []
        while len(flags) < n:
            f = d[p]; p += 1
            flags.append(f)
            if f & 8:
                flags += [f] * d[p]; p += 1
        axes = []
        for short, same in ((2, 16), (4, 32)):
            v, out = 0, []
            for f in flags:
                if f & short:
                    v += d[p] if f & same else -d[p]; p += 1
                elif not f & same:
                    v += struct.unpack_from(">h", d, p)[0]; p += 2
                out.append(v)
            axes.append(out)
        pts = list(zip(*axes, (f & 1 for f in flags)))
        res, s = [], 0
        for e in ends:
            res.append(flatten(pts[s:e + 1])); s = e + 1
        return res


def flatten(pts):
    full = []
    for i, (x, y, on) in enumerate(pts):
        px, py, pon = pts[i - 1]
        if not on and not pon:
            full.append(((x + px) / 2, (y + py) / 2, 1))
        full.append((x, y, on))
    first = next(i for i, p in enumerate(full) if p[2])
    full = full[first:] + full[:first]
    out, i, n = [], 0, len(full)
    while i < n:
        x0, y0, _ = full[i]
        out.append((round(x0), round(y0)))
        cx, cy, on = full[(i + 1) % n]
        if on:
            i += 1
            continue
        x1, y1, _ = full[(i + 2) % n]
        for k in range(1, CURVE_STEPS):
            t = k / CURVE_STEPS
            u = 1 - t
            out.append((round(u * u * x0 + 2 * u * t * cx + t * t * x1), round(u * u * y0 + 2 * u * t * cy + t * t * y1)))
        i += 2
    return out


def main():
    wanted = [
        ("LCD", FONTS / "DSEG7Classic-Bold.ttf", "0123456789:"),
        ("GHOST", FONTS / "DSEG7Classic-Regular.ttf", "8:"),
        ("LABEL", LABEL_FONT, "".join(sorted(set("1 H5 M1 M5 SCUSTOMRESETST/SP?" + DISPLAY_TEXT)))),
    ]
    points, glyphs, consts = [], [], []
    for fid, (name, path, chars) in enumerate(wanted):
        f = Font(path)
        print(name, "upm", f.upm, "ascent", f.ascent, "descent", f.descent)
        consts.append(f"pub const {name}: u8 = {fid}\npub const {name}_UPM: f32 = {f.upm}.0")
        for ch in chars:
            g = f.cmap[ord(ch)]
            start = len(points)
            cs = f.contours(g)
            points.append(len(cs))
            for c in cs:
                points.append(len(c))
                for xy in c:
                    points += xy
            glyphs.append(f"    Glyph {{ font: {fid}, ch: {ord(ch)}, advance: {f.advance(g)}, start: {start} }}")
    lines = ["    " + ", ".join(map(str, points[i:i + 24])) for i in range(0, len(points), 24)]
    out = ["// Generated by tools/gen_assets.py. Do not edit.", "namespace timer_widget.assets", ""]
    out += consts
    out += ["", "@derive(Copy)", "pub struct Glyph {", "    font: u8", "    ch: u8", "    advance: i32", "    start: u64", "}", ""]
    out += [f"pub const GLYPHS: [Glyph; {len(glyphs)}] = [", ",\n".join(glyphs), "]", ""]
    out += ["/// Per glyph: contour count, then per contour its point count and `x, y` pairs in font units."]
    out += [f"pub const OUTLINES: [i32; {len(points)}] = [", ",\n".join(lines), "]", ""]
    for name, file in (("PUSH_OGG", "push-down"), ("RELEASE_OGG", "release"), ("ALARM_OGG", "alarm")):
        b = base64.b64encode((SOUNDS / f"{file}.ogg").read_bytes()).decode()
        out += [f"/// `app/assets/sounds/{file}.ogg`, in Base64.", f'pub const {name}: str = "{b}"', ""]
    size = f"{ICON_SIZE}x{ICON_SIZE}"
    rgba = subprocess.run(["convert", ROOT / "icon/icon.png", "-resize", size, "-depth", "8", "RGBA:-"], check=True, capture_output=True).stdout
    out += [f"pub const ICON_SIZE: u64 = {ICON_SIZE}", "/// `icon/icon.png` as straight-alpha RGBA bytes, in Base64."]
    out += [f'pub const ICON_RGBA: str = "{base64.b64encode(rgba).decode()}"', ""]
    dest = pathlib.Path(__file__).resolve().parents[1] / "assets.blood"
    dest.write_text("\n".join(out))
    print(dest, dest.stat().st_size, "bytes")


main()
