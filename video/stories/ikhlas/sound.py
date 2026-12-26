import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
s.bed(90, 320, [(0, 0.6), (s.T / 2, 0.9), (s.T, 0.6)], 0.03, 9.2, 0.5)
s.bed(900, 2600, [(0, 0.2), (s.T / 2, 0.32), (s.T, 0.2)], 0.006, 5.1, 0.7)
s.save(sys.argv[1])
