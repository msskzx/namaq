import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(130, 600, [(0, 0.7), (P[3], 0.5), (s.T, 0.4)], 0.035, 6.2, 0.5)
s.bed(420, 3000, [(0, 0), (P[3] + 0.3, 0), (P[3] + 3, 1), (P[5], 0.8), (s.T, 0.35)], 0.05, 2.3, 0.45)
for i in range(130):
    s.drip(P[3] + 0.6 + float(r.random()) * (s.T - P[3] - 2), 0.014 + float(r.random()) * 0.026, 340 + float(r.random()) * 700, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.save(sys.argv[1])
