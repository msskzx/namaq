import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P


def arrow(at, gain=0.05):
    s.hit(at, gain, 520, parts=((1, 0.4, 60), (2.1, 0.2, 90)), nz=0.8, nd=46, L=0.3)


def stones(at, n=5):
    for i in range(n):
        s.hit(at + i * 0.26 + float(s.r.uniform(0, 0.14)), 0.045 * float(s.r.uniform(0.5, 1)), float(s.r.uniform(150, 320)), nz=0.9, nd=90, L=0.35)


s.wind(0, 3, 160, 900, 0.02)
s.drip(P[2] + 2.2, 0.04, 860)
s.wind(3, 5, 240, 1500, 0.034)
s.wind(5, 6, 300, 1900, 0.03)
s.wind(6, 9, 220, 1400, 0.024)
arrow(P[6] + 2.4)
arrow(P[7] + 2.1)
arrow(P[8] + 3.6)
s.wind(9, 11, 140, 900, 0.032)
stones(P[9] + 3.0)
s.wind(11, 13, 240, 1500, 0.026)
stones(P[12] + 2.2, 3)
s.wind(13, 17, 320, 2200, 0.036)
s.wind(17, 20, 260, 2000, 0.026)
s.wind(20, 23, 120, 700, 0.026)
s.wind(23, 26, 180, 1100, 0.02)
s.drip(P[24] + 1.8, 0.05, 900)
s.drip(P[24] + 3.4, 0.04, 820)
s.drip(P[25] + 2.6, 0.045, 880)
s.wind(26, 29, 150, 900, 0.034)
arrow(P[26] + 3.2, 0.04)
s.wind(29, 30, 200, 1200, 0.018)
s.drip(P[29] + 2.4, 0.05, 780)
s.crackle(30, 35)
s.wind(30, 35, 110, 520, 0.014)
s.wind(35, 37, 300, 1900, 0.016)
s.save(sys.argv[1])
