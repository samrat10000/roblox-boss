"""FIRST LIGHT v3 score: a fully synthesized, original 30 s cue (no samples).

    python audio30.py out.wav

Same instruments as audio.py, re-scored for the 30-second cut (frame = s * 30):
  0.0   low pulse, footsteps on the wet floor as Sam walks out of the fog
  6.5   he stops; a breath
  7.5   hand up: bass knock, glass chime, ripple across the floor
  7.6-9.5  the staff trembles: low hum with a fast tremolo
  10-12.8  the staff orbits him: three air passes, reverse choir rising
  13.9  the staff settles above his palm: gem chime
  15.0  wings open: main 808 hit and feather rush (frame 450)
  15-26 sparse 120 BPM half-time phonk, cowbell motif, chain ticks
  26.2  drop out, falling feather air; 29.0 water tap as it lands
Rendered on a circular timeline so the end flows into the start.
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(240)
L = np.zeros(N)
R = np.zeros(N)
send = np.zeros(N)          # reverb send (mono)


def t_of(n):
    return np.arange(n) / SR


def place(sig, at, gain=1.0, pan=0.0, rev=0.0):
    """Add sig at time `at`, wrapping past the end so the loop is seamless."""
    i0 = int(at * SR)
    idx = (np.arange(len(sig)) + i0) % N
    lg, rg = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
    np.add.at(L, idx, sig * gain * lg)
    np.add.at(R, idx, sig * gain * rg)
    if rev:
        np.add.at(send, idx, sig * gain * rev)


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    w = np.clip((f - lo * 0.8) / (lo * 0.2 + 1e-9), 0, 1) * np.clip((hi * 1.25 - f) / (hi * 0.25), 0, 1)
    return np.fft.irfft(X * w, len(x))


def env_adsr(n, a, d, peak=1.0):
    t = t_of(n)
    e = np.minimum(t / max(a, 1e-4), 1.0) * np.exp(-np.maximum(t - a, 0) / d)
    return e * peak


def noise(sec):
    return rng.standard_normal(int(sec * SR))


# ---------------------------------------------------------------- instruments
def water_tap():
    n = int(0.5 * SR)
    t = t_of(n)
    f = 1500 * np.exp(-t * 18) + 520
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 22)
    click = bandpass(noise(0.5), 2000, 7000) * np.exp(-t * 160) * 0.4
    return body + click


def low_pulse(f0=46, sec=1.2):
    n = int(sec * SR)
    t = t_of(n)
    return np.sin(2 * np.pi * f0 * t) * env_adsr(n, 0.04, 0.35)


def flutter(sec=0.5, rate=19):
    n = int(sec * SR)
    t = t_of(n)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * rate * t) ** 2
    return bandpass(noise(sec), 500, 3500) * am * np.sin(np.pi * t / sec) ** 2


def breath(sec=1.0):
    n = int(sec * SR)
    t = t_of(n)
    e = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 1.5
    return bandpass(noise(sec), 300, 2200) * e


def chime(f0=1318.5, sec=3.0):
    n = int(sec * SR)
    t = t_of(n)
    out = np.zeros(n)
    for ratio, amp, dec in [(1, 1, 1.4), (2.76, 0.5, 0.9), (5.40, 0.3, 0.55), (8.93, 0.18, 0.3), (0.5, 0.25, 1.8)]:
        out += amp * np.sin(2 * np.pi * f0 * ratio * t + ratio) * np.exp(-t / dec)
    return out * np.minimum(t / 0.002, 1)


def shimmer(sec=0.6):
    n = int(sec * SR)
    t = t_of(n)
    out = np.zeros(n)
    for k, f in enumerate([1760, 2349, 2637, 3520]):
        out += np.sin(2 * np.pi * f * t) * np.exp(-((t - 0.1 * k - 0.1) / 0.06) ** 2)
    return out * 0.5


def kick808(f0=55, sec=1.4, drive=2.2, f_end=None):
    n = int(sec * SR)
    t = t_of(n)
    f_end = f_end or f0 * 0.75
    f = f_end + (f0 * 3 - f_end) * np.exp(-t * 28) + (f0 - f_end) * np.exp(-t * 1.6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env_adsr(n, 0.003, sec * 0.45)
    s = np.tanh(s * drive) / np.tanh(drive)
    click = bandpass(noise(sec), 1500, 6000) * np.exp(-t * 300) * 0.25
    return s + click


def knock():
    return kick808(62, 0.45, 1.5)


def snare():
    n = int(0.35 * SR)
    t = t_of(n)
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30) * 0.5
    sn = bandpass(noise(0.35), 1200, 9000) * np.exp(-t * 16)
    clap = sum(bandpass(noise(0.35), 900, 5000) * np.exp(-np.maximum(t - d, 0) * 60) * (t >= d) for d in (0, 0.009, 0.019))
    return body + sn * 0.7 + clap * 0.5


def hat(open_=False):
    sec = 0.25 if open_ else 0.06
    n = int(sec * SR)
    t = t_of(n)
    return bandpass(noise(sec), 6000, 15000) * np.exp(-t * (14 if open_ else 80))


def cowbell(freq):
    sec = 0.35
    n = int(sec * SR)
    t = t_of(n)
    sq = lambda f: np.sign(np.sin(2 * np.pi * f * t))
    s = sq(freq) + sq(freq * 1.48)
    s = bandpass(s, freq * 0.8, freq * 4)
    return s * np.exp(-t * 11) * np.minimum(t / 0.002, 1)


def chain_tick():
    n = int(0.12 * SR)
    t = t_of(n)
    s = np.zeros(n)
    for f, a in [(3100, 1), (4730, 0.6), (6900, 0.35)]:
        s += a * np.sin(2 * np.pi * f * t) * np.exp(-t * 55)
    return s + bandpass(noise(0.12), 4000, 12000) * np.exp(-t * 120) * 0.4


def reverse_choir(sec=1.5):
    n = int(sec * SR)
    t = t_of(n)
    out = np.zeros(n)
    for midi in (50, 53, 57, 62, 65):            # D minor, open voicing
        f = 440 * 2 ** ((midi - 69) / 12)
        for det in (-0.25, 0.0, 0.25):
            ff = f * 2 ** (det / 12 / 4)
            vib = 1 + 0.004 * np.sin(2 * np.pi * 5.1 * t + midi)
            ph = 2 * np.pi * np.cumsum(ff * vib) / SR
            saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
            out += saw
    vowel = sum(bandpass(out, f * 0.85, f * 1.15) * g for f, g in [(730, 1.0), (1090, 0.6), (2440, 0.25)])
    rise = (np.exp(t / sec * 4.2) - 1) / (np.exp(4.2) - 1)
    return vowel * rise


def feather_rush(sec=0.9):
    n = int(sec * SR)
    t = t_of(n)
    e = (1 - np.exp(-t * 30)) * np.exp(-t * 3.2)
    return bandpass(noise(sec), 700, 6000) * e


def air_fall(sec=1.5):
    n = int(sec * SR)
    t = t_of(n)
    e = np.sin(np.pi * t / sec) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t))
    return bandpass(noise(sec), 250, 1600) * e



# --------------------------------------------------------------------- score
# The walk in cut30.py: 10.5 steps over 3.2 m, a brisk stop from frame 171 to 195.
WALK, STEPS, DECEL0, STOP = 3.2, 10.5, 171, 195
V0 = WALK / (DECEL0 + (STOP - DECEL0) / 2)
STEP = WALK / STEPS


def walked(f):
    if f <= DECEL0:
        return V0 * f
    if f <= STOP:
        t = f - DECEL0
        return V0 * DECEL0 + V0 * (t - t * t / (2 * (STOP - DECEL0)))
    return WALK


# a heel strike each time a foot lands (whole steps), and a soft tap as the
# last foot comes in beside the other
steps, k = [], 1
for f10 in range(0, 2000):
    f = f10 / 10
    if k <= STEPS and walked(f) >= k * STEP - 1e-9:
        steps.append((f / 30, 1.0 if k == int(k) else 0.55))
        k = k + 1 if k + 1 <= STEPS else (STEPS if k < STEPS else 99)
place(low_pulse(), 0.0, 0.9, 0, 0.2)
for j, (ts, soft) in enumerate(steps):
    fade = (1.0 if ts < 5 else 0.6) * soft
    place(knock() * 0.5, ts, 0.16 * fade, 0.12 if j % 2 else -0.12, 0.35)
    place(water_tap(), ts + 0.01, 0.05 * fade, 0.12 if j % 2 else -0.12, 0.4)
place(flutter(0.45), 1.2, 0.08, -0.4, 0.4)
place(shimmer(0.7), 3.0, 0.04, 0.5, 0.8)
place(breath(1.1), 6.5, 0.06, 0.1, 0.3)

# 7.5 s: hand up, the pulse
place(knock(), 7.5, 0.9, 0, 0.15)
place(chime(), 7.5, 0.22, 0.35, 0.9)
place(flutter(0.8, 9) * 0.6, 7.6, 0.05, -0.2, 0.6)
place(low_pulse(41, 2.0), 7.5, 0.45, 0, 0.1)
# 7.6-9.5 s: the staff trembles
tn = int(2.4 * SR)
tt_ = t_of(tn)
hum = np.sin(2 * np.pi * 82.4 * tt_) + 0.4 * np.sin(2 * np.pi * 164.8 * tt_)
hum *= (0.55 + 0.45 * np.sin(2 * np.pi * 14 * tt_)) * np.sin(np.pi * tt_ / 2.4) ** 2
place(hum, 7.6, 0.14, 0.4, 0.3)
# the staff rattles: dry ticks, denser and louder up to the release at 9.5 s,
# a thud on each pull of his arm (8.6 s and 9.23 s) and a crack as it snaps free
rng = np.random.default_rng(7)
tick_t = 7.47
while tick_t < 9.5:
    g = 0.03 + 0.05 * (tick_t - 7.47) / 2.0
    place(bandpass(noise(0.025), 1800, 5200) * np.hanning(int(0.025 * SR)), tick_t, g, 0.45, 0.25)
    tick_t += rng.uniform(0.028, 0.07)
for ts in (8.6, 9.23):
    place(knock() * 0.7, ts, 0.35, 0.3, 0.25)
    place(low_pulse(55, 0.6), ts, 0.18, 0.3, 0.2)
place(knock(), 9.5, 0.55, 0.4, 0.3)
place(air_fall(0.6), 9.5, 0.12, 0.4, 0.4)
place(shimmer(0.9), 9.0, 0.06, 0.4, 0.7)
# 10-12.8 s: the orbit, an air pass each time it crosses in front
for ts, pan in ((10.3, -0.6), (11.2, 0.6), (12.0, -0.5)):
    place(feather_rush(0.7), ts, 0.35, pan, 0.4)
rc = reverse_choir(2.2)
place(rc / np.max(np.abs(rc)), 11.7, 0.45, 0, 0.5)
place(low_pulse(41, 3.0), 10.0, 0.2, 0, 0.3)
# 13.9 s: settles above his palm
place(chime(1318.5, 2.0), 13.9, 0.16, 0.2, 0.9)
place(low_pulse(46, 1.0), 13.9, 0.35, 0, 0.2)
place(breath(0.45), 14.5, 0.025, 0, 0.0)

# 15.0 s: wings open, the main hit
place(kick808(55, 1.8, 2.6), 15.0, 1.0, 0, 0.1)
place(snare() * 0.6, 15.0, 0.35, 0, 0.4)
place(feather_rush(1.0), 15.1, 0.18, 0.0, 0.5)
place(chime(1760, 2.0), 15.0, 0.08, -0.3, 0.9)

STOP = 26.2
bass_notes = [55.0, 43.65, 49.0, 55.0, 43.65, 41.2]   # A1 F1 G1 A1 F1 E1
for b, bar0 in enumerate((15.0, 17.0, 19.0, 21.0, 23.0, 25.0)):
    if b:
        place(kick808(bass_notes[b], 1.6, 2.4), bar0, 0.85, 0, 0.1)
    place(kick808(bass_notes[b], 0.4, 1.8), bar0 + 0.75, 0.45, 0, 0.05)
    if bar0 + 1.0 < STOP:
        place(snare(), bar0 + 1.0, 0.5, 0, 0.35)
    for k in range(8):
        tt = bar0 + k * 0.25
        if tt >= STOP:
            break
        place(hat(k == 6), tt, 0.05 if k % 2 else 0.08, 0.25 if k % 2 else -0.2, 0.1)
motif = [(1.0, 74), (1.25, 77), (1.75, 72), (2.5, 74), (3.0, 69), (3.5, 72), (3.75, 70), (4.5, 69), (5.0, 74)]
for start in (15.0, 21.0):
    for dt, m in motif:
        if start + dt < STOP:
            place(cowbell(440 * 2 ** ((m - 69) / 12)), start + dt, 0.09, 0.15, 0.45)
for k in range(40):
    tt = 18.25 + k * 0.25
    if tt >= STOP:
        break
    if k % 2 == 0:
        place(chain_tick(), tt, 0.05, 0.5, 0.3)

# 26.2 s: drop out, follow the feather down; 29.0 s it lands
place(air_fall(2.8), 26.2, 0.16, -0.2, 0.5)
place(chime(1318.5, 3.0), 26.2, 0.10, -0.3, 0.9)
place(water_tap(), 29.0, 0.5, 0.0, 0.6)
place(low_pulse(46, 1.0), 29.0, 0.4, 0, 0.3)

# ------------------------------------------------------------- reverb + mix
ir_len = int(2.4 * SR)
tir = t_of(ir_len)
irL = rng.standard_normal(ir_len) * np.exp(-tir / 0.55)
irR = rng.standard_normal(ir_len) * np.exp(-tir / 0.55)
irL[:int(0.02 * SR)] = 0
irR[:int(0.023 * SR)] = 0


def circ_conv(x, h):
    M = len(x)
    H = np.fft.rfft(np.pad(h, (0, M - len(h))) if len(h) < M else h[:M])
    return np.fft.irfft(np.fft.rfft(x) * H, M)


wet_l = circ_conv(send, irL)
wet_r = circ_conv(send, irR)
wet_l /= np.max(np.abs(wet_l)) + 1e-9
wet_r /= np.max(np.abs(wet_r)) + 1e-9
dry_peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
mixL = L / dry_peak + 0.16 * wet_l
mixR = R / dry_peak + 0.16 * wet_r
mix = np.stack([mixL, mixR], 1)
mix = np.tanh(mix * 1.15) / np.tanh(1.15)
mix *= 0.89 / np.max(np.abs(mix))          # about -1 dBFS peak
out = sys.argv[1] if len(sys.argv) > 1 else 'first-light.wav'
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())
print('wrote', out, mix.shape[0] / SR, 's')

