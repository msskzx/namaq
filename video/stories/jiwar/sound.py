import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P

s.wind(0, 2, 200, 900, 0.022)
s.wind(2, 4, 260, 1500, 0.04)
s.bed(90, 480, s.over(4, 5), 0.05, 1.9, 0.5)
s.crackle(4, 5)
s.wind(5, 7, 120, 700, 0.028)
s.wind(7, 10, 70, 240, 0.022)
s.crackle(7, 10, 1.1, 0.03)
s.wind(10, 12, 90, 420, 0.026)
s.crackle(10, 12, 0.8, 0.035)
s.wind(12, 16, 240, 1200, 0.03)
s.wind(16, 18, 80, 300, 0.028)
for page in (16, 17):
    for at in (1.2, 3.6):
        s.creak(P[page] + at, 0.6, 0.018)
s.wind(18, 19, 160, 1100, 0.036)
s.save(sys.argv[1])
