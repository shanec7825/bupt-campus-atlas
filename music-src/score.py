#!/usr/bin/env python3
"""风过长廊 / Through the Arcade — original two-arrangement campus score.

No input files or sampled instruments. Notes, string dispersion, body responses,
early reflections, stereo decay and the circular mix are all generated here.
Render with Python 3, NumPy, SciPy, ffmpeg (libmp3lame). No web services.
"""
import functools
import math
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy import signal, fft

SR, BAR, COUNT = 24000, 2.25, 48
PULSE = BAR / 6
PERIOD = round(BAR * COUNT * SR)
GUARD = int(.25 * SR)
DEST = Path(__file__).resolve().parents[1] / 'dist' / 'music'
DEST.mkdir(parents=True, exist_ok=True)
MONITOR = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if MONITOR: MONITOR.mkdir(parents=True, exist_ok=True)

# Bass and four carefully spaced notes, 6/8. Letter case is not used to alter
# octaves. A small change of voicing alters the direction of a repeated phrase.
CHORDS = {
 'D':  'D2 A2 E3 F#3 A3',
 'D6': 'D2 A2 F#3 B3 E4',
 'D/F':'F#2 A2 D3 E3 A3',
 'D/A':'A2 D3 F#3 A3 E4',
 'D7': 'D2 A2 C3 F#3 A3',
 'Bm': 'B1 F#2 D3 A3 C#4',
 'BmD':'D2 F#2 B2 F#3 A3',
 'Em': 'E2 B2 D3 G3 B3',
 'Em9':'E2 B2 D3 F#3 G3',
 'G':  'G2 D3 F#3 A3 B3',
 'G/B':'B2 D3 G3 B3 D4',
 'Gm': 'G2 D3 F3 A#3 D4',
 'A':  'A2 E3 G3 B3 C#4',
 'As': 'A2 E3 G3 A3 D4',
 'A/C':'C#2 A2 E3 G3 B3',
 'A/G':'G2 C#3 E3 A3 B3',
 'F#m':'F#2 C#3 E3 A3 C#4',
 'F#': 'F#2 C#3 E3 A#3 C#4',
 'C':  'C2 G2 D3 E3 B3',
}
# A mark gives eighth-note offset, pitch, sustain (in eighths), optional touch.
# Sections: a short bell question; answer at the stairs; two crossing lines;
# a clearing in the trees; return; suspended cadence that leads back to bar one.
MUSIC = [
 ('D',   '1:B4:1.7 3:D5:2.4 5:E5:1.1:.75'),
 ('A/C', '0:C#5:3.3 4:A4:1.8:.89'),
 ('Bm',  '0:F#4:2.7 3:A4:1.8:.8 5:B4:.9:.8'),
 ('G',   '0:D5:4.7'),
 ('D/F', '1:A4:1.7 3:F#4:1.9 5:E4:.98:.8'),
 ('Em',  '0:G4:2.6 3:B4:2.88:.86'),
 ('G',   '0:A4:4.8'),
 ('As',  '2:E4:2.1:.68 5:A4:.97:.71'),
 ('Bm',  '0:B4:2.6 3:D5:1.5:.91 4.5:F#5:1.35:.78'),
 ('D/A', '0:E5:3.5 4:B4:1.93:.79'),
 ('G',   '0:D5:1.9 2:B4:1.1:.8 3:A4:2.6:.9'),
 ('D/F', '0:F#4:4.8'),
 ('Em9', '2:G4:1.51 3.5:A4:1.31:.85 5:B4:1.4:.79'),
 ('A',   '0:C#5:2.9 3:A4:2.15:.85'),
 ('D',   '0:F#4:1.8 2:E4:1.1:.74 3:D4:4.9:.95'),
 ('D7',  '3:A4:1.5:.65 4.5:C5:1.43:.76'),
 ('G',   '0:B4:4.3 4:D5:1.95:.73'),
 ('A/G', '0:E5:3.8 4:C#5:1.6:.78'),
 ('F#m', '0:A4:2.6 3:C#5:2.8:.86'),
 ('Bm',  '0:D5:2.4 2.5:F#5:2.8:.92'),
 ('Em',  '0:E5:3.8 4:B4:1.66:.82'),
 ('D/F', '0:A4:4.8'),
 ('G',   '1:F#4:1.45:.83 2.5:G4:1.3:.81 4:B4:1.87:.94'),
 ('As',  '0:A4:4.5'),
 ('BmD', '3:F#4:2.75:.71'),
 ('D/A', '1:E4:1.9:.77 3:D4:2.6:.71'),
 ('C',   '0:G4:3.1:.84 4:E4:1.84:.81'),
 ('G/B', '0:D4:4.5:.75'),
 ('Em',  '2:B3:2.95:.73'),
 ('F#m', '0:C#4:2.2:.77 3:E4:2.32:.79'),
 ('G',   '0:D4:3.8:.85'),
 ('As',  ''),
 ('D6',  '1:B4:1.7 3:D5:2.4 5:E5:1.1:.76'),
 ('A/C', '0:C#5:3.38 4:A4:1.78:.9'),
 ('Bm',  '0:F#4:2.9 3:A4:1.6:.85 5:B4:1:.77'),
 ('G',   '0:D5:5.28'),
 ('D/F', '1:A4:1.7 3:D5:1.5 4.5:E5:1.26:.86'),
 ('F#',  '0:C#5:3.4 4:A#4:1.88:.83'),
 ('Bm',  '0:B4:4.4 4:F#4:1.76:.73'),
 ('D/A', '0:E4:4.87'),
 ('G',   '1:D5:1.8:.95 3:B4:1.89:.85 5:A4:.96:.79'),
 ('Gm',  '0:A#4:3.3:.8 4:G4:1.7:.76'),
 ('D/F', '0:A4:3.67 4:F#4:1.4:.86'),
 ('Em9', '0:E4:2.6:.91 3:G4:2.4:.8'),
 ('G/B', '0:D4:4.94:.9'),
 ('As',  '2:E4:1.21:.77 3.5:A4:2.1:.82'),
 ('D',   '0:F#4:2.44:.8 3:E4:2.4:.77'),
 ('As',  '0:D4:3.64:.77'),
]
assert len(MUSIC)==COUNT
PITCHES={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(note):return (1+int(note[-1]))*12+PITCHES[note[0]]+('#' in note)
def freq(n):return 440.*2**((n-69)/12)
def lowpass(x,hz):return signal.sosfilt(signal.butter(2,hz,fs=SR,output='sos'),x)
def band(x,a,b):return signal.sosfilt(signal.butter(2,[a,b],fs=SR,btype='bandpass',output='sos'),x)
def fade(t):return 1-np.exp(-np.maximum(0,t))
def norm(x):return x/(np.sqrt(np.mean(x[:int(.4*SR)]**2))+.000001)

# A pair of sympathetic strings on a soundboard. Higher modes decay more
# quickly; a short compressed felt / nail impact precedes the body.
@functools.lru_cache(maxsize=None)
def tone(n,voice):
 f=freq(n)
 rng=np.random.default_rng(n*173+{'p':131,'h':151,'b':134,'v':138,'c':199}[voice])
 t=np.arange(round(SR*(7 if voice=='v' else 5.5)),dtype=np.float64)/SR
 rw=rng.normal(0,1,t.size)
 y=np.zeros_like(t)
 if voice in ('p','h','b'):
  harp=voice=='h';bass=voice=='b'
  modes=12 if harp else 17
  # The note has a fast near-field decay and a quieter coupled after-ring.
  for j in range(1,modes+1):
   stiff=(.000041+.000000053*f) if not harp else .000009
   w=f*j*math.sqrt(1+stiff*(j*j-1))
   if w>SR*.39: break
   body=(1+.39*np.exp(-((w-277)/120)**2)+.18*np.exp(-((w-744)/271)**2))
   pick=.194 if harp else .121
   amp=math.sin(math.pi*pick*j)*j**(-1.28 if harp else -1.24)*body
   if bass:amp*=.83 if j==1 else 1.03 if j==2 else .99 if j==3 else .83/(j-3)**.42
   if harp:amp*=1.0 if j==1 else .68 if j==2 else .59 if j==3 else .42/(j-3)**.45
   if not harp and not bass:amp*=1.0 if j==1 else .69 if j==2 else .61 if j==3 else .55/(j-3)**.42
   scale=(.77 if harp else 1)*(1.34 if bass else 1)*440**.271 / f**.271
   env=.40*np.exp(-t*(1.87+.86*j)/scale)+.60*np.exp(-t*(.49+.145*j**1.6)/scale)
   # A strong, short transient followed by a mellower ring. The high
   # modes lose energy faster than the fundamental once the hammer leaves.
   if harp:
    env*=np.exp(-t*(.57+.153*j))*(.84+.43*np.exp(-t*13.5))
   elif not bass and j>1:
    env*=(.28+.88*np.exp(-t*(6+j*1.67)))
   elif bass and j>1:
    env*=(.71+.41*np.exp(-t*(4+j)))
   # Tension settles over about the first 40 ms.
   ph=2*np.pi*w*(t+(.000051 if harp else .000016)*fade(t/.034))+rng.uniform(-1.4,1.4)
   beat=.15 if harp else rng.uniform(.29,.46)
   y+=amp*env*((1-beat)*np.sin(ph)+beat*np.sin(ph+2*np.pi*w*t*(.00039 if harp else .00074)))
  tau=.00195 if harp else .009 if bass else .0031
  y*=fade(t/tau)**1.68
  strike=(.043 if harp else .026)*band(rw,450,2290 if harp else 1460)*np.exp(-t/.020)
  felt=(.152 if harp else .139)*band(rw,88,486)*np.exp(-t/.041)
  y+=fade(t/.0012)*(strike+felt)
  y=lowpass(y,2850 if harp else 2030)
 elif voice=='c':
  for j,(ratio,weight,rate) in enumerate([(1,.92,.92),(2.006,.22,1.35),(3.988,.09,3.32),(5.35,.018,5.8)]):
   y+=weight*np.sin(2*np.pi*f*ratio*t+.22*j)*np.exp(-rate*t)
  y=fade(t/.005)*y+fade(t/.001)*band(rw,360,1330)*.034*np.exp(-t/.03)
 else:
  for j in range(1,6):
   for shift in (-.0021,.0017):
    phase=2*np.pi*f*j*t*(1+shift)+.18*j*np.sin(2*np.pi*.33*t+rng.uniform(0,6))+rng.uniform(0,6.24)
    y+=j**(-1.93)*np.sin(phase)
  env=fade(t/.49)**1.4*np.exp(-t/.992)
  env*=.95+.04*np.sin(2*np.pi*t*.59+rng.random()*2*np.pi)
  y=lowpass(y,1400)*env
 return (norm(y)*np.minimum(1,(t[-1]-t)/.1)).astype(np.float32)

def mix(arrangement):
 day=arrangement=='day'
 mix=np.zeros((2,PERIOD),np.float32)
 def note(t0,n,voice,duration,vol,pan,slack=.008):
  # Individual notes are deliberately not mechanically quantized.
  n=midi(n) if isinstance(n,str) else n
  # Shared notes have identical attack timing across arrangements, even when
  # one arrangement omits the previous ornamental notes.
  rng=np.random.default_rng(2626+17*round(t0*1000)+n*397)
  t0+=rng.uniform(-slack,slack)
  t=round(SR*t0)%PERIOD
  src=tone(n,voice);release={'p':.238,'b':.25,'c':.231,'v':.64,'h':.128}[voice]
  src=src[:round((duration+5*release)*SR)]
  a=np.arange(len(src))/SR
  gain=vol*rng.uniform(.942,1.055)*(.7 if n>73 else .86 if n>65 else 1.)
  env=np.exp(-np.maximum(0,a-duration)/release)
  env[-80:]*=np.linspace(1.,0.,80)
  mono=(gain*src*env).astype(np.float32)
  for k,scale in enumerate([math.sqrt(1-pan),math.sqrt(1+pan)]):
   i=(t+int(SR*.00043*max(0,pan if not k else -pan)))%PERIOD;j=min(PERIOD-i,len(src))
   mix[k,i:i+j]+=mono[:j]*scale
   if j<len(src):mix[k,:len(src)-j]+=mono[j:]*scale
 durations=np.array([1+.011*math.cos(i*.76)+.013*(i%8==7) for i in range(COUNT)],np.float64)
 durations*=COUNT/durations.sum()
 start=0
 for i,(key,melody) in enumerate(MUSIC):
  b=BAR*durations[i]/6
  root,a,c,d,e=[midi(k) for k in CHORDS[key].split()]
  section=i//8;index=i%8
  energy=[.9,.96,1.02,.764,.964,.852][section]*(1+.045*math.sin(i*1.114))
  # Left hand: shifting bass, held middle tones; 6/8 never marked by drums.
  note(start,root,'b',b*(4.92 if index!=7 else 4.1),energy*(.294 if day else .291),-.154)
  note(start+.078,a,'p',b*4.36,energy*.181,-.26)
  note(start+.109,c,'p',b*4.38,energy*.173,-.169)
  # Long warm string harmonics, most audible through the evening.
  for j,n in enumerate((a,d,e)):
   note(start+.04+j*.061,n,'v',b*(5.5+.17*j),energy*(.051 if day else .161)*[1,.83,.67][j],[-.4,.39,.157][j])
  # Broken figure passes from the right (nylon) to the left (felt keys).
  pattern=[
   [(1,d),(2,e),(3,a),(4,c),(5,d)],
   [(1,c),(2,d),(3,e),(4.5,d)],
   [(1,d),(2,e),(3.5,d),(5,c)],
   [(1,e),(3,c),(4,d)],
   [(1.5,d),(2.5,e),(3.5,c),(5,a)],
   [(1,c),(2,d),(3,e),(4,d),(5,c)],
   [(1,d),(2,c),(3,a),(4,e)],
   [(1,c),(2,e),(4,d)]][index]
  if section==3 or i in (14,23,43,46,47):pattern=pattern[::2]
  for j,(q,n) in enumerate(pattern):
   if day:
    note(start+b*q,n,'h',b*2.34,energy*(.285 if q>=3 else .266)*(.85 if j%2 else 1),.33)
   elif j%3==0 or q==3:
    note(start+b*q,n,'p',b*3.5,energy*(.206 if q>=3 else .181),.345)
  if section in (1,2,4) and index not in (2,7):
   note(start+3.022*b,root+12,'p',2.072*b,energy*.236,-.35)
  # A question high in the piano; a low answer left when the melody rests.
  for mark in melody.split():
   v=mark.split(':');q,n,l=float(v[0]),v[1],float(v[2]);vel=float(v[3]) if len(v)==4 else 1.
   t=start+q*b+.019+.023*math.sin(i*1.29+q*.294)
   note(t,n,'p',(l+.157)*b,vel*energy*(.401 if day else .547),.037)
   if not day and (q<1.8 and index in (0,2,3,5,6)) and i<46:
    note(t+.022,midi(n)+12,'c',min(2.15,l)*b,vel*energy*(.093 if section!=3 else .056),-.272)
   if day:
    note(t-.003,n,'h',min(1.9,l)*b,vel*energy*.346,.178,.003)
   if section in (1,2,4) and (q==0 or index==0 and q==1):
    note(t+.029,midi(n)-12,'h' if day else 'p',l*b,energy*.155,-.39)
  if index in (3,6,7) or i in (16,24,29,44):
   if day and i<45:
    note(start+4.57*b,e+12,'h',b*2.1,energy*.17,-.48)
   if not day and i<45:
    note(start+4.57*b,e+12,'c',b*2.35,energy*.147,-.48)
  # The evening figure appears to answer from the other end of the passage.
  if not day and index in (1,3,5,7):
   note(start+3.67*b, e+12,'c',b*2.02,energy*.129,.38)
  if not day and index in (0,2,4) and section!=3:
   note(start+2.48*b,d+12,'c',b*2.19,.132*energy,.43)
  start+=b*6
 assert abs(start-COUNT*BAR)<.001
 return mix

def profile(signal_in,day):
 # Circular convolution makes reverb spill into the first bar with no fade gap.
 n=PERIOD;t=np.arange(round(SR*3.6))/SR
 room=np.zeros_like(signal_in)
 for c in range(2):
  rng=np.random.default_rng(125+c)
  taps=((.019,.138),(.027,.089),(.034,.071),(.041,.057),(.063,.047),(.084,.035))
  late=band(rng.normal(size=len(t)),123,3920)*fade((t-.027)/.046)*np.exp(-t/(.35 if day else .462))
  h=late*(.41 if day else .495)/np.linalg.norm(late)
  for delay,amt in taps:h[round((delay+rng.uniform(0,.004))*SR)]+=amt
  room[c]=fft.irfft(fft.rfft(h.astype(np.float32),n=n)*fft.rfft(.72*signal_in[c]+.28*signal_in[1-c]),n=n)
 y=signal_in+room
 # A soft desk rolloff, not hard clipping. Filter the wraparound as well.
 f=fft.rfftfreq(n,1/SR)
 eq=(1.-np.exp(-(f/48)**4))*(1-.152*np.exp(-((f-251)/133)**2))*(1+.097*np.exp(-((f-1280)/859)**2))
 if not day:eq*=1-.17*np.tanh(f/1457)
 y=fft.irfft(fft.rfft(y)*eq,n=n)
 amp=np.sqrt(np.mean(y**2))
 y=np.tanh(y*(.086/amp))
 return y.astype(np.float32)

def save(p,y,codec):
 args=['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',*codec,str(p)]
 subprocess.run(args,input=y.T.astype('<f4').tobytes(),check=True)

def main():
 for version in ['day','dusk']:
  y=profile(mix(version),version=='day')
  full=np.concatenate((y[:,-GUARD:],y,y[:,:GUARD]),axis=1)
  out=DEST/('arcade-'+version+'.mp3')
  save(out,full,['-codec:a','libmp3lame','-b:a','80k','-write_xing','1','-id3v2_version','3','-metadata','title=风过长廊 · '+('白昼' if version=='day' else '黄昏'),'-metadata','artist=北邮漫游'])
  print(version,out.stat().st_size,'peak',np.max(np.abs(y)),'rms',np.sqrt(np.mean(y**2)),flush=True)
  if MONITOR:save(MONITOR/(version+'-master.wav'),y,['-codec:a','pcm_s16le'])
if __name__=='__main__':main()
