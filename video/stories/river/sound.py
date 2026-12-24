import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r

s.bed(130, 600, [(0, 0.6), (s.T, 0.5)], 0.03, 6.1, 0.4)
s.bed(420, 2700, [(0, 0.6), (P[1], 0.9), (P[3], 0.7), (P[4], 1), (s.T, 0.6)], 0.045, 2.4, 0.4)
s.bed(4200, 5200, [(0, 0), (P[2] + 6.5, 0), (P[2] + 8.4, 0.8), (P[3] - 0.5, 0.6), (P[3] + 0.5, 0), (s.T, 0)], 0.007, 0.9, 0.7)
for i in range(130):
    s.drip(float(r.random()) * (s.T - 2), 0.01 + float(r.random()) * 0.02, 360 + float(r.random()) * 620, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.save(sys.argv[1])
