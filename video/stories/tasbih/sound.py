import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))

s.wind(0, 2, 90, 420, 0.02)
s.bed(120, 700, s.over(0, 2), 0.05, 1.85, 0.8)
s.bed(1500, 4200, s.over(0, 2), 0.012, 1.85, 0.8)
s.crackle(0, 2, 0.7, 0.03)
s.wind(2, 4, 300, 1900, 0.034)
s.wind(4, 9, 80, 340, 0.024)
s.crackle(4, 6, 0.8, 0.03)
s.save(sys.argv[1])
