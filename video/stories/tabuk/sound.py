import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P


def cloth(at, gain=0.05):
    for i in range(6):
        s.hit(at + i * 0.17 + float(s.r.uniform(0, 0.09)), gain * float(s.r.uniform(0.4, 1)), float(s.r.uniform(90, 160)), parts=((1, 0.5, 40),), nz=0.9, nd=60, L=0.25)


s.wind(0, 1, 200, 1200, 0.022)
s.wind(1, 3, 700, 3200, 0.014)
s.creak(P[1] + 2.0, 1.2, 0.03)
s.wind(3, 5, 160, 900, 0.02)
s.creak(P[4] + 1.8, 0.8, 0.035)
s.wind(5, 6, 180, 2300, 0.075)
cloth(P[5] + 1.0, 0.07)
cloth(P[5] + 3.4, 0.07)
s.wind(6, 7, 160, 1500, 0.05)
s.wind(7, 8, 240, 1200, 0.014)
cloth(P[7] + 1.6, 0.03)
s.wind(8, 9, 90, 600, 0.034)
s.wind(9, 11, 700, 3200, 0.012)
s.wind(11, 13, 200, 1300, 0.02)
s.wind(13, 15, 120, 700, 0.012)
s.save(sys.argv[1])
