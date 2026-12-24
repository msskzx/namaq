import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
r = s.r
P = [2.5]
for d in (4.4, 4.4, 5.4, 4.4, 4.8, 6.6):
    P.append(P[-1] + d)
s.bed(100, 420, [(0, 0.7), (P[1], 0.8), (P[2], 1), (P[4], 1.1), (P[5], 0.9), (P[6], 1), (s.T, 0.5)], 0.05, 6.7, 0.55)
s.bed(420, 1300, [(0, 0.1), (P[2], 0.5), (P[4], 0.6), (P[5] + 1, 0.2), (P[5] + 3, 0.7), (P[6] + 2, 0.4), (s.T, 0.2)], 0.02, 4.1, 0.8)
t = 0.6
while t < s.T - 2.5:
    if P[2] + 0.6 < t < P[5] + 1.1:
        t += 0.2
        continue
    fast = P[5] + 2.4 < t < P[6] + 1.6
    s.hit(
        t,
        0.05 * (1.15 if fast else 0.8),
        float(r.uniform(62, 82)),
        parts=((1, 1, 26), (1.9, 0.35, 50)),
        nz=0.35,
        nd=70,
        L=0.3,
        pan=(float(r.uniform(0.7, 1)), float(r.uniform(0.7, 1))),
    )
    t += float(r.uniform(0.36, 0.42)) if fast else float(r.uniform(0.58, 0.7))
s.save(sys.argv[1])
