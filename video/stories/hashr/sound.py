import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
start, second = s.P
r = s.r
s.bed(90, 420, [(0, 0.7), (start + 4, 0.8), (start + 8, 1), (second, 0.8), (s.T, 0.6)], 0.05, 6.3, 0.5)
s.bed(28, 95, [(0, 0), (start + 4, 0), (start + 8, 0.9), (start + 13, 1), (second - 1, 0.4), (second + 1, 0), (s.T, 0)], 0.075, 3.7, 0.3)
for i in range(15):
    at = start + 7.6 + i * 0.52 + float(r.uniform(-0.15, 0.15))
    s.hit(
        at,
        float(r.uniform(0.05, 0.13)),
        float(r.uniform(48, 88)),
        nz=0.9,
        nd=70,
        L=0.7,
        pan=(float(r.uniform(0.5, 1)), float(r.uniform(0.5, 1))),
    )
s.save(sys.argv[1])
