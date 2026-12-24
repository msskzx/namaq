import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
AT = s.P
r = s.r
P = [2.5]
for d in (8, 6.5, 4, 7, 8.5, 6, 9, 12):
    P.append(P[-1] + d)
if AT:
    P = AT + [s.T - 2]
s.bed(1300, 5200, [(0, 0.8), (P[1] - 0.5, 0.7), (P[1] + 2.5, 1), (P[2] - 0.6, 0.1), (P[2], 0)], 0.02, 3.1, 0.6)
s.bed(
    90,
    380,
    [(0, 0.4), (P[1], 0.5), (P[1] + 3, 1.5), (P[2] - 0.4, 0.5), (P[3], 0.35), (P[5], 0.5), (P[6], 0.6), (P[7], 0.35), (s.T, 0.4)],
    0.05,
    6.1,
    0.4,
)
for i in range(int((P[5] - P[4] - 1.4) / 0.62)):
    s.hit(
        P[4] + 0.4 + i * 0.62,
        0.03,
        float(r.uniform(70, 92)),
        parts=((1, 1, 28), (1.9, 0.3, 52)),
        nz=0.4,
        nd=80,
        L=0.28,
        pan=(float(r.uniform(0.7, 1)), float(r.uniform(0.7, 1))),
    )
for k in range(9):
    s.hit(P[5] + 0.5 + k * 0.17, 0.016, float(210 + k * 9), parts=((1, 1, 30), (2.7, 0.5, 60)), nz=0.25, nd=120, L=0.2)
s.save(sys.argv[1])
