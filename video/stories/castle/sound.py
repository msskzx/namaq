import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P


def shut(at, gain=0.16):
    s.hit(at, gain, 74, parts=((1, 1, 13), (2.2, 0.5, 24)), nz=0.4, nd=70, L=0.6)
    s.hit(at + 0.22, gain * 0.6, 240, parts=((1, 1, 34), (2.6, 0.5, 52)), nz=0.6, nd=150, L=0.3)


def iron(at, gain=0.05):
    for i in range(5):
        s.hit(at + i * 0.13 + float(s.r.uniform(0, 0.06)), gain * float(s.r.uniform(0.5, 1)), float(s.r.uniform(1900, 3100)), parts=((1, 1, 16), (2.7, 0.5, 24), (4.3, 0.3, 40)), nz=0.2, nd=260, L=0.5)


s.wind(0, 2, 220, 1300, 0.032)
s.wind(2, 4, 160, 820, 0.028)
shut(P[3] + 4.6, 0.14)
s.crackle(4, 6)
iron(P[4] + 1.4)
iron(P[5] + 1.2, 0.04)
s.wind(6, 7, 260, 1500, 0.024)
s.creak(P[7] + 0.8, 1.2, 0.04)
shut(P[7] + 2.2)
s.creak(P[7] + 3.2, 1.0, 0.03)
shut(P[7] + 4.5, 0.12)
s.wind(8, 12, 60, 210, 0.03)
s.wind(12, 14, 300, 1700, 0.026)
s.wind(14, 15, 220, 1100, 0.034)
s.wind(15, 17, 400, 2300, 0.036)
s.save(sys.argv[1])
