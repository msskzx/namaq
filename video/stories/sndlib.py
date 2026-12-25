import numpy as np, wave, json, os


class Snd:
    sr = 48000

    def __init__(s, T, seed=3):
        f = os.environ.get("FILM")
        I = json.load(open(f)) if f else None
        s.P = I and I["starts"]
        s.N = T
        s.T = I["old"] if I else T
        s.w = (lambda t: float(np.interp(t, I["clock"], np.arange(len(I["clock"])) / 10))) if I else lambda t: t
        s.n = int(s.sr * T)
        s.t = np.arange(s.n) / s.sr
        s.r = np.random.default_rng(seed)
        s.o = np.zeros((s.n, 2))

    def band(s, lo, hi, tilt=1.0):
        n = -(-s.n // s.sr) * s.sr
        F = np.fft.rfft(s.r.standard_normal(n))
        f = np.fft.rfftfreq(n, 1 / s.sr)
        g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4) / np.maximum(f, 30) ** (tilt / 2)
        y = np.fft.irfft(F * g, n)[: s.n]
        return y / y.std()

    def env(s, p):
        p = [(s.w(a), b) for a, b in p]
        p = [(-1, p[0][1])] + p + [(s.N + 1, p[-1][1])]
        return np.interp(s.t, [a for a, _ in p], [b for _, b in p])

    def slow(s, per, a):
        return (
            1
            + a * np.sin(2 * np.pi * s.t / per + s.r.uniform(0, 6)) * 0.6
            + a * np.sin(2 * np.pi * s.t / (per * 0.37) + s.r.uniform(0, 6)) * 0.4
        )

    def bed(s, lo, hi, p, g, per=5.3, a=0.35):
        e = s.env(p)
        for c in (0, 1):
            s.o[:, c] += s.band(lo, hi) * e * s.slow(per, a) * g

    def over(s, first, after, level=1):
        end = s.P[after] if after < len(s.P) else s.T
        return [(0, 0 if first else level), (s.P[first] - 0.3, 0 if first else level), (s.P[first] + 0.5, level), (end - 0.5, level), (end + 0.3, 0), (s.T, 0)]

    def wind(s, first, after, low, high, gain):
        s.bed(low, high, s.over(first, after), gain, 5.7, 0.6)

    def crackle(s, first, after, rate=0.22, gain=0.09):
        end = s.P[after] if after < len(s.P) else s.T
        t = s.P[first] + 0.5
        while t < end - 0.5:
            s.hit(t, float(s.r.uniform(0.2, 1)) * gain, float(s.r.uniform(700, 2100)), parts=((1, 0.3, 160),), nz=1, nd=320, L=0.08, pan=(float(s.r.uniform(0.5, 1)), float(s.r.uniform(0.5, 1))))
            t += float(s.r.exponential(rate)) + 0.03

    def creak(s, at, length=1.6, gain=0.05):
        for i in range(int(length / 0.1)):
            s.hit(at + i * 0.1, gain, float(s.r.uniform(150, 230)), parts=((1, 1, 26), (3.1, 0.6, 40)), nz=0.4, nd=90, L=0.2)

    def hit(s, at, g, f0, parts=((1, 1, 38), (2.3, 0.5, 60), (3.9, 0.3, 95)), nz=0.7, nd=260, L=0.6, pan=(1, 0.85)):
        k = np.arange(int(s.sr * L)) / s.sr
        y = (
            sum((a * np.sin(2 * np.pi * f0 * m * k + m) * np.exp(-k * d) for m, a, d in parts))
            + s.r.standard_normal(len(k)) * np.exp(-k * nd) * nz
        )
        i = int(s.w(at) * s.sr)
        y = y[: max(0, s.n - i)]
        s.o[i : i + len(y)] += (y * g)[:, None] * np.array(pan)

    def drip(s, at, g, f0, pan=(1, 0.8)):
        k = np.arange(int(s.sr * 0.28)) / s.sr
        y = np.sin(2 * np.pi * (f0 * k + f0 * 1.4 * k * k)) * np.exp(-k * 22) * (1 - np.exp(-k * 900))
        i = int(s.w(at) * s.sr)
        y = y[: max(0, s.n - i)]
        s.o[i : i + len(y)] += (y * g)[:, None] * np.array(pan)

    def save(s, f, rms=-26):
        o = s.o
        o = o * (10 ** (rms / 20) / o.std())
        pk = abs(o).max()
        if pk > 0.7:
            o = np.tanh(o / 0.7) * 0.7
        fd = np.clip(np.minimum(s.t / 0.4, (s.N - s.t) / 1.2), 0, 1)[:, None]
        o = o * fd
        print("peak", round(float(abs(o).max()), 3))
        w = wave.open(f, "wb")
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(s.sr)
        w.writeframes((o * 32767).astype("<i2").tobytes())
