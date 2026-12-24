import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(170, 900, [(0, 0.8), (P[2], 0.5), (P[3], 0.7), (P[5], 0.9), (s.T, 0.6)], 0.038, 6.1, 0.5)
s.bed(1500, 5200, [(0, 0.6), (P[2], 0.3), (P[3], 0.6), (P[4], 0.9), (P[5] + 1, 1), (s.T, 0.6)], 0.016, 3.1, 0.7)
# Night insects while the evening is up.
s.bed(4300, 5300, [(0, 0), (P[2] - 0.5, 0), (P[2] + 1.5, 1), (P[3] - 0.5, 0.8), (P[3] + 0.5, 0), (s.T, 0)], 0.008, 0.8, 0.7)
s.save(sys.argv[1])
