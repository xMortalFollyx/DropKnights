BPM=66;BARS=30
src=open('chip.py').read().replace("E=60/BPM/2","E=60/BPM/2;L=int(SR*E*8*BARS)");exec(src)
from scipy.signal import fftconvolve,butter,sosfilt
def monk(t0,f,d,v,who):   # a voice: two four-level waves a hair apart, slow to start, slow to fade
    n=int(SR*(d+.35));t=np.arange(n)/SR;vib=.16*np.sin(2*np.pi*(4.6+who*.23)*t+who)*np.clip(t*1.6-.5,0,1)
    out=0
    for det in(-.05,.06):
        ph=(np.cumsum(f*2**((vib+det+(who%3-1)*.025)/12))/SR+who*.17)%1
        tri=np.floor(np.abs(ph*2-1)*4).clip(0,3)/1.5-1;pul=np.where(ph<.5,1,-1);out=out+tri*.8+pul*.14
    e=np.clip(t/.22,0,1)*np.clip((d+.35-t)/.45,0,1);ch('monk%d'%(who%4))[int(t0*SR):int(t0*SR)+n]+=out*np.ceil(e*8)/8*v
def sing(bar,s,parts):
    t=bar*8*E
    for tok in s.split():
        n,d=tok.split(':');d=float(d)*E
        if n!='r':
            for w,(iv,v) in enumerate(parts): monk(t,hz(n)*2**(iv/12),d,v,w)
        t+=d
def bell(t0,n,v=.5):
    m=int(SR*4);t=np.arange(m)/SR;f=hz(n)
    w=sum(np.sign(np.sin(2*np.pi*f*r*t))*np.ceil(np.exp(-t*k)*4)/4*a for r,k,a in((1,1.1,.5),(2.4,2.2,.25),(3.0,3.4,.15)));i=int(t0*SR);ch('bell')[i:i+m]+=w[:len(ch('bell'))-i]*v
def drone(bar,bars,n='D2',v=.5):
    for k in range(bars): monk((bar+k)*8*E,hz(n),8*E,v,1);monk((bar+k)*8*E,hz(n)*1.4983,8*E,v*.55,2)
solo=[(-12,.75)];duo=[(-12,.62),(-5,.42)];full=[(-12,.55),(-5,.4),(0,.36),(-24,.4)]
P1='D4:2 F4:1 E4:1 D4:3 C4:1 D4:2 E4:1 F4:1 G4:2 F4:1 E4:1 D4:6 r:2 '
P2='A4:2 A4:1 G4:1 F4:2 G4:2 A4:3 C5:1 B4:1 A4:1 G4:2 F4:2 G4:1 E4:1 D4:3 r:1 '
P3='F4:3 G4:1 A4:4 G4:1 F4:1 E4:1 D4:1 C4:2 E4:2 F4:2 E4:1 D4:1 C4:2 E4:2 D4:6 r:2 '
drone(0,30)
bell(0,'D5');sing(1,P1,solo);bell(4*8*E,'A4',.35);sing(4.0,P2,duo);sing(8,P1,full);bell(11*8*E,'D5');sing(11.5,P3,duo)
sing(16,P2,solo);bell(19.5*8*E,'A4',.35);sing(20,P3,full);sing(24.5,P1,full)
for b,n in((27.6,'D4'),(28.2,'C4')): sing(b,n+':4 ',full)
sing(28.8,'D4:7 ',full);bell(29*8*E,'D5',.4)
G=dict(monk0=.5,monk1=.42,monk2=.36,monk3=.34,bell=.22);pan=dict(monk0=0,monk1=-.45,monk2=.45,monk3=.15,bell=.3)
m=np.zeros((2,L+SR*3))
for k,x in bus.items(): p=pan[k];m[0]+=x*G[k]*(1-max(0,p));m[1]+=x*G[k]*(1+min(0,p))
m=sosfilt(butter(2,2300,'low',fs=SR,output='sos'),m);T=int(SR*4.2);t=np.arange(T)/SR # stone nave
wet=np.stack([fftconvolve(m[c],np.random.default_rng(c).normal(size=T)*np.exp(-t*1.55)*np.clip(t*30,0,1))[:m.shape[1]] for c in(0,1)]);wet=sosfilt(butter(2,1700,'low',fs=SR,output='sos'),wet)
m=m/np.abs(m).max()+wet/np.abs(wet).max()*.75;f=int(SR*3);m[:,-f:]*=np.linspace(1,0,f);m/=np.abs(m).max()*1.1
def save(m,name,I):
    m.T.astype(np.float32).tofile('/tmp/m.raw');sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/m.raw','-af',f'highpass=f=35,loudnorm=I={I}:TP=-1.5','-ar','44100','-b:a','128k','dropknights.mod/music/'+name],check=True)
save(m,'evening-prayer.mp3',-20);print('chant',m.shape[1]/SR)
