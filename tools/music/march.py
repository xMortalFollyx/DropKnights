import numpy as np,subprocess as sp,os
SR=44100;BPM=138;E=60/BPM/2   # one eighth note
rng=np.random.default_rng(1099)
def hz(n): 
    k={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11};return 440*2**((k[n[0]]+(1 if '#' in n else 0)+12*(int(n[-1])+1)-69)/12)
L=int(SR*E*8*46);bus={}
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
b=0;gallop(b,4,.9);choir(b+1,['D','C','D'],v=.3)
line('lead',b+2,'r:4 A4:1 A4:1 A4:1 D5:1 | A4:2 A4:.5 A4:.5 A4:1 D5:4',duty=.25,vol=.6)
b=4;gallop(b,8,.4);drums(b,8);bass(b,RA);choir(b,RA);line('lead',b,A1+A2,duty=.25,vol=.85,vib=.25)
b=12;drums(b,8);bass(b,RA);choir(b,RA,v=.26);line('lead',b,A1+A2,duty=.25,vol=.8,vib=.25);line('harm',b,H1+H2,duty=.125,vol=.6)
b=20;gallop(b,8,.45);drums(b,8);bass(b,RB);line('lead',b,B1+B2,duty=.5,vol=.72,vib=.25);line('harm',b,B1.replace('A4:3','C5:3')+B2,tr=-12,duty=.125,vol=.5)
for k in(3,7): t=(b+k)*8*E+3.3*E;shout(t,'Drop, knights!',-4,.95)
# the bard insists on a solo
b=28;tone('lute',b*8*E,hz('D4'),E,duty=.125,vol=0)
t=b*8*E
for n,d,off in[('D4',2,0),('A4',3,.12),('G4',1,-.2),('F4',2,.1),('E4',2,0),('F4',1,.35),('G4',1,-.3),('A4',2.5,.9),('A4',1.5,-.05)]:
    tone('lute',t,hz(n)*2**(off/12),d*E*1.12,duty=.125,vol=.62);t+=d*E*1.12
clop(t+.3*E,1,.9);clop(t+1.3*E,0,.9)
for n,d in(('F4',2),('E4',2),('D#4',2),('D4',5)): tone('wah',t+2.6*E,hz(n)*.5,d*E,duty=.3,vol=.62,vib=.7 if n=='D4' else .2,slide=-1.2 if n=='D4' else 0);t+=d*E
shout(31*8*E+4.2*E,'Onward!',-3,1.0)
b=32;T=2;gallop(b,8,.45);drums(b,8);bass(b,RA,T);choir(b,RA,T);line('lead',b,A1+A2,tr=T+0,duty=.25,vol=.8,vib=.3);line('harm',b,H1+H2,tr=T+12,duty=.125,vol=.42)
b=40;drums(b,4,False);bass(b,RB[4:],T);choir(b,RB[4:],T);line('lead',b,B2.replace('D4:3 r:5','D5:3 r:5'),tr=T,duty=.25,vol=.8,vib=.3);line('harm',b,B2,tr=T-12,duty=.5,vol=.4)
shout((b+3)*8*E+3.3*E,'Drop, knights!',-6,1.05)
for k,n in enumerate(['E4','B4','E5']): tone('lead',(44*8+k*1)*E,hz(n),E,duty=.25,vol=.8)
tone('lead',(44*8+3)*E,hz('E5'),5*E,duty=.25,vol=.8,vib=.4);choir(44,['E'],0,.36);tone('kick',44*8*E,120,.3,kind='t',slide=-90,vol=1.2,gate=1);gallop(45,1,.8)
G=dict(lead=.30,harm=.22,bass=.25,monk=.20,kick=.42,snare=.24,hat=.20,clop=.34,voice=.8,lute=.36,wah=.32);P=dict(lead=.1,harm=-.35,lute=-.1,clop=.25,wah=.2,hat=.3)
Lm=np.zeros(L);R=np.zeros(L)
for k,v in bus.items():
    x=v[:L].copy();x[:SR*3]+=v[L:L+SR*3] if k!='voice' else 0;p=P.get(k,0);Lm+=x*G[k]*(1-max(0,p));R+=x*G[k]*(1+min(0,p))
# echo that a cathedral would have, on a budget
m=np.stack([Lm,R]);d=int(E*1.5*SR);e=np.roll(m[::-1],d,1)*.16;m=m+e
m=np.tanh(m/np.abs(m).max()*2.0)*.86
m.T.astype(np.float32).tofile('/tmp/m.raw')
O='dropknights.mod/music/';os.makedirs(O,exist_ok=True)
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/m.raw','-af','lowpass=f=11000,highpass=f=35,loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','160k',O+'drop-knights-march.mp3'],check=True)
print(L/SR,'seconds',{k:round(float(np.sqrt((v**2).mean())),3) for k,v in bus.items()})
