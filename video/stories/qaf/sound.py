import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0])
from sndlib import Snd

s = Snd(float(sys.argv[2]))
AT = s.P
r = s.r
end = s.T
s.bed(120, 700, [(0, 0.35), (AT[1], 0.5), (AT[1] + 4, 0.7), (AT[2], 0.4), (AT[3], 0.25), (AT[4], 0.7), (end, 0.6)], 0.05)
for i in range(3):
    s.hit(AT[1] + 3.2 + i * 0.75, 0.16, 46 - i * 5, nz=0.15, nd=60, L=0.9)
s.bed(1400, 9000, [(0, 0), (AT[3] + 0.8, 0), (AT[3] + 2.6, 1), (AT[3] + 6.5, 0.6), (AT[4] - 0.6, 0.5), (AT[4] + 0.8, 0), (end, 0)], 0.055, 3.1, 0.15)
for i in range(70):
    s.drip(AT[3] + 1.6 + r.random() * (AT[4] - AT[3] - 1.8), 0.02 + r.random() * 0.03, 700 + r.random() * 900, (r.uniform(0.5, 1), r.uniform(0.5, 1)))
s.bed(2200, 7000, [(0, 0), (AT[4] - 0.4, 0), (AT[4] + 1.5, 0.8), (end - 3, 0.6), (end, 0)], 0.022, 2.3, 0.6)
s.save(sys.argv[1])
