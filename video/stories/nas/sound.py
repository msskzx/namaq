import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
s.bed(70, 340, [(0, 0.7), (s.T / 2, 1), (s.T, 0.7)], 0.042, 8.9, 0.5)
s.bed(420, 1300, [(0, 0.5), (s.T / 2, 0.8), (s.T, 0.5)], 0.009, 6.3, 0.7)
s.save(sys.argv[1])
