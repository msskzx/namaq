import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P

s.crackle(0, 2)
s.wind(2, 5, 200, 1200, 0.028)
s.wind(5, 8, 220, 1500, 0.024)
s.wind(8, 11, 160, 900, 0.018)
s.creak(P[8] + 1.8, 1.2, 0.035)
s.crackle(11, 14, 0.3)
s.wind(14, 17, 90, 420, 0.024)
s.drip(P[14] + 2.4, 0.05, 900)
s.drip(P[15] + 3.1, 0.04, 820)
s.wind(17, 20, 240, 1700, 0.044)
for page in (20, 21, 22):
    s.wind(page, page + 1, 110, 700, 0.034)
    s.creak(P[page] + 1.6, 1.5, 0.03)
s.wind(23, 27, 260, 1600, 0.026)
s.wind(27, 29, 300, 1900, 0.016)
s.crackle(29, 32, 0.5, 0.12)
s.save(sys.argv[1])
