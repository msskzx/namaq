import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
s.bed(160, 700, [(0, 0.8)], 0.045, 7.3, 0.6)
s.bed(700, 2600, [(0, 0.5)], 0.016, 11.1, 0.7)
s.bed(2600, 5200, [(0, 0.3)], 0.006, 4.7, 0.6)
s.save(sys.argv[1], -30)
