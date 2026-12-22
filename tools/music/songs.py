# DropKnights soundtrack: every song here is original and synthesised from 2-bit square, triangle and noise waves.
import re,sys,os,json,subprocess as sp,numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
CHIP=open('chip.py').read();CH=open('chant.py').read();ME=open('metal.py').read()
LIB=CH[CH.index('def monk'):CH.index('solo=')]+ME[ME.index('def axe'):ME.index('# the march')]
LIB=LIB.replace("    for tok in s.split():\n        n,d","    for tok in s.replace('|','').split():\n        n,d")
OUT='dropknights.mod/music/';ONLY=sys.argv[1:]
G=dict(lead=.27,harm=.2,lute=.3,bass=.24,monk=.17,kick=.4,snare=.26,hat=.13,crash=.17,clop=.26,bell=.2,gtrL=.3,gtrR=.3,voice=.75,monk0=.42,monk1=.34,monk2=.3,monk3=.3,wah=.3)
P=dict(lead=.1,harm=-.35,lute=-.15,clop=.3,hat=.25,crash=-.2,gtrL=-.75,gtrR=.75,bell=.3,monk1=-.45,monk2=.45,monk3=.15)
def mix(b,L,SR,E,room,lp,I,name,rate,g={},loop=True):
    m=np.zeros((2,L))
    for k,v in b.items():
        x=v[:L].copy()
        if loop and k!='voice': x[:SR*3]+=v[L:L+SR*3]
        p=P.get(k,0);q={**G,**g}.get(k,.2);m[0]+=x*q*(1-max(0,p));m[1]+=x*q*(1+min(0,p))
    if room:
        n=int(SR*3.2);t=np.arange(n)/SR;s=sosfilt(butter(2,2400,'low',fs=SR,output='sos'),m)
        wet=[]
        for c in(0,1):
            w=fftconvolve(s[c],np.random.default_rng(c).normal(size=n)*np.exp(-t*2.0)*np.clip(t*40,0,1));y=w[:L].copy()
            if loop:y[:min(n-1,L)]+=w[L:L+n-1][:L]
            wet.append(y)
        wet=np.stack(wet);m=m/np.abs(m).max()+wet/np.abs(wet).max()*room;m/=np.abs(m).max()
        if not loop:m[:,-int(SR*.25):]*=np.linspace(1,0,int(SR*.25))
    else: m+=np.roll(m[::-1],int(E*1.5*SR),1)*.1;m=np.tanh(m/np.abs(m).max()*2.2)*.88
    m.T.astype(np.float32).tofile('/tmp/sg.raw')
    sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/sg.raw','-af',f'lowpass=f={lp},highpass=f=38,loudnorm=I={I}:TP=-1.5','-ar','44100','-b:a',rate,OUT+name+'.mp3'],check=True)
    print(name,round(L/SR,1),flush=True)
def song(name,BPM,BARS,body,room=0,lp=10500,I=-17,rate='112k',g={},loop=True):
    if ONLY and name not in ONLY: return
    ns=dict(BPM=BPM,BARS=BARS);exec(CHIP.replace("E=60/BPM/2","E=60/BPM/2;L=int(SR*E*8*BARS)"),ns);exec(LIB,ns);exec(HELP,ns);exec(body,ns)
    mix(ns['bus'],ns['L'],ns['SR'],ns['E'],room,lp,I,name,rate,g,loop)
HELP='''
import re
Q={'':(0,4,7),'m':(0,3,7),'5':(0,7,12)}
def cv(c): r=re.match(r'([A-G]#?)(m|5)?$',c);return r[1],Q[r[2] or '']

def arp(c,bar,chs,pat,o=4,step=1,v=.5,duty=.125,gate=1.6,tr=0):   # plucked broken chords
    for b,x in enumerate(chs):
        r,q=cv(x);f=hz(r+str(o))*2**(tr/12);nt=list(q)+[q[0]+12,q[1]+12]
        for k in range(int(8/step)):
            p=pat[k%len(pat)]
            if p!='.': tone(c,((bar+b)*8+k*step)*E,f*2**(nt[int(p)]/12),step*E*gate,duty=duty,vol=v,gate=1)
def pad(bar,chs,v=.34,o=3,L8=8):   # monks holding the chord
    for b,x in enumerate(chs):
        r,q=cv(x)
        for w,iv in enumerate((0,7,q[1]+12)): monk((bar+b)*L8*E,hz(r+str(o))*2**(iv/12),L8*E,v*(1 if w<2 else .6),w)
def low(bar,chs,pat=((0,3),(7,1),(0,2),(7,2)),v=1.1,tr=0,gate=.85):
    for b,x in enumerate(chs):
        r,q=cv(x);t=(bar+b)*8*E;f=hz(r+'2')*2**(tr/12)
        for iv,d in pat: tone('bass',t,f*2**(iv/12),d*E,kind='t',vol=v,gate=gate);t+=d*E
def tabor(bar,bars,pat='x..xx.x.',v=.8):   # one small hand drum
    for b in range(bars):
        for k,ch_ in enumerate(pat):
            t=((bar+b)*8+k*8/len(pat))*E
            if ch_=='x': tone('kick',t,105,.11,kind='t',slide=-120,vol=v,gate=1)
            if ch_ in 'ox': noise('hat',t,.035,9000,.35*v)
            if ch_=='s': noise('snare',t,.1,7000,.45*v,1.4)
def chant_(bar,s,parts): sing(bar,s,parts)
solo=[(-12,.75)];duo=[(-12,.62),(-5,.42)];full=[(-12,.55),(-5,.4),(0,.36),(-24,.4)]
def ld(bar,s,v=.7,duty=.25,tr=0,c='lead',vib=.25): line(c,bar,s,tr=tr,duty=duty,vol=v,vib=vib)
def rep(x,n): return (list(x)*n)[:n]
'''
# --- title: a drunken jig -------------------------------------------------------------------------------------------
song('ale-for-the-vanguard',176,48,'''
A='G4:1 A4:1 B4:1 D5:2 B4:1 A4:1 G4:1 | A4:1 B4:1 A4:1 E4:3 r:2 | G4:1 A4:1 B4:1 D5:2 E5:1 D5:1 B4:1 | A4:3 G4:3 r:2 '
B='D5:2 E5:1 D5:1 B4:2 G4:2 | C5:2 D5:1 C5:1 A4:4 | B4:2 C5:1 B4:1 G4:2 E4:2 | F#4:3 D4:3 r:2 | D5:2 E5:1 D5:1 G5:2 D5:2 | C5:2 B4:1 A4:1 E5:4 | D5:1 C5:1 B4:1 A4:1 B4:1 A4:1 G4:1 F#4:1 | G4:6 r:2 '
RA=['G','Am','G','D','G','Am','D','G'];RB=['G','C','Em','D','G','C','D','G']
gallop(0,4,.8);arp('lute',0,['G','G','D','G'],'0212',4,1,.5)
for b,t in((4,0),(20,0),(38,2)):
    if b==38: b=36
    tabor(b,8,'x.sxx.s.');low(b,RA,((0,2),(12,1),(0,1),(7,2),(12,2)),tr=t);ld(b,A+A,.8,tr=t);ld(b,A+A,.42,.125,tr=t-5 if b>30 else t-12,c='harm');arp('lute',b,RA,'.1.2.1.2',4,1,.34,tr=t)
for b in(12,):
    gallop(b,8,.45);tabor(b,8,'x.sxx.s.');low(b,RB,((0,2),(12,1),(0,1),(7,2),(12,2)));ld(b,B,.75,.5)
shout((15*8+5.6)*E,'Cheers!',-4,.95);shout((19*8+5.2)*E,'Another!',-6,1)
# he forgets the next verse
t=28*8*E
for n,d,off in(('G4',2,0),('A4',2,.2),('B4',2,-.3),('B4',2,.5),('A#4',3,.1),('A4',2,.4),('G#4',5,-.3)): tone('lute',t,hz(n)*2**(off/12),d*E,duty=.125,vol=.6,gate=1);t+=d*E
for k,s in enumerate((-1.,-1.4,-1.9)): tone('wah',(30*8+3+k*2)*E,hz('D4')*2**(-k/12),1.8*E,duty=.3,vol=.6,vib=.6,slide=s)
shout((31*8+1)*E,'I forget the rest.',-3,1)
tabor(32,4,'x.x.xsxs');arp('lute',32,['D','D','D','D'],'01234321',4,1,.45);arp('harm',34,['D','D'],'01234321',5,.5,.3)
gallop(44,3,.6);tabor(44,3,'x.sxx.s.');low(44,['C','D','A'],((0,2),(12,1),(0,1),(7,2),(12,2)));ld(44,'E5:2 E5:2 G5:2 E5:2 | F#5:2 F#5:2 A5:2 F#5:2 | A5:6 r:2 ',.8)
shout((46*8+4)*E,'Drop, knights!',-5,1.05)
''',I=-16,rate='128k')
# --- aboard the Kestrel's mothership: supper in the refectory ----------------------------------------------------------
song('refectory-supper',84,34,'''
A='D5:3 C5:1 A4:2 F4:2 | G4:3 A4:1 F4:4 | A#4:3 A4:1 G4:2 F4:2 | E4:2 G4:2 A4:4 | D5:3 C5:1 A4:2 C5:2 | A#4:3 A4:1 F4:4 | G4:2 F4:1 E4:1 D4:2 C4:2 | D4:7 r:1 '
B='F4:2 A4:2 C5:3 D5:1 | C5:2 A4:2 G4:4 | A#4:2 D5:2 F5:3 E5:1 | D5:2 C5:2 A4:4 | A#4:3 A4:1 G4:2 A#4:2 | A4:3 G4:1 F4:4 | E4:2 F4:2 G4:2 E4:2 | D4:7 r:1 '
RA=['Dm','C','A#','A','Dm','A#','Gm','Dm'];RB=['F','C','A#','F','Gm','F','C','Dm']
arp('lute',0,['Dm','Dm'],'02141210',3,1,.5)
for b,r,m in((2,RA,A),(10,RB,B),(18,RA,A),(26,RB,B)):
    arp('lute',b,r,'02141210',3,1,.46);low(b,r,((0,4),(7,4)),.7);ld(b,m,.45,.5 if b<18 else .25,c='lead' if b<18 else 'harm',vib=.15)
    if b>=18: pad(b,r,.2)
    if b>9: tabor(b,8,'x...o.o.',.35)
''',room=.35,lp=6500,I=-19,rate='96k')
# --- orbit and transit ------------------------------------------------------------------------------------------------
song('vigil-of-the-stars',60,24,'''
R=['Am','F','C','G','Am','F','Dm','E'];S=['F','G','Am','C','F','G','E','E']
for b,r in((0,R),(8,S),(16,R)): pad(b,r,.32);arp('bell_',b,r,'0.2.4.3.',5,1,.2,.25,1.9)
low(4,R[4:]+S+R,((0,8),),.55,gate=.98)
sing(8,'C5:4 D5:4 E5:6 D5:2 C5:4 A4:4 G4:8 ',[(-12,.5)]);sing(12,'A4:4 C5:4 D5:6 C5:2 B4:8 G#4:8 ',[(-12,.5),(-5,.25)])
sing(16,'E5:6 D5:2 C5:8 G4:4 C5:4 B4:8 ',full);sing(20,'C5:4 B4:2 A4:2 A4:8 F4:4 A4:4 G#4:8 ',full)
for b in(0,4,8,12,16,20): bell(b*8*E,'A4',.4)
''',room=.8,lp=5000,I=-20,rate='96k',g={'bell_':.2})
# --- farms and villages -------------------------------------------------------------------------------------------------
song('harvest-blessing',92,34,'''
A='G4:2 A4:1 B4:1 D5:4 | C5:2 B4:1 A4:1 B4:4 | E4:2 F#4:1 G4:1 A4:2 B4:2 | A4:6 r:2 | G4:2 A4:1 B4:1 D5:4 | E5:2 D5:1 B4:1 C5:4 | B4:2 A4:1 G4:1 A4:2 F#4:2 | G4:7 r:1 '
R=['G','C','Em','D','G','C','D','G'];S=['Em','C','G','D','Em','C','D','G']
bell(0,'G4',.4);arp('lute',0,['G','G'],'01212321',4,1,.4)
for b,r in((2,R),(10,S),(18,R),(26,S)): arp('lute',b,r,'01212321',4,1,.36);low(b,r,((0,4),(7,4)),.6)
sing(2,A,solo);pad(10,S,.26);ld(10,'E5:4 G5:4 | E5:3 D5:1 C5:4 | B4:4 D5:4 | A4:7 r:1 | E5:4 G5:4 | E5:3 D5:1 C5:4 | A4:4 D5:4 | B4:7 r:1 ',.35,.5)
sing(18,A,duo+[(0,.2)]);pad(26,S,.26);sing(30,'B4:4 G4:4 C5:4 E5:4 D5:4 C5:4 B4:7 ',duo)
''',room=.6,lp=5500,I=-20,rate='96k')
# --- deserts and volcanic worlds -----------------------------------------------------------------------------------------
song('road-to-the-holy-dunes',76,30,'''
A='D4:2 D#4:1 F#4:1 G4:4 | A4:2 A#4:1 A4:1 G4:2 F#4:2 | G4:1 F#4:1 D#4:2 F#4:2 D#4:2 | D4:7 r:1 '
B='A4:3 A#4:1 C5:2 A#4:2 | A4:2 G4:1 F#4:1 G4:4 | A#4:2 A4:1 G4:1 F#4:2 D#4:2 | D4:7 r:1 '
drone(0,30,'D2',.45)
for b in range(2,30,4): tabor(b,min(4,30-b),'x.oxx.o.',.4)
line('lute',2,A,duty=.125,vol=.5,vib=.35);sing(6,A,solo);line('lute',10,B+A,duty=.125,vol=.45,vib=.35);sing(14,B,duo)
sing(18,A,full);line('harm',18,A,tr=12,duty=.125,vol=.22,vib=.4);sing(22,B,full);line('lute',26,A,duty=.125,vol=.5,vib=.35)
for b in(0,14,26): bell(b*8*E,'D5',.35)
''',room=.7,lp=5200,I=-20,rate='96k',g={'lute':.24})
# --- snow and sea ---------------------------------------------------------------------------------------------------------
song('winter-matins',56,22,'''
R=['Em','C','G','D','Am','Em','C','B']
for k in range(22):
    r,q=cv(R[k%8]);f=['0','2','4','1','3','2']
    for j,s in enumerate((0,1.5,3,4.5,6)): bell((k*8+s)*E,r+'5' if j%5==0 else r+'4',.16 if j else .3)
pad(2,rep(R[2:]+R,20),.3)
sing(4,'B4:3 A4:1 G4:4 E4:4 G4:4 F#4:3 G4:1 A4:4 B4:8 ',solo);sing(9,'E5:4 D5:2 B4:2 C5:4 A4:4 B4:3 A4:1 G4:4 F#4:8 ',duo)
sing(14,'B4:3 C5:1 D5:4 E5:4 D5:4 C5:3 B4:1 A4:4 G4:4 F#4:4 E4:8 ',full)
''',room=.95,lp=4800,I=-21,rate='96k')
# --- jungles and strange worlds ----------------------------------------------------------------------------------------------
song('relics-of-the-deep-green',72,28,'''
R=['Am','A#','Am','G','F','A#','E','Am']
for b in(0,8,16,24): 
    r=R[:4] if b==24 else R;pad(b,r,.26);low(b,r,((0,3),(0,3),(7,2)),.5)
    arp('lute',b,r,'0.21.24.',4,1,.3,.125)
    tabor(b,len(r),'x..o..x.',.35)
for b,s in((4,'E5:3 F5:1 E5:4 r:8 '),(8,'E5:2 D5:1 C5:1 D5:4 A#4:3 A4:1 F4:4 A4:8 '),(16,'E5:3 F5:1 E5:2 C5:2 D5:3 C5:1 A#4:4 A4:4 E4:4 G4:8 F4:4 A4:4 A#4:4 D5:4 B4:8 A4:7 ')): sing(b,s,duo)
line('harm',13,'A5:1 G#5:1 r:6 | r:4 E5:1 F5:1 r:2 ',duty=.125,vol=.3,vib=.6);line('harm',24,'r:8 | A5:1 G#5:1 r:6 ',duty=.125,vol=.3,vib=.6)
''',room=.75,lp=5000,I=-20,rate='96k')
# --- convoys and travel -----------------------------------------------------------------------------------------------------------
song('pilgrims-mule',104,34,'''
A='C5:2 C5:1 D5:1 E5:2 C5:2 | D5:2 B4:1 G4:1 A4:4 | F4:2 A4:2 G4:2 E4:2 | D4:3 E4:1 G4:4 | C5:2 C5:1 D5:1 E5:2 G5:2 | F5:2 D5:1 B4:1 C5:4 | A4:2 F4:2 G4:2 B4:2 | C5:6 r:2 '
R=['C','G','F','G','C','Dm','F','C'];S=['Am','Em','F','C','Am','Em','D','G']
for b in range(34):
    for k in(0,2,4,6): clop((b*8+k)*E,k%4==0,.5)
for b,r in((2,R),(10,S),(18,R),(26,R)): low(b,r,((0,2),(7,2),(0,2),(7,2)),.75);arp('lute',b,r,'.1.2.1.2',4,1,.33)
ld(2,A,.5,.5);line('harm',10,'E5:4 C5:4 | B4:4 G4:4 | A4:2 C5:2 F5:4 | E5:6 r:2 | E5:4 C5:4 | B4:4 E5:4 | F#5:2 E5:2 D5:2 C5:2 | B4:6 r:2 ',duty=.125,vol=.5,vib=.3)
sing(18,A,solo);ld(26,A,.5,.25);ld(26,A,.3,.125,-12,'harm');sing(26,A,[(-12,.35)])
for k in(9,25): tone('wah',(k*8+6)*E,hz('A3'),.9*E,duty=.3,vol=.55,slide=9);tone('wah',(k*8+7)*E,hz('E3'),.9*E,duty=.3,vol=.55,slide=-6)
''',room=.25,lp=7000,I=-19,rate='96k')
# --- something is out there ----------------------------------------------------------------------------------------------------------
song('eyes-beyond-the-wall',96,32,'''
R=['Dm','Dm','D#','Dm','Dm','A#','D#','A']
for b in range(0,32,8):
    low(b,R,((0,1),(0,1),(12,1),(0,1),(0,1),(0,1),(1,1),(0,1)),.9,gate=.5);tabor(b,8,'x.....x.' if b<8 else 'x..x..x.',.7)
    if b: arp('lute',b,R,'0.1.2.1.',4,1,.34,.125,.8)
    if b>=16: pad(b,R,.3)
for k in range(32): noise('hat',(k*8+7)*E,.05,16000,.3)
sing(8,'D4:6 D#4:2 D4:8 G4:6 F#4:2 D4:8 ',solo);sing(16,'A4:6 A#4:2 A4:8 G4:6 A4:2 F4:8 F4:4 E4:4 F4:8 D#4:8 E4:8 ',full)
for b in(0,12,24): bell(b*8*E,'D4',.5)
for b in(7,15,23,31):
    for k in range(4): noise('snare',(b*8+4+k)*E,.07,4500+k*900,.2+.08*k)
''',room=.35,lp=7500,I=-18,rate='112k')
# --- enemy towns -----------------------------------------------------------------------------------------------------------------------
song('ladders-to-the-wall',116,36,'''
R=['Em','Em','C','D','Em','G','F','B'];r5=[x.replace('m','') for x in R]
A='E4:3 F#4:1 G4:2 B4:2 | A4:3 G4:1 E4:4 | G4:3 A4:1 E5:2 D5:2 | D5:3 A4:5 | E5:3 D5:1 B4:2 G4:2 | B4:3 A4:1 G4:4 | A4:2 C5:2 F5:2 C5:2 | D#5:4 B4:4 '
def march_(b,n): 
    for i in range(n):
        t=(b+i)*8
        for k in(0,4,6): tone('kick',(t+k)*E,95,.16,kind='t',slide=-90,vol=1.1,gate=1)
        for k in(2,3,3.5,6,7,7.5): noise('snare',(t+k)*E,.08,7500,.42 if k in(2,6) else .25,1.4)
march_(0,36);riff(4,r5,[(0,1,0,True),(1,1,0,True),(2,2,0,False),(4,1,0,True),(5,1,0,True),(6,2,0,False)])
ld(4,A,.6,.5);riff(12,r5,CH);choir(12,r5,12,.4);ld(12,A,.75);ld(12,A,.4,.125,-12,'harm')
low(20,R,((0,2),(0,2),(7,2),(0,2)));choir(20,r5,0,.5);riff(28,r5,CH);ld(28,A,.8,tr=0);choir(28,r5,12,.45)
shout((23*8+3)*E,'Ladders!',-5,1.05);shout((27*8+2)*E,'Up! Up! Up!',-5,1.05)
''',I=-16,rate='128k')
# --- battle ----------------------------------------------------------------------------------------------------------------------------------
song('anvil-of-the-bulwark',148,48,'''
R=['E','E','G','A','E','E','C','B'];S=['C','D','E','E','C','D','G','B']
STOMP=[(0,1.5,0,False),(1.5,.5,0,True),(2,1,0,True),(3,1,3,False),(4,1.5,0,False),(5.5,.5,0,True),(6,1,5,False),(7,1,3,False)]
riff(0,['E']*4,STOMP);kit(2,2,'half')
for k in range(8): noise('crash',k*4*E,.25,22000,.5,2.5);tone('lute',k*4*E,2100,.2,duty=.5,vol=.7,gate=1)
A='E5:2 B5:2 A5:1 G5:1 F#5:1 G5:1 | E5:6 r:2 | D5:2 G5:2 B5:2 A5:1 G5:1 | A5:8 | E5:2 B5:2 A5:1 G5:1 F#5:1 G5:1 | E5:4 G5:4 | C6:3 B5:1 A5:2 G5:2 | F#5:4 D#5:4 '
riff(4,R,STOMP);kit(4,8);riff(12,R,STOMP);kit(12,8);lead(12,A);harm(12,A,-12)
riff(20,S,CH);kit(20,8,'dbl');choir(20,S,12,.5);lead(20,'G5:4 E5:4 | A5:4 F#5:4 | B5:6 A5:1 G5:1 | B5:8 | G5:4 C6:4 | A5:4 D6:4 | B5:3 A5:1 G5:4 | F#5:8 ')
shout((23*8+3)*E,'Hold the line!',-6,1.1)
riff(28,['E','E','F','E'],HALF);kit(28,4,'half');choir(28,['E','E','F','E'],0,.6)
for k in range(8): tone('lute',(28*8+k*4)*E,2100,.2,duty=.5,vol=.6,gate=1)
riff(32,R,GAL);kit(32,8,'dbl');arp('lead',32,['Em','Em','G','A','Em','Em','C','B'],'02430243',5,.5,.75,.25,.95)
riff(40,R,STOMP);kit(40,8,'dbl');lead(40,A);harm(40,A,3 if 0 else -12);choir(40,R,12,.35)
shout((47*8+3)*E,'Smite them!',-5,1.1)
''',I=-15,rate='144k')
song('the-last-charge',190,60,'''
R=['A','A','F','G','A','A','D','E'];S=['F','G','A','A','F','G','E','E']
gallop(0,4,.9);line('harm',0,'r:8 | A4:1 A4:.5 A4:.5 C5:2 E5:4 | r:8 | A4:1 A4:.5 A4:.5 E5:2 A5:4 ',duty=.25,vol=.8,vib=.3)
A='A5:3 G5:.5 F5:.5 E5:4 | C5:2 D5:2 E5:4 | F5:3 E5:1 C5:2 F5:2 | G5:3 F5:1 D5:4 | A5:3 B5:1 C6:4 | B5:2 A5:2 E5:4 | F5:2 E5:2 D5:2 F5:2 | E5:4 G#5:4 '
for b in(4,12,44): riff(b,R,GAL);kit(b,8,'gallop' if b<44 else 'dbl')
lead(12,A);harm(12,A,-12);gallop(4,8,.4)
riff(20,S,CH);kit(20,8,'dbl');choir(20,S,12,.5);lead(20,'C6:6 A5:2 | B5:6 G5:2 | A5:4 E5:4 | A5:8 | C6:6 F5:2 | D6:6 B5:2 | B5:8 | G#5:8 ')
gallop(28,4,.8);tabor(28,4,'x...x...',1);pad(28,['Am','F','Dm','E'],.5);shout((29*8+1)*E,'Knights! Lances!',-6,1.1)
riff(32,['A','A','A#','A']*3,INT);kit(32,12,'dbl');arp('lead',36,['Am','Am','A#','A']*2,'01234321',5,.5,.75,.25,.95)
lead(44,A);harm(44,A,-12);choir(44,R,12,.4)
riff(52,S,CH);kit(52,8,'dbl');lead(52,'C6:6 A5:2 | B5:6 G5:2 | A5:4 E5:4 | A5:8 | C6:6 F5:2 | D6:6 B5:2 | E6:8 | E6:4 r:4 ');shout((59*8+3)*E,'Charge!',-4,1.1)
''',I=-15,rate='144k')
song('broadside-te-deum',132,40,'''
R=['D','A#','C','D','F','C','A#','A'];S=['G','A#','F','C','G','A#','A','A']
PUL=[(k,1,0,k%4!=0) for k in range(8)]
A='D5:4 F5:2 G5:2 | A5:6 G5:1 F5:1 | E5:4 G5:2 C6:2 | A5:8 | A5:4 C6:2 A5:2 | G5:6 E5:2 | F5:2 G5:2 D6:4 | C#6:8 '
choir(0,R[:4],0,.6);riff(0,R[:4],[(0,8,0,False)]);kit(2,2,'half')
riff(4,R,PUL);kit(4,8);choir(4,R,12,.4);riff(12,R,PUL);kit(12,8,'dbl');lead(12,A);harm(12,A,-12)
riff(20,S,CH);kit(20,8,'half');choir(20,S,0,.6);sing(20,'D5:8 F5:6 D5:2 C5:8 G4:8 D5:8 F5:4 G5:4 E5:8 C#5:8 ',[(-12,.7),(0,.5)])
for k in(22,26): shout((k*8+6)*E,'Fire!',-6,1.15);noise('crash',((k+1)*8)*E,1.6,5000,1,1.5)
riff(28,R,GAL);kit(28,8,'dbl');lead(28,A);harm(28,A,-12);choir(28,R,12,.45)
riff(36,R[:4],[(0,3,0,False),(3,3,0,False),(6,2,0,False)]);kit(36,4,'half');lead(36,'D6:8 | D6:6 C6:2 | E6:8 | D6:8 ')
''',I=-15,rate='144k')
# --- jingles ----------------------------------------------------------------------------------------------------------------------------------
J=dict(room=.3,lp=9000,I=-16,rate='112k',loop=False)
song('jingle-victory',150,4,'''
for c,s,d,v in(('lead','D5:1 D5:.5 D5:.5 F#5:1 A5:1 G5:1 A5:1 B5:2 | A5:1 F#5:1 A5:1 D6:5 | r:8 | r:8 ',.25,.8),('harm','A4:1 A4:.5 A4:.5 D5:1 F#5:1 D5:1 F#5:1 G5:2 | E5:1 D5:1 E5:1 F#5:5 | r:8 | r:8 ',.125,.6)): line(c,0,s,duty=d,vol=v,vib=.3)
low(0,['D','D']);noise('crash',11*E,1.2,17000,.4,1.6);pad(1.375,['D'],.4);drums(0,1)
''',**J)
song('jingle-order-kept',130,3,"line('lead',0,'A4:1 D5:1 E5:1 F#5:2 A5:4 ',duty=.25,vol=.7,vib=.3);line('harm',0,'F#4:1 A4:1 C#5:1 D5:2 F#5:4 ',duty=.125,vol=.5);low(0,['D'],((0,5),(0,3)));bell(5*E,'D5',.4)",**J)
song('jingle-fallen-brother',60,3,"bell(0,'D4',.6);sing(.25,'D4:2 C4:1 D4:1 A3:4 F3:2 D3:4 ',[(0,.6),(7,.35),(-12,.4)])",room=.9,lp=4500,I=-18,rate='96k',loop=False)
song('jingle-arrival',120,4,"gallop(0,2,.7);line('lead',.5,'A4:1 A4:.5 A4:.5 D5:2 A4:1 D5:1 F5:1 A5:5 ',duty=.25,vol=.75,vib=.3);line('harm',.5,'F4:1 F4:.5 F4:.5 A4:2 F4:1 A4:1 D5:1 F5:5 ',duty=.125,vol=.5);low(1,['D5'],((0,4),(0,4)))",**J)
song('jingle-truce',88,4,"bell(0,'G4',.5);sing(.25,'G4:2 B4:2 C5:2 A4:2 B4:2 G4:6 ',[(-12,.5),(-5,.35),(0,.4)]);bell(18*E,'G4',.4);arp('lute',0,['G','C','G'],'01234321',4,1,.3)",room=.7,lp=6000,I=-18,rate='96k',loop=False)
song('jingle-defeat',92,3,"line('wah',0,'A3:2 G#3:2 G3:2 F#3:6 ',duty=.3,vol=.7,vib=.7);low(0,['D','C#'],((0,4),(0,4)));clop(14*E,1,.9);clop(15*E,0,.9)",**J)
