import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
r = s.r
P = [2.5]
for d in (4.2, 5, 5.6, 5.6, 5, 5.2, 3, 5.6):
    P.append(P[-1] + d)
s.bed(110, 430, [(0, 0.7), (P[2], 1), (P[3], 0.6), (P[5], 0.45), (P[7], 1), (P[8] + 3, 0.5)], 0.045, 8.1, 0.55)
s.bed(1800, 5200, [(0, 0.25), (P[2], 0.35), (P[3], 0.12), (P[6], 0.1), (P[7], 0.3), (P[8], 0.1)], 0.01, 3.3, 0.7)
import numpy as np

t = 0.4
while t < s.T - 3.2:
    L = 0.22 + 0.12 * r.random()
    k = np.arange(int(s.sr * L)) / s.sr
    n = r.standard_normal(len(k))
    F = np.fft.rfft(n)
    f = np.fft.rfftfreq(len(k), 1 / s.sr)
    y = np.fft.irfft(F / (1 + (900 / np.maximum(f, 1)) ** 4) / (1 + (f / 3400) ** 4), len(k))
    y = y / y.std() * np.sin(np.pi * k / L) ** 2
    i = int(s.w(t) * s.sr)
    s.o[i : i + len(y)] += (y * 0.022)[:, None] * np.array([r.uniform(0.6, 1), r.uniform(0.6, 1)])
    t += r.uniform(0.55, 0.95) * (1.6 if P[4] < t < P[7] else 1)
s.save(sys.argv[1])
