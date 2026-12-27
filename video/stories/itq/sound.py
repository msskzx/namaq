import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r


def leaves(first, after, loud):
    s.wind(first, after, 240, 1500, loud)
    s.bed(1800, 5200, s.over(first, after), loud * 0.3, 1.3, 0.8)


leaves(0, 2, 0.032)
leaves(2, 5, 0.044)
leaves(5, 6, 0.028)
s.wind(6, 9, 90, 380, 0.024)
leaves(9, 11, 0.022)
s.wind(11, 14, 60, 210, 0.026)
s.wind(14, 18, 220, 1100, 0.034)
leaves(18, 19, 0.028)
s.wind(19, 21, 160, 800, 0.03)
for page in (19, 20):
    for _ in range(4):
        s.hit(P[page] + float(r.uniform(0.6, 5.4)), 0.16, float(r.uniform(90, 130)), parts=((1, 1, 26), (1.9, 0.4, 40)), nz=0.9, nd=70, L=0.4)
leaves(21, 22, 0.03)
s.wind(22, 26, 70, 260, 0.026)
s.creak(P[25] + 1)
for at in (1.3, 1.7, 2.1, 2.6):
    s.hit(P[25] + at, 0.05, float(r.uniform(1500, 2300)), parts=((1, 1, 9), (2.7, 0.5, 14)), nz=0.2, nd=200, L=0.6)
leaves(26, 27, 0.036)
s.save(sys.argv[1])
