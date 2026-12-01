#!/usr/bin/env python3
"""Render showcase screenshots for the cat-hotel entry (PIL, no browser)."""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "screenshots")
os.makedirs(OUT, exist_ok=True)

PAPER = (247, 241, 227)
INK = (36, 29, 22)
CRIMSON = (163, 22, 33)
GOLD = (201, 138, 27)
SAGE = (91, 122, 99)
CREAM = (255, 253, 246)
WALL = (233, 223, 201)

LINE = "The concierge billed me for the minibar mice, the drapes shredded like cheap polyester, and not one rug in the suite was expensive enough to vomit on."

def font(size, bold=False):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = f"{cur} {w}".strip()
        if draw.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

def draw_cat(d, cx, cy, s, color=INK):
    # Sitting cat silhouette, facing right: body, head, ears, tail.
    d.ellipse([cx - 0.42 * s, cy - 0.55 * s, cx + 0.42 * s, cy + 0.55 * s], fill=color)
    d.ellipse([cx - 0.05 * s, cy - 1.05 * s, cx + 0.55 * s, cy - 0.45 * s], fill=color)
    d.polygon([(cx + 0.02 * s, cy - 0.95 * s), (cx + 0.08 * s, cy - 1.22 * s), (cx + 0.22 * s, cy - 0.98 * s)], fill=color)
    d.polygon([(cx + 0.30 * s, cy - 0.98 * s), (cx + 0.38 * s, cy - 1.24 * s), (cx + 0.50 * s, cy - 0.96 * s)], fill=color)
    # Tail curling up on the left, touching the body.
    d.arc([cx - 0.80 * s, cy - 0.35 * s, cx - 0.15 * s, cy + 0.55 * s], 90, 270, fill=color, width=int(0.09 * s))
    d.ellipse([cx - 0.80 * s, cy - 0.42 * s, cx - 0.65 * s, cy - 0.27 * s], fill=color)
    # Eye.
    d.ellipse([cx + 0.38 * s, cy - 0.82 * s, cx + 0.46 * s, cy - 0.74 * s], fill=GOLD)

def header(d, w, y=34):
    f_small = font(20, bold=True)
    d.text((48, y), "THE FELINE GUEST BOOK", font=f_small, fill=SAGE)
    d.text((w - 48 - d.textlength("SUITE 7", font=f_small), y), "SUITE 7", font=f_small, fill=SAGE)
    d.line([(48, y + 34), (w - 48, y + 34)], fill=INK, width=3)

def star_points(cx, cy, r_out, r_in, n=5, rot=-90):
    import math
    pts = []
    for i in range(2 * n):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def stamp(d, x, y, scale=1.0):
    f = font(int(22 * scale), bold=True)
    txt = "NO MERCY"
    tw, th = d.textlength(txt, font=f), 30 * scale
    pad = 12 * scale
    star_r = 13 * scale
    box_w = tw + 2 * pad + star_r * 2 + 8 * scale
    d.rounded_rectangle([x, y, x + box_w, y + th + 2 * pad], radius=6, outline=CRIMSON, width=3)
    d.polygon(star_points(x + pad + star_r, y + pad * 0.7 + th / 2, star_r, star_r * 0.45), fill=CRIMSON)
    d.text((x + pad + star_r * 2 + 8 * scale, y + pad * 0.7), txt, font=f, fill=CRIMSON)

def cover():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(img, "RGBA")
    # Warm diagonal band across the floor.
    d.polygon([(180, 720), (620, 720), (980, 0), (540, 0)], fill=(244, 214, 130, 170))
    d.polygon([(700, 720), (860, 720), (1220, 0), (1060, 0)], fill=(244, 214, 130, 110))
    # Floor line and window frame hint.
    d.rectangle([0, 560, W, H], fill=(214, 196, 160))
    d.polygon([(180, 720), (620, 720), (980, 0), (540, 0)], fill=(244, 214, 130, 90))
    # Cat sitting in the beam, left side.
    draw_cat(d, 330, 560, 190)
    # Review card, right side.
    d.rounded_rectangle([560, 120, 1230, 600], radius=14, fill=CREAM, outline=GOLD, width=3)
    d.rectangle([560, 120, 1230, 128], fill=GOLD)
    f_title = font(34, bold=True)
    d.text((596, 158), "Cat Hotel Review", font=f_title, fill=INK)
    f_sub = font(22)
    d.text((596, 206), "One line. No mercy. 150 characters.", font=f_sub, fill=(92, 80, 68))
    f_body = font(30)
    lines = wrap(d, f"\u201c{LINE}\u201d", f_body, 600)
    y = 258
    for ln in lines:
        d.text((596, y), ln, font=f_body, fill=INK)
        y += 42
    stamp(d, 596, 470, scale=1.0)
    f_meta = font(20, bold=True)
    d.text((596, 540), "GUEST: RESIDENT CAT, SUITE 7", font=f_meta, fill=SAGE)
    img.save(os.path.join(OUT, "cover.png"))

def detail():
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    header(d, W)
    f_h = font(44, bold=True)
    d.text((48, 110), "The review, filed in the guest book", font=f_h, fill=INK)
    d.rounded_rectangle([48, 190, 1232, 470], radius=12, fill=CREAM, outline=GOLD, width=3)
    d.line([(72, 190), (72, 470)], fill=GOLD, width=6)
    f_body = font(34)
    lines = wrap(d, f"\u201c{LINE}\u201d", f_body, 1060)
    y = 240
    for ln in lines:
        d.text((110, y), ln, font=f_body, fill=INK)
        y += 52
    stamp(d, 110, 395, scale=1.0)
    f_meta = font(22, bold=True)
    d.text((48, 520), "CONCIERGE: BILLED FOR MICE  ·  DRAPES: CHEAP POLYESTER  ·  RUGS: NOT WORTH IT", font=f_meta, fill=SAGE)
    d.text((48, 580), "150 characters  ·  gate 1–159  ·  node main.ts → /output/entry.txt", font=font(22), fill=(92, 80, 68))
    img.save(os.path.join(OUT, "detail.png"))

def mobile():
    W, H = 800, 1100
    img = Image.new("RGB", (W, H), WALL)
    d = ImageDraw.Draw(img, "RGBA")
    d.polygon([(80, 1100), (420, 1100), (760, 0), (420, 0)], fill=(244, 214, 130, 170))
    d.rectangle([0, 820, W, H], fill=(214, 196, 160))
    draw_cat(d, 400, 800, 210)
    d.rounded_rectangle([48, 80, 752, 640], radius=14, fill=CREAM, outline=GOLD, width=3)
    f_title = font(38, bold=True)
    d.text((84, 116), "Cat Hotel Review", font=f_title, fill=INK)
    f_body = font(32)
    lines = wrap(d, f"\u201c{LINE}\u201d", f_body, 600)
    y = 190
    for ln in lines:
        d.text((84, y), ln, font=f_body, fill=INK)
        y += 48
    stamp(d, 84, 470, scale=1.1)
    f_meta = font(24, bold=True)
    d.text((84, 570), "150 CHARACTERS · NO MERCY", font=f_meta, fill=SAGE)
    img.save(os.path.join(OUT, "mobile.png"))

cover()
detail()
mobile()
print("rendered:", sorted(os.listdir(OUT)))
for name in sorted(os.listdir(OUT)):
    p = os.path.join(OUT, name)
    print(name, os.path.getsize(p), "bytes")
