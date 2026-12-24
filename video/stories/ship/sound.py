import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r

s.bed(110, 620, [(0, 0.8), (P[4] - 0.4, 0.8), (P[4] + 0.6, 0.35), (P[5] - 0.6, 0.4), (P[5] + 0.6, 1), (P[6], 0.7), (s.T, 0.6)], 0.06, 5.2, 0.55)
s.bed(700, 3000, [(0, 0.6), (P[4] - 0.4, 0.6), (P[4] + 0.6, 0.15), (P[5] - 0.4, 0.2), (P[5] + 1, 1), (P[6], 0.5), (s.T, 0.45)], 0.03, 4.1, 0.65)
at = 1.5
while at < s.T - 2:
    s.hit(at, 0.022, 96 + float(r.uniform(-14, 14)), ((1, 1, 9), (1.52, 0.6, 12), (2.31, 0.3, 16)), nz=0.12, nd=30, L=0.7)
    at += 2.6 + float(r.random()) * 2.2
s.hit(P[3] + 3.0, 0.08, 120, nz=0.9, nd=40, L=0.5)
for i in range(16):
    s.drip(P[3] + 3.4 + i * 0.26 + float(r.random()) * 0.2, 0.02 + float(r.random()) * 0.02, 420 + float(r.random()) * 500)
s.save(sys.argv[1])
