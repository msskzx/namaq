import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(160, 900, [(0, 0.7), (P[1], 0.4), (P[2], 0.4), (P[3], 0.7), (P[5], 0.4), (P[6], 1), (P[7], 0.7), (P[8], 0.4), (P[10], 0.7), (s.T, 0.5)], 0.035, 6.1, 0.5)
# Leaves in the wind over the palms and the ripe field.
s.bed(1600, 5200, [(0, 0.5), (P[1] - 1, 0.1), (P[5], 0.2), (P[7] - 1, 0.2), (P[7] + 1, 1), (P[8] - 1, 0.8), (P[8] + 1, 0.2), (P[10], 0.5), (s.T, 0.3)], 0.013, 3.1, 0.7)
# Night insects, only while the ayah of the night is up.
s.bed(4300, 5300, [(0, 0), (P[1] - 0.5, 0), (P[1] + 1.5, 1), (P[2] + 3, 0.7), (P[3], 0), (s.T, 0)], 0.008, 0.8, 0.7)
s.save(sys.argv[1])
