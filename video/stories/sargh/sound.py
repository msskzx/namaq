import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P

s.wind(0, 2, 160, 900, 0.03)
s.wind(2, 3, 80, 360, 0.024)
s.crackle(2, 3, 0.6, 0.04)
s.wind(3, 5, 110, 620, 0.04)
s.wind(5, 8, 80, 360, 0.024)
s.crackle(5, 8, 0.6, 0.04)
s.wind(8, 10, 260, 1500, 0.034)
s.bed(260, 1100, s.over(10, 12), 0.026, 3.3, 0.75)
s.bed(1800, 5200, s.over(10, 12), 0.014, 3.7, 0.8)
s.wind(12, 14, 90, 420, 0.028)
s.hit(P[12] + 0.9, 0.16, 92, parts=((1, 1, 9), (2.1, 0.5, 16)), nz=0.3, nd=60, L=0.9)
s.wind(14, 15, 240, 1500, 0.036)
s.save(sys.argv[1])
