import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(150, 700, [(0, 0.7), (P[1], 0.5), (P[2], 0.6), (s.T, 0.5)], 0.035, 6.6, 0.5)
s.bed(4300, 5300, [(0, 0.6), (P[1] - 1, 0.6), (P[1] + 0.5, 0), (P[2] + 2, 0), (P[2] + 6, 0.6), (s.T, 0.4)], 0.008, 0.8, 0.7)
s.bed(1600, 5200, [(0, 0.2), (P[1], 0.7), (P[2], 0.5), (s.T, 0.3)], 0.01, 3.1, 0.7)
s.save(sys.argv[1])
