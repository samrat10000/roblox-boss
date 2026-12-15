"""Grade rendered frames (bloom, vignette, light grain) and encode the MP4 with the score.

    python finish.py <frames_dir> <score.wav> <out.mp4> [crf]

Needs NumPy, Pillow and ffmpeg on PATH. Frames are NNNN.png from 0, with no gaps
(450 for the 15 s cut, 900 for the 30 s cut).
"""
import os, sys, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter

src, wav, out = sys.argv[1:4]
crf = sys.argv[4] if len(sys.argv) > 4 else '17'
frames = sorted(f for f in os.listdir(src) if f.endswith('.png') and f[:4].isdigit() and len(f) == 8)
assert frames and frames == ['%04d.png' % i for i in range(len(frames))], 'frames must run 0000.png to NNNN.png with no gaps'
seconds = '%.3f' % (len(frames) / 30.0)
tmp = tempfile.mkdtemp(prefix='fl-grade-')
vig = None
for i, name in enumerate(frames):
    im = Image.open(os.path.join(src, name)).convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    h, w, _ = a.shape
    if vig is None:
        yy, xx = np.mgrid[0:h, 0:w]
        r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h * 0.46) / (h / 2)) ** 2)
        vig = (1 - 0.28 * np.clip(r - 0.45, 0, 1) ** 1.6)[..., None]
    lum = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    hi = np.clip((lum - 0.62) / 0.38, 0, 1)[..., None] * a
    hi_im = Image.fromarray((hi * 255).astype(np.uint8))
    bloom = (np.asarray(hi_im.filter(ImageFilter.GaussianBlur(w * 0.012))).astype(np.float32) * 0.55
             + np.asarray(hi_im.filter(ImageFilter.GaussianBlur(w * 0.045))).astype(np.float32) * 0.35) / 255
    g = a + bloom * (1 - a * 0.5)
    g *= vig
    rng = np.random.default_rng(i)
    g += (rng.standard_normal((h, w, 1)).astype(np.float32) * 0.012)
    Image.fromarray((np.clip(g, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(tmp, name), compress_level=1)
    if i % 50 == 0:
        print('graded', i, flush=True)
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-start_number', '0', '-i', os.path.join(tmp, '%04d.png'),
       '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', crf,
       '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '256k', '-t', seconds,
       '-movflags', '+faststart', out]
subprocess.run(cmd, check=True)
print('wrote', out)
