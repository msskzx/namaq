import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
GAIT = (0, 0.15, 0.3, 0.48)
STRIDE = 0.92


def gallop(start, end, gain, stone=0.0):
    k = 0
    while start + k * STRIDE < end:
        for i, g in enumerate(GAIT):
            at = start + (k + g) * STRIDE
            if at < end:
                s.hit(at, gain * (1.25 if i == 3 else 0.9), 62 + i * 7 + float(r.uniform(-3, 3)), nz=0.5 + stone, nd=130, L=0.3)
        k += 1


s.bed(100, 480, [(0, 0.5), (P[1], 0.5), (P[2], 0.4), (P[3], 0.8), (P[4], 0.6), (s.T, 0.4)], 0.035, 5.1, 0.45)
gallop(0, P[1] - 0.4, 0.09)
breath = [(0, 0)]
t = 0.3
while t < P[1] - 1:
    breath += [(t, 0), (t + 0.16, 0.9), (t + 0.42, 0)]
    t += STRIDE
s.bed(500, 1900, breath + [(s.T, 0)], 0.03, 7, 0.1)
k = 0
while P[1] - 0.4 + k * 0.46 < P[2] - 0.6:
    at = P[1] - 0.4 + k * 0.46 + (k % 2) * 0.06
    s.hit(at, 0.06, float(r.uniform(900, 1300)), nz=0.8, nd=200, L=0.25)
    s.hit(at, 0.07, 84, nz=0.6, nd=140, L=0.3)
    k += 1
gallop(P[2] + 0.2, P[3], 0.05)
gallop(P[3], P[4], 0.08)
s.bed(300, 2600, [(0, 0), (P[3], 0), (P[3] + 2, 1), (P[4], 0.6), (P[4] + 2, 0.2), (s.T, 0)], 0.05, 2.9, 0.4)
gallop(P[4], P[4] + 5, 0.06)
s.bed(180, 900, [(0, 0), (P[5] - 1, 0), (P[5] + 2, 1), (s.T, 0.8)], 0.035, 5.7, 0.6)
s.save(sys.argv[1])
