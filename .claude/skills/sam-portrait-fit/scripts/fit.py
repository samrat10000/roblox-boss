"""Measure a studio front view against the owner's portrait. Run from site/sam-studio after review.cjs.

  python3 fit.py score   ORIGIN folder/views.png            silhouette match (IoU) and colour error per band
  python3 fit.py miss    ORIGIN folder/views.png out.png    red = portrait only, blue = model only
  python3 fit.py edges   ORIGIN folder/views.png Y0 Y1 STEP  outer edge per image row, portrait vs model
  python3 fit.py compare ORIGIN folder/views.png out.png    portrait | model | 50% blend
  python3 fit.py heads   ORIGIN folder/views.png out.png    portrait head | model head, same mapping, 2x

ORIGIN is the character's sheet x in dist/lineup.png (A01 0, A03 575, A04 856, A06 1435).
review.cjs draws image row iy at screen 1.05*iy - 103.9 and x at 168 + 1.05*(x - 172).
"""
import os, sys
import numpy as np
from PIL import Image

S = 1.05
LINEUP = os.environ.get('LINEUP', 'dist/lineup.png')


def load(origin, views):
    lineup = Image.open(LINEUP).convert('RGB')
    x0, y0 = 172 - 168 / S, 103.9 / S
    art = lineup.crop((int(origin + x0), int(y0), int(origin + x0 + 336 / S), int(y0 + 720 / S))).resize((336, 720), Image.LANCZOS)
    view = Image.open(views).convert('RGB').crop((0, 0, 336, 720))
    a, v = np.asarray(art).astype(int), np.asarray(view).astype(int)
    portrait = ~((a[..., 1] > 161) & (a[..., 2] - a[..., 0] > 8))
    model = ~((abs(v[..., 0] - 215) < 3) & (abs(v[..., 1] - 218) < 3) & (abs(v[..., 2] - 230) < 3))
    return art, view, a, v, portrait, model


def main():
    cmd, origin, views = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    art, view, a, v, P, M = load(origin, views)
    if cmd == 'score':
        both = P & M
        for name, (lo, hi) in {'head': (40, 250), 'torso': (250, 430), 'legs': (430, 720), 'ALL': (0, 720)}.items():
            m = both.copy(); m[:lo] = False; m[hi:] = False
            iou = (P & M)[lo:hi].sum() / (P | M)[lo:hi].sum()
            print(f'{name} IoU {iou:.3f} colour err {np.abs(a - v)[m].mean():.1f}')
    elif cmd == 'miss':
        out = (a * .35 + 160).astype(np.uint8)
        out[P & ~M] = [220, 30, 30]; out[M & ~P] = [30, 60, 220]
        Image.fromarray(out).save(sys.argv[4])
    elif cmd == 'edges':
        f = lambda X: round(172 + (X - 168) / S, 1)
        for row in range(int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])):
            r = int(row * S - 103.9)
            def edge(mask):
                xs = np.where(mask[r])[0]
                return (f(xs.min()), f(xs.max())) if len(xs) else (None, None)
            (pl, pr), (ml, mr) = edge(P), edge(M)
            if None in (pl, ml):
                print(row, 'empty'); continue
            # dL < 0: model sticks out on the screen left. dR > 0: model sticks out on the screen right.
            print(row, 'portrait', pl, pr, 'model', ml, mr, 'dL', round(ml - pl, 1), 'dR', round(mr - pr, 1))
    elif cmd == 'compare':
        c = Image.new('RGB', (336 * 3, 720))
        c.paste(art, (0, 0)); c.paste(view, (336, 0)); c.paste(Image.blend(art, view, .5), (672, 0))
        c.save(sys.argv[4])
    elif cmd == 'heads':
        box = (20, 40, 316, 330)
        A, V = art.crop(box), view.crop(box)
        c = Image.new('RGB', (A.width * 2 + 6, A.height), 'white')
        c.paste(A, (0, 0)); c.paste(V, (A.width + 6, 0))
        c.resize((c.width * 2, c.height * 2), Image.LANCZOS).save(sys.argv[4])


main()
