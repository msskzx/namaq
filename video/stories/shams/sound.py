import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(180, 900, [(0, 0.7), (P[1] + 2, 0.4), (P[2] + 2, 0.9), (P[3] + 2, 0.4), (P[5], 0.9), (s.T, 0.6)], 0.045, 6.3, 0.5)
s.bed(700, 3200, [(0, 0.6), (P[3], 0.6), (P[3] + 2, 0.35), (P[5], 0.6), (s.T, 0.5)], 0.02, 3.7, 0.6)
s.bed(4300, 5300, [(0, 0), (P[1] + 2, 0.15), (P[2], 0), (P[3], 0), (P[3] + 2, 1), (P[4] + 1, 0.7), (P[5], 0), (s.T, 0)], 0.009, 0.8, 0.7)
for i in range(70):
    at = float(r.random()) * (s.T - 2)
    s.drip(at, 0.008 + float(r.random()) * 0.014, 380 + float(r.random()) * 500, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.save(sys.argv[1])
