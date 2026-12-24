import json
import sys

sys.path.insert(0, __file__.rsplit("/", 2)[0] + "/stories")
import numpy as np
from sndlib import Snd

out, seconds = sys.argv[1], float(sys.argv[2])
s = Snd(seconds)
if len(sys.argv) > 3:
    clock = json.loads(sys.argv[3])
    s.w = lambda t: float(np.interp(t, clock["full"], clock["short"]))
s.bed(45, 260, [(0, 0.15), (0.9, 0.7), (1.6, 1.0), (2.4, 0.5), (3.4, 0.2), (5.5, 0.12)], 1.0, a=0.15)
s.bed(300, 2200, [(0, 0.12), (0.7, 0.4), (1.45, 0.9), (1.8, 1.0), (2.6, 0.35), (3.6, 0.16), (4.6, 0.22), (5.5, 0.1)], 0.8, a=0.2)
s.bed(2500, 9000, [(0, 0), (1.2, 0.15), (1.75, 0.7), (2.3, 0.4), (3.3, 0.12), (4.4, 0.1), (5.5, 0.03)], 0.45, a=0.2)
s.drip(2.92, 0.9, 520)
s.drip(3.08, 0.4, 760, (0.7, 1))
s.save(out, rms=-22)
