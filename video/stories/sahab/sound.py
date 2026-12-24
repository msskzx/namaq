import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
P = s.P
r = s.r
s.bed(140, 800, [(0, 0.8), (P[1], 1), (P[2], 0.6), (P[3], 0.5), (P[4], 0.8), (s.T, 0.6)], 0.045, 6.3, 0.6)
s.bed(900, 6500, [(0, 0), (P[2] + 0.2, 0), (P[2] + 3, 1), (P[3] - 0.4, 0.9), (P[3] + 1.5, 0.12), (P[4] - 0.4, 0.1), (P[4] + 1.5, 0.8), (s.T, 0.7)], 0.04, 3.1, 0.25)
for i in range(420):
    at = P[3] + 1 + float(r.random()) * (P[4] - P[3] - 1.2)
    s.hit(at, 0.012 + float(r.random()) * 0.02, 900 + float(r.random()) * 1500, nz=0.5, nd=420, L=0.06, pan=(1, 0.5))
t = P[4]
while t < s.T - 1:
    lit = t - t % 4.2 + 4.2 + 1.1
    if lit > s.T - 1.5:
        break
    s.bed(28, 130, [(0, 0), (lit, 0), (lit + 0.5, 1), (lit + 1.3, 0.5), (lit + 3, 0), (s.T, 0)], 0.09, 1.3, 0.5)
    t += 4.2
s.save(sys.argv[1])
