import numpy as np,subprocess as sp,os
SR=44100;E=60/BPM/2   # one eighth note
rng=np.random.default_rng(1099)
def hz(n): 
    k={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};return 440*2**((k[n[0]]+(1 if '#' in n else 0)+12*(int(n[-1])+1)-69)/12)
bus={}
def ch(name): return bus.setdefault(name,np.zeros(L+SR*3))
def env4(n,dur,a=0): # volume in four steps, like the old chips
    t=np.arange(n)/SR;e=np.clip(1-t/dur*.75,0,1);return np.ceil(e*4)/4
def tone(c,t0,f,d,duty=.5,vol=1,vib=0,slide=0,kind='p',gate=.88):
    n=int(SR*d*gate);t=np.arange(n)/SR;fr=f*2**((vib*np.sin(2*np.pi*6*t)*np.clip(t*5-1,0,1)+slide*t)/12);ph=(np.cumsum(fr)/SR+rng.random()*.0)%1
    if kind=='p': w=np.where(ph<duty,1,-1)
    else: w=np.floor(np.abs(ph*2-1)*4).clip(0,3)/1.5-1   # triangle in four levels
    e=env4(n,d) if kind=='p' else 1;b=ch(c);i=int(t0*SR);w=w*e*vol;w[-60:]=w[-60:]*np.linspace(1,0,60) if n>60 else 0;b[i:i+n]+=w
def noise(c,t0,d,rate,vol,dec=1):
    n=int(SR*d);h=max(1,int(SR/rate));w=np.repeat(rng.choice([-1,1],n//h+1),h)[:n];e=np.ceil(np.clip(1-np.arange(n)/n,0,1)**dec*4)/4;ch(c)[int(t0*SR):int(t0*SR)+n]+=w*e*vol
def clop(t0,hi,v=1): # two halves of a coconut
    n=int(SR*.045);t=np.arange(n)/SR;f=(1250 if hi else 880)*np.exp(-t*9);w=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*np.ceil(np.exp(-t*85)*3)/3;ch('clop')[int(t0*SR):int(t0*SR)+n]+=w*v
def gallop(bar,bars,v=.8):
    for b in range(bars):
        for k in range(4):
            t=(bar+b)*8*E+k*2*E;clop(t,0,v);clop(t+E*1.0,1,v*.8);clop(t+E*1.5,1,v*.65)
def line(c,bar,s,tr=0,**kw):
    t=bar*8*E
    for tok in s.split():
        if tok=='|': continue
        n,d=tok.split(':');d=float(d)*E
        if n!='r': tone(c,t,hz(n)*2**(tr/12),d,**kw)
        t+=d
def drums(bar,bars,fill=True):
    for b in range(bars):
        t=(bar+b)*8*E
        for k in(0,3,4): tone('kick',t+k*E,120,.12,kind='t',slide=-160,vol=1.1,gate=1)
        for k in(2,6): noise('snare',t+k*E,.13,9000,.55,1.5)
        for k in range(8): noise('hat',t+k*E,.03,20000,.16 if k%2 else .24)
        if fill and b==bars-1:
            for k in range(6): noise('snare',t+(5+k*.5)*E,.07,6000+k*900,.4)
def bass(bar,roots,tr=0):
    for b,r in enumerate(roots):
        f=hz(r+'2')*2**(tr/12);t=(bar+b)*8*E
        for k,(o,q) in enumerate([(0,1),(0,.5),(0,.5),(12,1),(0,1),(7,1),(7,.5),(7,.5),(12,1),(7,1)]):
            tone('bass',t,f*2**(o/12),q*E,kind='t',vol=1.25,gate=.8);t+=q*E
def choir(bar,roots,tr=0,v=.34):  # monks, in stern open fifths
    for b,r in enumerate(roots):
        for iv in(0,7,12): tone('monk',(bar+b)*8*E,hz(r+'3')*2**((iv+tr)/12),8*E,duty=.5,vol=v,vib=.18,gate=.97)
def shout(t0,text,semi=-5,vol=1.0,speed=1.0):
    sp.run(['ffmpeg','-y','-v','error','-f','lavfi','-i',f"flite=voice=rms:text='{text}'",'-af',f'aresample={SR},silenceremove=1:0:-45dB,rubberband=pitch={2**(semi/12)}:tempo={speed}','-ac','1','-f','f32le','/tmp/s.raw'],check=True)
    w=np.fromfile('/tmp/s.raw',np.float32).astype(float);w/=np.abs(w).max();n=len(w)
    y=w.copy()
    for d,g in((.011,.6),(.021,.5)): k=int(d*SR);y[k:]+=g*np.interp(np.arange(n-k),np.arange(n),w)
    y/=np.abs(y).max();h=4;y=np.repeat(y[::h],h)[:n];y=np.sign(y)*np.ceil(np.abs(y)**.6*2.2)/3*(np.abs(y)>.045);ch('voice')[int(t0*SR):int(t0*SR)+n]+=y*vol
A1='D4:2 A4:3 G4:1 F4:2 | E4:2 F4:1 G4:1 A4:4 | D5:2 C5:1 B4:1 A4:2 G4:2 | A4:6 r:2 '
A2='D4:2 A4:3 G4:1 F4:2 | G4:2 F4:1 E4:1 D4:2 C4:2 | F4:2 E4:1 D4:1 C4:2 E4:2 | D4:6 r:2 '
H1='D4:2 F4:3 E4:1 D4:2 | C4:2 D4:1 E4:1 F4:4 | G4:2 A4:1 G4:1 F4:2 E4:2 | E4:6 r:2 '
H2='A3:2 F4:3 E4:1 D4:2 | E4:2 D4:1 C4:1 A3:2 G3:2 | C4:2 C4:1 A3:1 A3:2 C4:2 | A3:6 r:2 '
B1='F4:2 F4:1 G4:1 A4:2 C5:2 | B4:1 A4:1 G4:2 D4:4 | E4:2 E4:1 F4:1 G4:2 B4:2 | A4:3 r:5 '
B2='C5:2 C5:1 D5:1 E5:2 D5:2 | C5:1 B4:1 A4:2 G4:4 | F4:2 G4:2 E4:2 C4:2 | D4:3 r:5 '
RA=['D','C','G','A','D','C','F','D'];RB=['F','G','C','A','A','G','F','D']
