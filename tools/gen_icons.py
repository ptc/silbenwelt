#!/usr/bin/env python3
"""Erzeugt die Silbenwelt-Icons als PNG (nur stdlib): Verlauf + gelbe Kachel + 'Aa'.
Aufruf: python3 -c "exec(open('tools/gen_icons.py').read())"
"""
import zlib, struct, os

OUT = "/Users/ptc/dev/silbenwelt"
os.makedirs(os.path.join(OUT, "icons"), exist_ok=True)
S = 1024  # Render-Auflösung, wird per Box-Filter heruntergerechnet

TOP = (186, 230, 253)      # #bae6fd
BOTTOM = (199, 210, 254)   # #c7d2fe
TILE = (251, 191, 36)      # #fbbf24
TILE_EDGE = (217, 119, 6)  # #d97706
WHITE = (255, 255, 255)


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def in_rrect(px, py, x, y, w, h, r):
    if px < x or px >= x + w or py < y or py >= y + h:
        return False
    cx = min(max(px, x + r), x + w - r)
    cy = min(max(py, y + r), y + h - r)
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r


FONT = {
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "a": ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
}


def draw_text(img, text, cx, cy, scale, color):
    w = len(text) * 6 - 1
    x0 = int(cx - (w * scale) / 2)
    y0 = int(cy - (7 * scale) / 2)
    for i, ch in enumerate(text):
        for gy, row in enumerate(FONT[ch]):
            for gx, bit in enumerate(row):
                if bit == "1":
                    for dy in range(scale):
                        for dx in range(scale):
                            px = x0 + i * 6 * scale + gx * scale + dx
                            py = y0 + gy * scale + dy
                            if 0 <= px < S and 0 <= py < S:
                                img[py][px] = color + (255,)


def render(maskable=False):
    img = [[None] * S for _ in range(S)]
    for y in range(S):
        row = lerp(TOP, BOTTOM, y / (S - 1)) + (255,)
        for x in range(S):
            img[y][x] = row
    r = 0 if maskable else int(S * 0.22)
    if r > 0:
        for y in range(S):
            for x in range(S):
                if not in_rrect(x + 0.5, y + 0.5, 0, 0, S, S, r):
                    img[y][x] = (0, 0, 0, 0)
    frac = 0.56 if maskable else 0.62
    tw = th = int(S * frac)
    tx = (S - tw) // 2
    ty = (S - th) // 2 - int(S * 0.02)
    tr = int(tw * 0.16)
    edge = int(tw * 0.09)
    for y in range(S):
        for x in range(S):
            if in_rrect(x + 0.5, y + 0.5, tx, ty, tw, th, tr):
                img[y][x] = (TILE_EDGE + (255,)) if y >= ty + th - edge else (TILE + (255,))
    scale = max(1, int(tw * 0.16))
    draw_text(img, "Aa", S // 2, ty + th // 2, scale, WHITE)
    return img


def write_png(path, img, size):
    f = S / size
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            rs = gs = bs = as_ = n = 0
            for yy in range(int(y * f), min(S, int((y + 1) * f))):
                for xx in range(int(x * f), min(S, int((x + 1) * f))):
                    p = img[yy][xx]
                    if p[3] == 0:
                        continue
                    rs += p[0]; gs += p[1]; bs += p[2]; as_ += p[3]; n += 1
            raw += bytes((0, 0, 0, 0)) if n == 0 else bytes((rs // n, gs // n, bs // n, as_ // n))

    def chunk(tag, data):
        c = tag + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
           + chunk(b"IEND", b""))
    with open(path, "wb") as fh:
        fh.write(png)
    print("ok", os.path.basename(path), size, os.path.getsize(path), "bytes")


img = render(maskable=False)
write_png(os.path.join(OUT, "icons", "favicon-32.png"), img, 32)
write_png(os.path.join(OUT, "icons", "apple-touch-icon.png"), img, 180)
write_png(os.path.join(OUT, "icons", "icon-192.png"), img, 192)
write_png(os.path.join(OUT, "icons", "icon-512.png"), img, 512)
write_png(os.path.join(OUT, "icons", "icon-512-maskable.png"), render(maskable=True), 512)
