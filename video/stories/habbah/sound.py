import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(160, 850, [(0, 0.6), (P[1], 0.8), (P[2], 0.6), (P[3], 1), (s.T, 0.7)], 0.04, 6.1, 0.6)
s.hit(6.6, 0.05, 150, nz=0.6, nd=60, L=0.35)
s.bed(1800, 6200, [(0, 0), (P[1], 0), (P[1] + 3, 0.6), (P[2], 0.3), (P[3], 0.4), (P[3] + 4, 1), (s.T, 0.7)], 0.02, 2.7, 0.5)
s.save(sys.argv[1])
