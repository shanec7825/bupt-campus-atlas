#!/usr/bin/env python3
"""Decode the shipped MP3s, check rhythmic sync and loop geometry, render a listening copy."""
from pathlib import Path
import re
import subprocess
import sys
import numpy as np

TRACKS = Path(__file__).resolve().parents[1] / 'dist' / 'music'
SR, SECONDS = 24000, 108
N = SECONDS * SR
GUARD = SR // 4

def db(x):
    return 20 * np.log10(max(x, 1e-9))

def rms(x):
    return np.sqrt(np.mean(x*x))

def read(name):
    source = TRACKS / ('arcade-' + name + '.mp3')
    data = subprocess.check_output(['ffmpeg','-v','error','-i',str(source),
                                   '-f','f32le','-ac','2','-ar',str(SR),'-'])
    raw = np.frombuffer(data, '<f4').reshape(-1, 2)
    assert len(raw) == N + 2 * GUARD
    x = raw[GUARD:GUARD+N]
    assert np.isfinite(x).all() and np.max(np.abs(x)) < .8
    assert rms(x[:,0]-x[:,1]) > .004, 'unexpected mono fold-down'
    assert rms(x.mean(axis=1)) > .78 * rms(x), 'poor mono compatibility'
    assert np.min(np.sqrt(np.mean(x.reshape(SECONDS,SR,2)**2,axis=(1,2)))) > .009
    # Compare the loop with the continuous encoded pre/post-roll and with
    # the steepest 0.01% of the score's ordinary sample-to-sample changes.
    seam = np.max(np.abs(x[-1] - x[0]))
    q = np.quantile(np.abs(np.diff(x,axis=0)), .9999)
    assert seam < q
    tail = rms(raw[GUARD+N:GUARD+N+SR//10] - x[:SR//10])
    head = rms(raw[GUARD-SR//10:GUARD] - x[-SR//10:])
    assert max(head,tail) < .009
    run = subprocess.run(['ffmpeg','-nostats','-i',str(source),'-af','ebur128=peak=true',
                          '-f','null','-'],capture_output=True,text=True,check=True)
    loudness = float(re.findall(r'I:\s+(-?\d+\.\d+) LUFS',run.stderr)[-1])
    true_peak = float(re.findall(r'Peak:\s+(-?\d+\.\d+) dBFS',run.stderr)[-1])
    assert -21.5 <= loudness <= -18 and true_peak < -2
    print(f'{name}: {len(x)} frames, {loudness:.1f} LUFS, {true_peak:.1f} dBTP, '
          f'seam step {seam:.6f} (ordinary p99.99 {q:.5f}), guard residual '
          f'{db(max(head,tail)):.1f} dBFS; {source.stat().st_size} bytes')
    return x,loudness

def render(destination,filename,x):
    destination.mkdir(exist_ok=True, parents=True)
    # Independent audition copies have a short intro and outro. The site itself
    # plays neither of these files, and has no fade or gap at the loop seam.
    ramp = np.linspace(0,1,SR//4, dtype=np.float32).reshape(-1,1)
    x = x.copy()
    x[:len(ramp)] *= ramp
    x[-len(ramp):] *= ramp[::-1]
    args = ['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
            '-codec:a','libmp3lame','-b:a','128k','-metadata','title=风过长廊 · 昼暮试听',
            str(destination / filename)]
    subprocess.run(args,input=x.astype('<f4').tobytes(),check=True)

def main():
    day,ld = read('day')
    dusk,le = read('dusk')
    assert abs(ld-le) < .9, 'arrangements differ in level'
    mid = (day+dusk)/2
    difference = db(rms(mid) / np.mean([rms(day),rms(dusk)]))
    print(f'Middle of crossfade: {difference:.2f} dB vs. mean of both; '
          f'arrangement difference {db(rms(day-dusk)):.2f} dBFS')
    assert difference > -2 and rms(day-dusk) > .02
    assert sum(p.stat().st_size for p in TRACKS.glob('*.mp3')) < 2300000
    if len(sys.argv) > 1:
        dest = Path(sys.argv[1])
        t = np.arange(45*SR, dtype=np.float64)/SR
        # Same target easing as the browser. No layer is restarted.
        alpha = (1-np.exp(-np.maximum(0,t-17)/.47))[:,None]
        render(dest,'风过长廊-昼暮试听.mp3',day[:len(t)]*(1-alpha)+dusk[:len(t)]*alpha)
        # 48-bar loop from bar 45 into bar one, while changing back to day.
        t = np.arange(18*SR,dtype=np.float64)/SR
        a = (1-np.exp(-np.maximum(0,t-6.8)/.47))[:,None]
        order = np.arange(-9*SR,9*SR)
        render(dest,'loop-seam.mp3',day[order]*a+dusk[order]*(1-a))
        t = np.arange(N,dtype=np.float64)/SR
        a = (1-np.exp(-np.maximum(0,t-54)/.47))[:,None]
        render(dest,'风过长廊-全曲.mp3',day*(1-a)+dusk*a)

if __name__=='__main__':
    main()
