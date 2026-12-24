import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd
import numpy as np

s = Snd(float(sys.argv[2]))
AT = s.P
P = [2.5]
[P.append(P[-1] + d) for d in (8, 10.5, 7, 8, 8, 6.5, 8, 7.5)]
if AT:
    P = AT + [s.T - 2]
c, dr, ra, sa, fi, st = P[2:8]
s.bed(
    110,
    480,
    [(0, 0.7), (P[1], 0.8), (c, 0.5), (dr + 1, 0.6), (dr + 4, 1), (ra, 0.8), (ra + 3, 0.3), (sa, 0.5), (fi, 0.45), (s.T, 0.5)],
    0.045,
    7.3,
    0.5,
)
s.bed(1500, 6000, [(c + 0.5, 0), (c + 3.5, 0.5), (dr + 1, 0.6), (dr + 3.4, 1), (dr + 5, 0.1), (ra, 0)], 0.016, 2.9, 0.6)
s.bed(700, 6500, [(ra + 1.2, 0), (ra + 4, 0.9), (sa - 0.6, 0.9), (sa + 0.8, 0)], 0.05, 4.3, 0.12)
s.bed(170, 800, [(fi + 0.6, 0), (fi + 3, 0.8), (st - 0.3, 0.8), (st + 1, 0.3), (s.T, 0.25)], 0.03, 1.7, 0.35)
r = s.r
for t in r.uniform(fi + 1, st - 0.3, 34):
    s.hit(float(t), float(r.uniform(0.008, 0.03)), float(r.uniform(700, 1900)), nz=1, nd=420, L=0.08, pan=(0.75, 1))
for t in r.uniform(st, st + 7, 8):
    s.hit(float(t), float(r.uniform(0.004, 0.01)), float(r.uniform(700, 1500)), nz=1, nd=420, L=0.08)
for t in list(r.uniform(ra + 4, sa, 10)) + list(r.uniform(sa + 0.5, sa + 2, 2)):
    s.drip(float(t), float(r.uniform(0.03, 0.06)), float(r.uniform(520, 1150)))
s.save(sys.argv[1])
