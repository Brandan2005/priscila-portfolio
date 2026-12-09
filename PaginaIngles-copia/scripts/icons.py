#!/usr/bin/env python3
"""Genera el ícono y las pantallas de carga a partir de la marca. Uso: python3 scripts/icons.py"""
import glob, os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PINE, TOP, BOT, INK, DOT = (20, 48, 43), (255, 210, 94), (242, 168, 29), (29, 59, 54), (217, 78, 40)


def mark(size):
    """Globo de diálogo con la escalera, sobre fondo transparente."""
    S = size * 4
    grad = Image.new('RGB', (S, S))
    px = ImageDraw.Draw(grad)
    for y in range(S):
        t = y / S
        px.line([(0, y), (S, y)], fill=tuple(int(TOP[i] + (BOT[i] - TOP[i]) * t) for i in range(3)))
    mask = Image.new('L', (S, S), 0)
    m = ImageDraw.Draw(mask)
    k = S / 64
    m.ellipse((3 * k, 3 * k, 61 * k, 54 * k), fill=255)
    m.polygon([(14 * k, 44 * k), (8 * k, 60 * k), (28 * k, 51 * k)], fill=255)
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    im.paste(grad, (0, 0), mask)
    d = ImageDraw.Draw(im)
    w = int(6.5 * k)
    pts = [(16 * k, 41 * k), (26 * k, 41 * k), (26 * k, 32 * k), (36 * k, 32 * k), (36 * k, 23 * k), (47 * k, 23 * k)]
    d.line(pts, fill=INK, width=w, joint='curve')
    for x, y in (pts[0], pts[-1]):
        d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=INK)
    d.ellipse((42.5 * k, 9 * k, 51.5 * k, 18 * k), fill=DOT)
    return im.resize((size, size), Image.LANCZOS)


def icon(size, pad=0.13, rounded=True, bg=PINE):
    S = size * 4
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    if rounded:
        d.rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.23), fill=bg + (255,))
    elif bg is not None:
        d.rectangle((0, 0, S, S), fill=bg + (255,))
    inner = int(S * (1 - 2 * pad))
    m = mark(inner // 4).resize((inner, inner), Image.LANCZOS)
    base.alpha_composite(m, (int(S * pad), int(S * pad)))
    return base.resize((size, size), Image.LANCZOS)


def splash(w, h):
    im = Image.new('RGBA', (w, h), PINE + (255,))
    s = int(min(w, h) * 0.34)
    im.alpha_composite(mark(s), ((w - s) // 2, (h - s) // 2))
    return im.convert('RGB')


pub = f'{ROOT}/public'
icon(512).save(f'{pub}/icon-512.png')
icon(192).save(f'{pub}/icon-192.png')
icon(180, rounded=False).convert('RGB').save(f'{pub}/apple-touch-icon.png')

for f in glob.glob(f'{ROOT}/ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png'):
    icon(1024, rounded=False).convert('RGB').save(f)
for f in glob.glob(f'{ROOT}/ios/App/App/Assets.xcassets/Splash.imageset/*.png'):
    with Image.open(f) as cur:
        size = cur.size
    splash(*size).save(f)

res = f'{ROOT}/android/app/src/main/res'
for dens, s in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = f'{res}/mipmap-{dens}'
    icon(s).save(f'{d}/ic_launcher.png')
    icon(s).save(f'{d}/ic_launcher_round.png')
    icon(int(s * 2.25), pad=0.26, rounded=False, bg=None).save(f'{d}/ic_launcher_foreground.png')
for f in glob.glob(f'{res}/drawable*/splash.png'):
    with Image.open(f) as cur:
        size = cur.size
    splash(*size).save(f)
print('Listo')
