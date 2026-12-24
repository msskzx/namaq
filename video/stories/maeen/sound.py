import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(160, 800, [(0, 0.6), (P[1], 0.4), (s.T, 0.4)], 0.03, 6.2, 0.5)
# The creak of the rope as the bucket goes down after the water.
for i in range(7):
    s.hit(P[0] + 2.2 + i * 1.35, 0.018, 190 + 14 * (i % 3), nz=0.5, nd=120, L=0.4)
for i in range(14):
    s.drip(P[0] + 0.6 + i * 0.9 + float(r.random()) * 0.4, 0.05 * (1 - i / 16), 520 + float(r.random()) * 300)
s.bed(420, 2700, [(0, 0), (P[1] - 0.6, 0), (P[1] + 1.4, 1), (s.T, 0.7)], 0.045, 2.4, 0.4)
for i in range(60):
    s.drip(P[1] + 0.6 + float(r.random()) * (s.T - P[1] - 2.6), 0.012 + float(r.random()) * 0.02, 420 + float(r.random()) * 620, (float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))))
s.save(sys.argv[1])
