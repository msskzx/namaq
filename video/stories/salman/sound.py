import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r


def fire(first, after):
    s.bed(90, 480, s.over(first, after), 0.06, 1.9, 0.5)
    s.bed(900, 3200, s.over(first, after), 0.014, 0.9, 0.7)
    s.crackle(first, after)


def water(first, after):
    s.bed(260, 1100, s.over(first, after), 0.034, 3.3, 0.75)
    s.bed(1400, 4200, s.over(first, after), 0.012, 2.1, 0.8)


fire(0, 3)
s.wind(3, 5, 300, 1500, 0.035)
s.wind(5, 8, 180, 900, 0.03)
fire(8, 10)
s.wind(10, 13, 70, 260, 0.03)
freed, opens = P[12] + 0.5, P[12] + 1.5
s.hit(freed, 0.3, 610, parts=((1, 1, 22), (2.7, 0.6, 30), (4.4, 0.4, 44)), nz=0.8, nd=120, L=0.5)
s.creak(opens)
s.bed(300, 1900, [(0, 0), (opens, 0), (opens + 1.6, 1), (P[13] - 0.5, 1), (P[13] + 0.3, 0), (s.T, 0)], 0.03, 4.1, 0.6)
s.wind(13, 14, 240, 1200, 0.034)
s.wind(14, 17, 70, 240, 0.03)
for page in (14, 15, 16):
    for _ in range(4):
        s.hit(P[page] + float(r.uniform(1, 6)), 0.03, float(r.uniform(2300, 3400)), parts=((1, 1, 18), (2.6, 0.5, 26)), nz=0.1, nd=300, L=0.4)
s.wind(17, 20, 90, 360, 0.024)
water(20, 22)
s.wind(22, 23, 200, 1000, 0.036)
s.wind(23, 25, 420, 2300, 0.05)
s.wind(25, 27, 80, 340, 0.026)
s.wind(27, 29, 240, 1500, 0.036)
water(29, 30)
s.save(sys.argv[1])
