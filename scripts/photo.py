"""Builds the site's portrait assets from assets-src/azwad.jpg.

python -I scripts/photo.py assets-src/azwad.jpg public/img
  azwad-bw-{1200,640}.webp / .jpg  black-and-white portrait card crop
  azwad-ink.png                     ink-style cutout for the footer crowd
"""
import sys
import cv2
import numpy as np
from PIL import Image, ImageEnhance, ImageOps

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
W, H = im.size

# Portrait card crop (~0.87 aspect) centred on the subject: head near the top third.
crop = (int(W * 0.245), int(H * 0.43), int(W * 0.755), H)
card = im.crop(crop)
g = ImageOps.grayscale(card)
g = ImageOps.autocontrast(g, cutoff=1)
g = ImageEnhance.Contrast(g).enhance(1.12)
for w in (1200, 640):
    h = round(g.height * w / g.width)
    r = g.resize((w, h), Image.LANCZOS)
    r.save(f"{out}/azwad-bw-{w}.webp", quality=82)
    r.save(f"{out}/azwad-bw-{w}.jpg", quality=84)
print("card", g.size, "aspect", round(g.width / g.height, 3))

# Ink cutout: GrabCut seeded with a rectangle around the person plus hard background hints.
bgr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
mask = np.full((H, W), cv2.GC_BGD, np.uint8)
mask[int(H * .47):H, int(W * .315):int(W * .69)] = cv2.GC_PR_FGD
mask[int(H * .53):int(H * .6), int(W * .45):int(W * .52)] = cv2.GC_FGD       # face
mask[int(H * .66):int(H * .9), int(W * .40):int(W * .6)] = cv2.GC_FGD        # jacket core
mask[:int(H * .61), :int(W * .425)] = cv2.GC_BGD                                # building left of head
mask[:int(H * .60), int(W * .56):] = cv2.GC_BGD                                 # building right of head
mask[:int(H * .76), :int(W * .362)] = cv2.GC_BGD                                # wall at shoulder height
mask[:, :int(W * .322)] = cv2.GC_BGD
mask[:, int(W * .675):] = cv2.GC_BGD
bgd, fgd = np.zeros((1, 65)), np.zeros((1, 65))
cv2.grabCut(bgr, mask, None, bgd, fgd, 10, cv2.GC_INIT_WITH_MASK)
fg = np.where((mask == 1) | (mask == 3), 255, 0).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
n, lab, stats, _ = cv2.connectedComponentsWithStats(fg)
fg = np.where(lab == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]), 255, 0).astype(np.uint8)
cs, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
fg = np.zeros_like(fg)
cv2.drawContours(fg, cs, -1, 255, -1)
fg = cv2.GaussianBlur(fg, (9, 9), 0)
fg = np.where(fg > 127, 255, 0).astype(np.uint8)

# Two-tone ink to match the hand-drawn crowd: solid black hair and clothes, white skin with pencil line work.
ep = cv2.edgePreservingFilter(bgr, flags=1, sigma_s=60, sigma_r=0.35)
eg = cv2.createCLAHE(2.0, (8, 8)).apply(cv2.cvtColor(ep, cv2.COLOR_BGR2GRAY))
dark = (eg < 52).astype(np.uint8) * 255
dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
# Fill small light specks inside the jacket (highlights), keep big light areas like the T-shirt and face.
holes = cv2.bitwise_not(dark) & fg
n, lab, stats, _ = cv2.connectedComponentsWithStats(holes)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 1800:
        dark[lab == i] = 255
sketch, _ = cv2.pencilSketch(bgr, sigma_s=50, sigma_r=0.08, shade_factor=0.06)
sketch = cv2.normalize(sketch, None, 0, 255, cv2.NORM_MINMAX)
ink = np.where(sketch < 150, 0, 255).astype(np.uint8)
ink = cv2.medianBlur(ink, 3)
ink[dark > 0] = 0
edge = cv2.morphologyEx(fg, cv2.MORPH_GRADIENT, np.ones((7, 7), np.uint8))
ink[edge > 0] = 0
rgba = np.dstack([ink, ink, ink, fg])
ys, xs = np.where(fg > 0)
rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
o = Image.fromarray(rgba, "RGBA")
o = o.resize((520, round(o.height * 520 / o.width)), Image.LANCZOS)
o.save(f"{out}/azwad-ink.png", optimize=True)
print("ink", o.size)
