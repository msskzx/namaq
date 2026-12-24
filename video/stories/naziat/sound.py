import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(110, 560, [(0, 0.7), (P[1] + 3, 1), (P[2] + 2, 0.4), (P[3], 0.8), (s.T, 0.6)], 0.05, 6.4, 0.5)
s.bed(4200, 5200, [(0, 0), (P[2] + 1, 0), (P[2] + 3, 1), (P[2] + 5.5, 0.8), (P[2] + 8, 0), (s.T, 0)], 0.008, 0.9, 0.7)
s.bed(420, 2600, [(0, 0), (P[4], 0), (P[4] + 3, 1), (s.T, 0.7)], 0.034, 2.1, 0.6)
for i in range(60):
    s.drip(P[4] + 0.4 + float(r.random()) * (s.T - P[4] - 2), 0.012 + float(r.random()) * 0.02, 380 + float(r.random()) * 620)
for i in range(6):
    s.hit(P[5] + 0.5 + i * 0.95, 0.11, 46 - i, nz=0.35, nd=50, L=1.0)
s.save(sys.argv[1])
