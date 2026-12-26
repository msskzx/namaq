"""The recitation alone, with no effects. VOICE is the path of the recording, which stays out of this public repo."""
import os
import subprocess
import sys
import wave

import numpy as np

VOICE_AT, RATE = 0.5, 48000
voice = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", os.environ["VOICE"], "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.05,afade=t=out:st=32.8:d=0.35", "-ac", "2", "-ar", str(RATE), "-f", "f32le", "-"],
    capture_output=True,
    check=True,
).stdout
voice = np.frombuffer(voice, np.float32).reshape(-1, 2)
film = np.zeros((int(RATE * float(sys.argv[2])), 2), np.float32)
at = int(VOICE_AT * RATE)
film[at : at + len(voice)] = voice
print("peak", round(float(abs(film).max()), 3))
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes((np.clip(film, -1, 1) * 32767).astype("<i2").tobytes())
