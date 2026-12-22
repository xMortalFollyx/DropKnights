BPM=172;BARS=52
src=open('chip.py').read().replace("E=60/BPM/2","E=60/BPM/2;L=int(SR*E*8*BARS)");exec(src)
def axe(c,t0,n,d,mute=False,v=1):  # power chord crushed to four levels: the crunch is the distortion
    m=int(SR*d*(.55 if mute else .97));t=np.arange(m)/SR;f=hz(n);x=0
    for iv,a in((0,1),(7,.8),(12,.6),(.09,.7)): ph=(f*2**(iv/12)*t)%1;x=x+a*(ph*2-1)
    e=np.exp(-t*(26 if mute else 1.2));x=np.tanh(x*2.2*(.4+e));x=np.round(x*1.5+.5)-.5;x=x/1.5
    e2=np.ceil(np.clip(e,0,1)*4)/4;x*=e2*v;x[-80:]*=np.linspace(1,0,min(80,m));ch(c)[int(t0*SR):int(t0*SR)+m]+=x
def riff(bar,roots,pat):
    for b,r in enumerate(roots):
        t=(bar+b)*8*E
        for off,d,iv,mute in pat:
            f=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];k=f.index(r)+iv;n=f[k%12]+str(2+k//12)
            for c in('gtrL','gtrR'): axe(c,t+off*E+(.006 if c=='gtrR' else 0),n,d*E,mute)
            tone('bass',t+off*E,hz(n)/2*2,d*E,kind='t',vol=1.1,gate=.85)
GAL=[(k*1.0,.5 if j else 1,0,True) for k in()]
GAL=sum([[(k,1,0,k%4!=0),(k+1,.5,0,True),(k+1.5,.5,0,True)] for k in(0,2,4,6)],[])
CH=[(0,3,0,False),(3,3,0,False),(6,1,0,True),(7,1,0,True)]
INT=[(0,1,0,False),(1,.5,0,True),(1.5,.5,0,True),(2,1,3,False),(3,.5,0,True),(3.5,.5,0,True),(4,1,5,False),(5,1,6,False),(6,1,5,False),(7,1,3,False)]
HALF=[(0,2,0,False),(3,.5,0,True),(3.5,.5,0,True),(4,2,1,False),(6.5,.5,0,True),(7,1,0,True)]
def kit(bar,bars,style='gallop',fill=True):
    for b in range(bars):
        t=(bar+b)*8*E
        ks=dict(gallop=[0,1,1.5,2,3,3.5,4,5,5.5,6,7,7.5],dbl=[k*.5 for k in range(16)],half=[0,.5,3,3.5,6.5])[style]
        for k in ks: tone('kick',t+k*E,150,.075,kind='t',slide=-330,vol=1.1,gate=1);noise('kick',t+k*E,.012,14000,.35)
        for k in((4,) if style=='half' else (2,6)): noise('snare',t+k*E,.15,10000,.8,1.2);tone('snare',t+k*E,210,.06,kind='t',slide=-90,vol=.6,gate=1)
        for k in range(0,8,2 if style=='half' else 1): noise('hat',t+k*E,.04 if k%2 else .07,21000,.24)
        if b%4==0: noise('crash',t,1.1,17000,.5,1.6)
        if fill and b==bars-1:
            for k in range(8): noise('snare',t+(4+k*.5)*E,.09,5200+k*700,.65);tone('snare',t+(4+k*.5)*E,260-k*18,.07,kind='t',slide=-80,vol=.5,gate=1)
def lead(bar,s,tr=0,iv=None,v=.85): 
    line('lead',bar,s,tr=tr,duty=.25,vol=v,vib=.45)
def harm(bar,s,tr=0,v=.7): line('harm',bar,s,tr=tr,duty=.125,vol=v,vib=.45)
# the march's own tune, in D minor, with its twin guitar a third above
A='D5:2 A5:3 G5:1 F5:2 | E5:2 F5:1 G5:1 A5:4 | D6:2 C6:1 A#5:1 A5:2 G5:2 | A5:8 | D5:2 A5:3 G5:1 F5:2 | G5:2 F5:1 E5:1 D5:2 C5:2 | F5:2 E5:1 D5:1 C5:2 E5:2 | D5:8 '
H='F5:2 C6:3 A#5:1 A5:2 | G5:2 A5:1 A#5:1 C6:4 | F6:2 E6:1 D6:1 C6:2 A#5:2 | C#6:8 | F5:2 C6:3 A#5:1 A5:2 | A#5:2 A5:1 G5:1 F5:2 E5:2 | A5:2 G5:1 F5:1 E5:2 G5:2 | F5:8 '
R=['D','C','A#','A','D','C','A#','D'];C2=['F','C','G','D','A#','F','A','A']
riff(0,['D']*4,INT);kit(0,2,'half',False);kit(2,2,'half');gallop(0,4,.5)
b=4;riff(b,['D','D','A#','C']*2,GAL);kit(b,8);line('harm',b+2,'r:4 D5:1 F5:1 E5:1 C5:1 | D5:8 | r:16 | r:4 D5:1 F5:1 G5:1 A5:1 | A5:8',duty=.125,vol=.6,vib=.4)
b=12;riff(b,R,GAL);kit(b,8);lead(b,A);harm(b,H)
b=20;riff(b,C2,CH);kit(b,8,'dbl');choir(b,C2,12,.5);lead(b,'F5:3 G5:1 A5:4 | G5:3 E5:1 C5:4 | A#5:3 A5:1 G5:2 A#5:2 | A5:8 | D6:3 C6:1 A#5:4 | C6:3 A#5:1 A5:4 | G5:2 F5:2 E5:2 G5:2 | A5:4 C#6:4 ')
shout((b+3)*8*E+2*E,'Drop, knights!',-5,1.15);shout((b+7)*8*E+.5*E,'Charge!',-4,1.0)
b=28;riff(b,['D','D','D','D#'],HALF);kit(b,4,'half');gallop(b,4,.35);choir(b,['D','D','D','D#'],0,.6)
b=32;S=['D','A#','F','C','G','A#','A','A'];riff(b,S,GAL);kit(b,8,'dbl')
tri={'D':'D F A','A#':'A# D F','F':'F A C','C':'C E G','G':'G A# D','A':'A C# E'}
for k,r in enumerate(S): # solo: fast broken chords, climbing
    ns=tri[r].split();seq=[ns[0]+'5',ns[1]+('6' if r in('A#','A') and ns[1][0] in'CDE' else '5'),ns[2]+('6' if r in('A#','A','F','G') and ns[2][0] in'CDEF' else '5')]
    f=[hz(x) for x in seq];pat=[f[0],f[1],f[2],f[0]*2,f[2],f[1],f[2],f[0]*2]*2
    for q,x in enumerate(pat): tone('lead',((b+k)*8+q*.5)*E,x*(2 if k>5 and q>7 else 1),.5*E,duty=.25,vol=.8,gate=.95)
b=40;riff(b,R,GAL);kit(b,8,'dbl');lead(b,A);harm(b,H);choir(b,R,12,.42)
b=48;riff(b,['A#','C'],CH);kit(b,2,'dbl',False);lead(b,'D6:4 F6:4 | E6:4 G6:4 ');riff(50,['D','D'],INT);kit(50,2,'half')
shout(50*8*E+.2*E,'For the Bulwark!',-5,1.05)
G=dict(gtrL=.30,gtrR=.30,bass=.20,lead=.27,harm=.22,kick=.42,snare=.34,hat=.15,crash=.17,monk=.20,voice=.75,clop=.2);P=dict(gtrL=-.75,gtrR=.75,lead=.08,harm=-.25,hat=.25,crash=-.2,clop=.3)
m=np.zeros((2,L))
for k,v in bus.items():
    x=v[:L].copy()
    if k!='voice': x[:SR*3]+=v[L:L+SR*3]
    p=P.get(k,0);m[0]+=x*G[k]*(1-max(0,p));m[1]+=x*G[k]*(1+min(0,p))
m+=np.roll(m[::-1],int(E*1.5*SR),1)*.09;m=np.tanh(m/np.abs(m).max()*2.6)*.88
m.T.astype(np.float32).tofile('/tmp/m.raw')
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/m.raw','-af','lowpass=f=10500,highpass=f=40,loudnorm=I=-15:TP=-1.5','-ar','44100','-b:a','160k','dropknights.mod/music/steel-and-psalm.mp3'],check=True)
print('metal',L/SR,{k:round(float(np.sqrt((v**2).mean())),2) for k,v in bus.items()})
