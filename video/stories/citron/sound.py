import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r

s.bed(200, 1100, [(0, 0.7), (P[2], 0.5), (P[3], 0.9), (P[4], 0.6), (s.T, 0.5)], 0.03, 5.8, 0.5)
s.bed(1500, 5200, [(0, 0.4), (P[1], 0.5), (P[2], 0.3), (P[3], 0.8), (P[3] + 3.2, 0.7), (P[4] + 1, 0.3), (s.T, 0.3)], 0.012, 2.9, 0.7)
for at, low in ((P[1] + 0.3, 150), (P[2] + 3.1, 170), (P[4] + 3.7, 130)):
    s.hit(at, 0.07, low, nz=0.5, nd=70, L=0.4)
s.save(sys.argv[1])
