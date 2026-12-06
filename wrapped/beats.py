"""Find the beats in your song so every cut lands on one.

usage: python3 beats.py song.mp3 [start_seconds=0] [length_seconds=32]
prints the tempo and a list of beat times (seconds from your start point).
needs: ffmpeg and numpy (pip install numpy).
"""
import subprocess, sys, json
import numpy as np

src = sys.argv[1]
start = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0
length = float(sys.argv[3]) if len(sys.argv) > 3 else 32.0
SR, HOP = 22050, 512

pcm = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(length), '-i', src,
                      '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, dtype=np.float32)

# onset strength: positive change in band energy, frame by frame
frames = np.lib.stride_tricks.sliding_window_view(x, 2048)[::HOP] * np.hanning(2048)
spec = np.log1p(np.abs(np.fft.rfft(frames, axis=1)))
flux = np.maximum(0, np.diff(spec, axis=0)).sum(axis=1)
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
fps = SR / HOP

# tempo: strongest autocorrelation between 70 and 180 bpm
ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]
lags = np.arange(len(ac))
ok = (lags >= fps * 60 / 180) & (lags <= fps * 60 / 70)
period = lags[ok][np.argmax(ac[ok])]
bpm = 60 * fps / period

# phase: the offset whose beat grid collects the most onset energy
best = max(range(int(period)), key=lambda o: flux[o::period].sum())
beats = [round((best + i * period) / fps, 3) for i in range(int((len(flux) - best) / period) + 1)]
strong = [b for b in beats if flux[min(len(flux) - 1, int(b * fps))] > 1.0]

print(json.dumps({'bpm': round(bpm, 1), 'beats': beats, 'strong_beats': strong}, indent=1))
