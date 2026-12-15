"""FIRST LIGHT score: a fully synthesized, original 15 s cue (no samples).

    python audio.py out.wav

Cue sheet in seconds (frame = s * 30):
  0.00  low pulse answering the water tap that closes the previous loop
  0.60  feather flutter for the reflection's wing twitch
  1.50  close breath, kick muted
  3.00  shimmer as Vesper forms, 3.50 bass knock + one metallic glass chime
  6.00  reverse choir rises, cut at 7.50, then almost silent
  8.00  main 808 hit (frame 240), feather rush 3 frames later
  8-13.5 sparse 120 BPM half-time phonk, chain ticks on the offbeat
  13.5  drop out, falling feather air, 14.53 water tap prelaps the loop
Everything is rendered on a circular timeline so the end flows into the start.
"""
import sys, wave
import numpy as np

SR = 48000
DUR = 15.0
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
place(low_pulse(), 0.0, 0.9, 0, 0.2)
place(flutter(0.45), 0.52, 0.10, -0.4, 0.4)
place(breath(1.1), 1.55, 0.06, 0.1, 0.3)
place(flutter(0.4, 23), 2.35, 0.05, 0.3, 0.4)
place(shimmer(0.7), 3.0, 0.05, 0.5, 0.8)
place(knock(), 3.5, 0.9, 0, 0.15)
place(chime(), 3.5, 0.22, 0.35, 0.9)
place(flutter(0.8, 9) * 0.6, 3.6, 0.05, -0.2, 0.6)          # ripple across the floor
place(low_pulse(41, 2.0), 3.5, 0.45, 0, 0.1)
place(breath(0.8), 5.2, 0.035, 0, 0.4)
rc = reverse_choir(1.5)
place(rc / np.max(np.abs(rc)), 6.0, 0.30, 0, 0.5)
place(breath(0.45), 7.55, 0.025, 0, 0.0)

# 8.0 s: the main hit
place(kick808(55, 1.8, 2.6), 8.0, 1.0, 0, 0.1)
place(snare() * 0.6, 8.0, 0.35, 0, 0.4)
place(feather_rush(1.0), 8.1, 0.18, 0.0, 0.5)
place(chime(1760, 2.0), 8.0, 0.08, -0.3, 0.9)

beat = 0.5
bass_notes = {8.0: 55.0, 10.0: 43.65, 12.0: 49.0}      # A1, F1, G1
for bar0 in (8.0, 10.0, 12.0):
    if bar0 != 8.0:
        place(kick808(bass_notes[bar0], 1.6, 2.4), bar0, 0.85, 0, 0.1)
    place(kick808(bass_notes[bar0] * 0.5 * 2, 0.4, 1.8), bar0 + 0.75, 0.45, 0, 0.05)
    if bar0 + 1.0 < 13.5:
        place(snare(), bar0 + 1.0, 0.5, 0, 0.35)
    for k in range(8):
        tt = bar0 + k * 0.25
        if tt >= 13.5:
            break
        place(hat(k == 6), tt, 0.05 if k % 2 else 0.08, 0.25 if k % 2 else -0.2, 0.1)
# Cowbell motif, sparse, D minor.
melody = [(9.0, 74), (9.25, 77), (9.75, 72), (10.5, 74), (11.0, 69), (11.5, 72), (11.75, 70), (12.5, 69), (13.0, 74)]
for tt, m in melody:
    place(cowbell(440 * 2 ** ((m - 69) / 12)), tt, 0.09, 0.15, 0.45)
for k in range(10):
    tt = 11.0 + 0.25 + k * 0.25
    if tt >= 13.5:
        break
    if k % 2 == 0:
        place(chain_tick(), tt, 0.05, 0.5, 0.3)

# 13.5 s: drop out, follow the feather down, prelap the tap.
place(air_fall(1.4), 13.5, 0.07, -0.2, 0.5)
place(water_tap(), 14.53, 0.5, 0.0, 0.6)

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
