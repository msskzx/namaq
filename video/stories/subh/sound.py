import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
s.bed(90, 420, [(0, 0.5), (P[2], 0.6), (P[3] + 2, 1), (P[5] + 2, 0.8), (P[10], 0.7), (P[11] + 3, 0.4), (s.T, 0.4)], 0.045, 7.3, 0.5)
s.bed(380, 1500, [(0, 0.5), (P[3], 0.4), (P[3] + 3, 0.9), (P[5], 0.5), (P[11], 0.4), (s.T, 0.6)], 0.012, 5.1, 0.7)
s.save(sys.argv[1])
