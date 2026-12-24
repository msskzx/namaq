import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(170, 900, [(0, 0.8), (P[1], 0.5), (P[2], 0.6), (P[4], 0.7), (s.T, 0.5)], 0.035, 6.1, 0.5)
s.bed(1500, 6200, [(0, 0), (P[1] + 1, 0), (P[1] + 3.5, 1), (P[1] + 10, 0.9), (P[2] - 1, 0.15), (P[2] + 0.5, 0), (s.T, 0)], 0.03, 2.1, 0.3)
for i in range(110):
    s.drip(P[1] + 2.5 + float(r.random()) * 9.5, 0.008 + float(r.random()) * 0.016, 700 + float(r.random()) * 900, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.bed(120, 700, [(0, 0), (P[2] - 0.6, 0), (P[2] + 1.6, 1), (P[4], 0.9), (s.T, 0.6)], 0.06, 7.2, 0.7)
s.bed(600, 3000, [(0, 0), (P[2] - 0.6, 0), (P[2] + 1.6, 0.8), (P[4], 0.6), (s.T, 0.4)], 0.02, 5.1, 0.8)
s.save(sys.argv[1])
