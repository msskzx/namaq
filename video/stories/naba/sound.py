import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(110, 520, [(0, 0.6), (P[1], 0.8), (P[3], 0.5), (P[4], 0.3), (P[5], 0.5), (P[8], 1), (P[9] + 2, 0.5), (s.T, 0.5)], 0.045, 5.9, 0.45)
for i in range(3):
    s.hit(P[1] + 1.2 + i * 0.7, 0.1, 50 - i * 5, nz=0.2, nd=60, L=0.9)
s.bed(4200, 5200, [(0, 0), (P[4] + 0.8, 0), (P[4] + 3, 1), (P[5], 0.8), (P[5] + 1.6, 0), (s.T, 0)], 0.008, 0.9, 0.7)
s.bed(1300, 8800, [(0, 0), (P[8] + 1, 0), (P[8] + 3, 1), (P[9] + 0.6, 0.8), (P[9] + 3, 0), (s.T, 0)], 0.06, 3.3, 0.15)
for i in range(60):
    s.drip(
        P[8] + 2 + float(r.random()) * (P[9] - P[8]),
        0.02 + float(r.random()) * 0.03,
        650 + float(r.random()) * 900,
        (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))),
    )
s.bed(2100, 6800, [(0, 0), (P[9] + 1.5, 0), (P[10] + 1, 0.8), (s.T - 2, 0.7), (s.T, 0)], 0.022, 2.4, 0.6)
s.save(sys.argv[1])
