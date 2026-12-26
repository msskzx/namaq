import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

PART = 8
DRY, RAIN, FLOOD, FIRE, MIXED, CAST, CLEAR = range(7)
s = Snd(PART * 7)
s.P = [PART * i for i in range(7)]
s.wind(DRY, RAIN, 160, 700, 0.03)
s.bed(900, 6500, s.over(RAIN, FLOOD), 0.03, 3.1, 0.25)
s.bed(140, 1100, s.over(RAIN, FLOOD, 0.4), 0.05, 2.6, 0.4)
s.bed(140, 1100, s.over(FLOOD, FIRE), 0.06, 2.6, 0.4)
s.bed(90, 480, s.over(FIRE, MIXED, 0.6), 0.05, 1.7, 0.5)
s.crackle(FIRE, MIXED, 0.2, 0.03)
s.bed(180, 1300, s.over(MIXED, CAST, 0.8), 0.05, 2.4, 0.4)
s.bed(300, 1900, s.over(CAST, CLEAR, 0.8), 0.036, 2.2, 0.5)
s.bed(420, 2400, s.over(CLEAR, 7, 0.9), 0.024, 2.2, 0.5)
s.save(sys.argv[1])
