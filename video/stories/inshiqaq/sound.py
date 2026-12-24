import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(130, 650, [(0, 0.6), (P[1], 0.8), (P[2], 0.5), (P[3], 0.8), (s.T, 0.5)], 0.035, 6.7, 0.5)
s.bed(420, 2300, [(0, 0.6), (P[1], 0.5), (P[2], 0.9), (s.T, 0.6)], 0.025, 4.6, 0.7)
s.bed(4300, 5300, [(0, 0), (P[1], 0), (P[1] + 2, 1), (P[2] + 2, 0.7), (P[3], 0.5), (s.T, 0)], 0.008, 0.8, 0.7)
for i in range(50):
    s.drip(float(r.random()) * (s.T - 2), 0.007 + float(r.random()) * 0.012, 380 + float(r.random()) * 500, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.save(sys.argv[1])
