# Colonists as peasants: wool, linen, straw. No metal on any of them.
import json,math
exec(open('arms.py').read().split('coif=')[0])
SK=None
eyes=[p('box','#36271c',(.026,.014,.010),(-.034,.682,.139)),p('box','#36271c',(.026,.014,.010),(.034,.682,.139))]
far=[p('box','#36271c',(.026,.016,.016),(x,.680,.150)) for x in(-.034,.034)]
def hood(c,d):return [p('ball',c,(.150,.165,.150),(0,.675,-.030)),p('ball',None,(.112,.125,.070),(0,.655,.085),None,'skin'),p('cyl',d,(.170,.09,.155),(0,.520,.0)),p('cone',c,(.075,.22,.075),(0,.750,-.150),(-1.9,0,0))]+far
hair=[p('ball',None,(.138,.120,.140),(0,.715,-.022),None,'hair')]
def straw(c,d):return hair+[p('cyl',c,(.285,.016,.285),(0,.755,0)),p('dome',c,(.140,.115,.145),(0,.758,0)),p('cyl',d,(.144,.026,.149),(0,.775,0))]+eyes
def coif(c):return [p('ball',c,(.140,.145,.142),(0,.690,-.022)),p('ball',None,(.110,.115,.060),(0,.655,.090),None,'skin'),p('box',c,(.020,.12,.020),(-.095,.585,.085),(0,0,.35)),p('box',c,(.020,.12,.020),(.095,.585,.085),(0,0,-.35))]+far
def flat(c,d):return hair+[p('cyl',c,(.175,.050,.180),(0,.790,-.01),(-.12,0,.10)),p('cyl',d,(.145,.030,.148),(0,.758,0))]+eyes
def kerchief(c):return hair+[p('dome',c,(.158,.150,.162),(0,.700,-.016)),p('box',c,(.21,.20,.035),(0,.600,-.135),(.18,0,0))]+eyes
def bald(c):return hair+[p('cyl',c,(.150,.024,.152),(0,.740,-.01))]+eyes
def tunic(c,d,rope,apron=None,shawl=None,pouch=True):
    t=[p('box',c,(.425,.43,.325),(0,.285,.006)),p('cyl',c,(.222,.12,.180),(0,.030,.004)),p('ball',c,(.112,.104,.120),(-.262,.455,0)),p('ball',c,(.112,.104,.120),(.262,.455,0)),
       p('frus',c,(.235,.36,.190),(0,-.115,.004)),p('cyl',d,(.238,.028,.193),(0,-.285,.004)),
       p('cyl',rope,(.232,.036,.190),(0,.075,.004)),p('box',rope,(.026,.17,.018),(.055,-.020,.205),(0,0,.08)),
       p('box',d,(.016,.15,.012),(0,.425,.170)),p('cyl',d,(.105,.030,.100),(0,.512,.0))]
    if pouch:t+=[p('box','#5a3f2b',(.085,.105,.065),(-.165,-.005,.125))]
    if apron:t+=[p('box',apron,(.270,.30,.012),(0,.290,.172)),p('box',apron,(.300,.40,.014),(0,-.115,.190),(-.10,0,0))]
    if shawl:t+=[p('cone',shawl,(.330,.24,.250),(0,.440,.0))]
    return t
def gown(c,d,rope,apron=None,shawl=None):
    t=[p('box',c,(.425,.42,.322),(0,.290,.006)),p('cyl',c,(.226,.14,.186),(0,.040,.004)),p('ball',c,(.110,.102,.118),(-.258,.455,0)),p('ball',c,(.110,.102,.118),(.258,.455,0)),
       p('frus',c,(.315,.74,.310),(0,-.300,.004)),p('cyl',d,(.318,.045,.313),(0,-.650,.004)),p('cyl',rope,(.232,.040,.194),(0,.085,.004))]
    if apron:t+=[p('box',apron,(.250,.26,.012),(0,.290,.172)),p('box',apron,(.290,.60,.014),(0,-.255,.262),(-.165,0,0))]
    if shawl:t+=[p('cone',shawl,(.330,.24,.250),(0,.440,.0))]
    return t
none=[]
satchel=[p('box','#5a3f2b',(.20,.19,.085),(.215,-.020,-.040)),p('box','#36271c',(.035,.60,.012),(0,.290,.176),(0,0,.62))]
basket=[p('cyl','#a5823f',(.150,.24,.115),(0,.290,-.235)),p('cyl','#8a6a30',(.158,.028,.122),(0,.400,-.235)),p('ball','#7c8a3c',(.110,.060,.085),(0,.415,-.235))]
bundle=[p('cyl','#7a5a38',(.022,.52,.022),(-.03,.30,-.190),(0,0,.5)),p('ball','#b9a680',(.115,.105,.090),(.12,.49,-.205)),]
def leg(hose,wrap,shoe,skirt=None):
    l=([p('frus',skirt,(.150,.32,.175),(0,-.150,.004))] if skirt else [])+[p('cyl',hose,(.118,.42,.126),(0,-.210,.004)),p('cyl',wrap,(.110,.28,.116),(0,-.540,.0))]
    l+=[p('cyl',shoe,(.1135,.016,.1195),(0,y,0),(.12*s,0,.12)) for y,s in((-.44,1),(-.52,-1),(-.60,1))]
    return l+[p('box',shoe,(.136,.105,.225),(0,-.768,.035)),p('cyl',shoe,(.114,.05,.120),(0,-.705,0))]
R={}
def row(k,label,cloth,sleeves,heads,torso,gears,l,sc=1.0):
    R[ID+':'+k]={'label':label,'scale':sc,'squad':['colonist'],'whole':True,'paint':{'cloth':sleeves,'legs':'#4a3a2a','vest':cloth,'belt':'#36271c','boots':'#4a3423','eyes':'#36271c','marks':cloth},'heads':heads,'torso':torso,'gears':gears,'leg':l}
brown='#7a5a3c';moss='#66683d';rust='#8f5130';blue='#51677d';grey='#7d776a';linen='#cdbf9f';oat='#b39c74';mad='#8a3d33';ochre='#a8823c'
sh='#4a3423'
row('ploughman','Ploughman',moss,linen,[straw('#c9ab5e','#7a5a38'),hood(brown,'#5f452e'),bald(linen)],tunic(moss,'#4f512f','#a08a5c'),[none,bundle],leg(brown,'#a99c80',sh,moss))
row('serf','Serf',brown,oat,[hood(rust,'#6e3d24'),coif(linen),flat(moss,'#4f512f')],tunic(brown,'#5c422b','#a08a5c'),[satchel,none,basket],leg('#6b6255','#8d8069',sh,brown))
row('miller','Miller',oat,linen,[flat(brown,'#5c422b'),coif('#e0d6bd'),straw('#c9ab5e',mad)],tunic(blue,'#3d4f60','#5a3f2b',apron='#ddd2b8'),[none,satchel],leg('#5b4a38','#b3a688',sh,blue))
row('goodwife','Goodwife',mad,linen,[kerchief('#e0d6bd'),coif('#e0d6bd'),hood('#6c5a44','#54452f')],gown(mad,'#672d26','#5a3f2b',apron='#ddd2b8'),[none,basket],leg('#a99c80','#a99c80',sh),.97)
row('spinster','Spinner',blue,oat,[kerchief(ochre),straw('#c9ab5e',blue),coif(linen)],gown(blue,'#3d4f60','#a08a5c',shawl=oat),[none,basket],leg('#a99c80','#a99c80',sh),.97)
row('gleaner','Gleaner',ochre,brown,[hood(moss,'#4f512f'),kerchief(mad),straw('#b8994c',brown)],gown(moss,'#4f512f','#a08a5c',apron=oat),[basket,none],leg('#8d8069','#8d8069',sh),.97)
for k,r in R.items():
    cols={q['color'] for part in r['heads']+[r['torso'],r['leg']]+r['gears'] for q in part if 'color' in q}
    print(k,max(map(len,r['heads']))+len(r['torso'])+max(map(len,r['gears']))+2*len(r['leg']),'colours',max(len({q['color'] for part in [h,r['torso'],r['leg'],g] for q in part if 'color' in q}) for h in r['heads'] for g in r['gears']),len(cols))
json.dump({'//':'Colonists of your own colonies as peasants: tunics, gowns, hoods, straw hats, aprons and baskets. No armour.','table':'OUTFITS','add':R},open(ID+'/data/03-peasants.json','w'),indent=1)
