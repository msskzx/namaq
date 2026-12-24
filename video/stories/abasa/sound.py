import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(120, 620, [(0, 0.8), (P[7], 0.5), (P[8], 0.9), (P[10], 0.5), (s.T, 0.5)], 0.045, 6.1, 0.5)
s.bed(1300, 8600, [(0, 0), (P[8] - 0.4, 0), (P[8] + 1.8, 1), (P[9] + 2, 0.9), (P[9] + 5.4, 0), (s.T, 0)], 0.06, 3.3, 0.15)
for i in range(70):
    s.drip(P[8] + 1 + float(r.random()) * (P[9] + 3 - P[8]), 0.02 + float(r.random()) * 0.03, 600 + float(r.random()) * 900)
for i in range(7):
    s.hit(P[9] + 0.4 + i * 0.36, 0.06, 58 + float(r.uniform(-8, 8)), nz=0.8, nd=70, L=0.6)
s.bed(1900, 6400, [(0, 0), (P[10], 0), (P[12], 0.7), (s.T - 1, 0.8), (s.T, 0.6)], 0.022, 2.9, 0.6)
s.save(sys.argv[1])
