# DropKnights interface: two pixel typefaces, a pixel frame and a stylesheet. Looks only.
import re,base64,io,os,colorsys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image
OUT='dropknights.mod/ui/';os.makedirs(OUT,exist_ok=True)
G={}
def g(c,r):G[c]=r.split('/')
g('A','.##../#..#./#..##/#####/#..##/#..##/#..#.');g('B','####./.#.##/.#.##/.###./.#.##/.#.##/####.');g('C','.####/##..#/##.../##.../##.../##..#/.###.');g('D','####./.#.##/.#.##/.#.##/.#.##/.#.##/####.')
g('E','#####/##..#/##.../####./##.../##..#/#####');g('F','#####/##..#/##.../####./##.../##.../#....');g('G','.####/##..#/##.../##.##/##..#/##..#/.###.');g('H','##.##/##..#/##..#/#####/##..#/##..#/##.#.')
g('I','.###./..##./..##./..##./..##./..##./.###.');g('J','..###/...##/...##/...##/#..##/#..##/.##..');g('K','##..#/##.#./###../##.../###../##.#./##..#');g('L','###../.##../.##../.##../.##../.##.#/#####')
g('M','#...#/##.##/#####/#.#.#/#...#/#...#/#...#');g('N','##..#/###.#/#.#.#/#.###/#..##/#...#/#...#');g('O','.###./##..#/##..#/##..#/##..#/##..#/.###.');g('P','####./.#.##/.#.##/.###./.#.../.#.../##...')
g('Q','.###./##..#/##..#/##..#/##.##/##.#./.##.#');g('R','####./.#.##/.#.##/.###./.##../.#.#./##.##');g('S','.####/##..#/##.../.###./...##/#..##/####.');g('T','#####/#.#.#/..#../..#../..#../..#../.###.')
g('U','##.##/##..#/##..#/##..#/##..#/##..#/.###.');g('V','##.##/##..#/##..#/##..#/##..#/.#.#./..#..');g('W','#...#/#...#/#...#/#.#.#/#####/##.##/#...#');g('X','##.##/#...#/.#.#./..#../.#.#./#...#/##.##');g('Y','##..#/##..#/.#.#./..##./..#../..#../.##..');g('Z','#####/#..##/...#./..#../.#.../##..#/#####')
g('0','.###./#..##/#..##/#.#.#/##..#/##..#/.###.');g('1','..#../.##../#.#../..#../..#../..#../#####');g('2','.###./#..##/...##/..##./.##../##..#/#####');g('3','####./...##/...##/.###./...##/...##/####.');g('4','...#./..##./.#.#./#..#./#####/...#./...#.')
g('5','#####/##.../####./...##/...##/#..##/.###.');g('6','.###./##.../##.../####./##..#/##..#/.###.');g('7','#####/#..##/...#./..##./..#../.##../.##..');g('8','.###./##..#/##..#/.###./##..#/##..#/.###.');g('9','.###./##..#/##..#/.####/...##/...##/.###.')
P={'.':'...../...../...../...../...../.##../.##..',',':'...../...../...../...../.##../.##../.#...',':':'...../.##../.##../...../.##../.##../.....',';':'...../.##../.##../...../.##../.##../.#...','!':'..#../.###./.###./..#../..#../...../..#..','?':'.###./#..##/...##/..##./..#../...../..#..',
'-':'...../...../...../.###./...../...../.....','–':'...../...../...../#####/...../...../.....','—':'...../...../...../#####/...../...../.....','−':'...../...../...../.###./...../...../.....','+':'...../..#../..#../#####/..#../..#../.....','=':'...../...../#####/...../#####/...../.....','/':'....#/...##/...#./..#../.#.../##.../#....','\\':'#..../##.../.#.../..#../...#./...##/....#',
'(':'...#./..#../.#.../.#.../.#.../..#../...#.',')':'.#.../..#../...#./...#./...#./..#../.#...','[':'..##./..#../..#../..#../..#../..#../..##.',']':'.##../..#../..#../..#../..#../..#../.##..','%':'##..#/##.#./...#./..#../.#.../.#.##/#..##','&':'.##../#..#./#.#../.#.../#.#.#/#..#./.##.#',"'":'..#../..#../...../...../...../...../.....','’':'..#../..#../.#.../...../...../...../.....','"':'.#.#./.#.#./...../...../...../...../.....',
'·':'...../...../...../..#../...../...../.....','•':'...../...../.###./.###./.###./...../.....','×':'...../#...#/.#.#./..#../.#.#./#...#/.....','#':'.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.','*':'...../#.#.#/.###./#####/.###./#.#.#/.....','<':'...#./..#../.#.../#..../.#.../..#../...#.','>':'.#.../..#../...#./....#/...#./..#../.#...','_':'...../...../...../...../...../...../#####','~':'...../...../.#..#/#.##./...../...../.....','°':'.##../#..#./.##../...../...../...../.....','→':'...../..#../...#./#####/...#./..#../.....','$':'..#../.####/#.#../.###./..#.#/####./..#..','@':'.###./#...#/#.###/#.#.#/#.##./#..../.###.','|':'..#../..#../..#../..#../..#../..#../..#..'}
for c,r in P.items():g(c,r)
# clearer letters: open shapes, one even stroke, a small blackletter foot only where it does not confuse
for c,r in {'A':'.###./##.##/##.##/#####/##.##/##.##/##.##','B':'####./##.##/##.##/####./##.##/##.##/####.','C':'.####/##.##/##.../##.../##.../##.##/.####','D':'####./##.##/##.##/##.##/##.##/##.##/####.',
'E':'#####/##.../##.../####./##.../##.../#####','F':'#####/##.../##.../####./##.../##.../##...','G':'.####/##.../##.../##.##/##.##/##.##/.####','H':'##.##/##.##/##.##/#####/##.##/##.##/##.##','I':'##.../##.../##.../##.../##.../##.../##...',
'J':'...##/...##/...##/...##/...##/##.##/.###.','K':'##.##/##.##/####./###../####./##.##/##.##','L':'##.../##.../##.../##.../##.../##.../####.','O':'.###./##.##/##.##/##.##/##.##/##.##/.###.','P':'####./##.##/##.##/##.##/####./##.../##...',
'Q':'.###./##.##/##.##/##.##/##.##/.###./...##','R':'####./##.##/##.##/####./####./##.##/##.##','S':'.####/##.../##.../.###./...##/...##/####.','T':'#####/..##./..##./..##./..##./..##./..##.'.replace('..##.','.##..'),
'U':'##.##/##.##/##.##/##.##/##.##/##.##/.###.','V':'##.##/##.##/##.##/##.##/##.##/.###./..#..','X':'##.##/##.##/.###./..#../.###./##.##/##.##','Y':'##.##/##.##/##.##/.###./..#../..#../..#..','Z':'#####/...##/..##./.##../##.../##.../#####',
'M':'##...##/###.###/#######/##.#.##/##...##/##...##/##...##','N':'##..##/###.##/######/######/##.###/##..##/##..##','W':'##...##/##...##/##...##/##.#.##/#######/###.###/##...##','T':'######/..##../..##../..##../..##../..##../..##..',
'0':'.###./##.##/##.##/##.##/##.##/##.##/.###.','1':'.##../###../.##../.##../.##../.##../####.','2':'.###./##.##/...##/..##./.##../##.../#####','3':'####./...##/...##/.###./...##/...##/####.','4':'...##/..###/.#.##/##.##/#####/...##/...##','5':'#####/##.../####./...##/...##/##.##/.###.',
'6':'.###./##.../##.../####./##.##/##.##/.###.','7':'#####/...##/...##/..##./..##./.##../.##..','8':'.###./##.##/##.##/.###./##.##/##.##/.###.','9':'.###./##.##/##.##/.####/...##/...##/.###.'}.items():g(c,r)
def tall(r):return [r[0],r[1],r[1],r[2],r[3],r[4],r[5],r[5],r[6]]
def make(fn,fam,px,py,adv,up,low):
    U=1000;names=['.notdef','space'];cm={32:'space',0xa0:'space'};gl={};mt={}
    def draw(rows,x0):
        p=TTGlyphPen(None);n=len(rows)
        for y,row in enumerate(rows):
            x=0
            while x<len(row):
                if row[x]=='#':
                    e=x
                    while e<len(row) and row[e]=='#':e+=1
                    a,b=x0+x*px,x0+e*px;lo,hi=(n-1-y)*py-(6 if y<n-1 else 0),(n-y)*py
                    p.moveTo((round(a),round(lo)));p.lineTo((round(a),round(hi)));p.lineTo((round(b),round(hi)));p.lineTo((round(b),round(lo)));p.closePath();x=e
                else:x+=1
        return p.glyph()
    gl['.notdef']=gl['space']=TTGlyphPen(None).glyph();mt['.notdef']=mt['space']=(adv,0)
    if 'Mono' not in fam:mt['space']=(round(adv*.6),0)
    x0=(adv-5*px)/2
    def add(code,rows):
        n='u%04X'%code;names.append(n);cm[code]=n
        used=[x for x in range(len(rows[0])) if any(r[x]=='#' for r in rows)];a,b=used[0],used[-1]+1
        gl[n]=draw([r[a:b] for r in rows],px//2);mt[n]=((b-a)*px+round(px*1.3),0)
    for c,r in G.items():
        if c.isalpha():add(ord(c),up(r));add(ord(c.lower()),low(r))
        else:add(ord(c),up(r))
    names.append('thin');cm[0x2800]='thin';gl['thin']=TTGlyphPen(None).glyph();mt['thin']=(round(adv*.6),0)
    f=FontBuilder(U,isTTF=True);f.setupGlyphOrder(names);f.setupCharacterMap(cm);f.setupGlyf(gl);f.setupHorizontalMetrics({k:(v[0],0) for k,v in mt.items()});f.setupHorizontalHeader(ascent=930,descent=-240);f.setupNameTable({'familyName':fam,'styleName':'Regular'});f.setupOS2(sTypoAscender=930,sTypoDescender=-240,usWinAscent=930,usWinDescent=240);f.setupPost();f.save(OUT+fn)
make('head.ttf','DropKnights Blackletter',72,80,440,tall,lambda r:r)
# pixel frame, 9 slices: 2px pixels, ink edge, gold line, a stud in each corner
K=(18,11,8,255);AU=(176,134,66,255);HI=(240,208,132,255);Z=(0,0,0,0)
def frame(path,line,hi,n=14):
    im=Image.new('RGBA',(n,n),Z);p=im.load()
    for i in range(n):
        for j in range(n):
            d=min(i,j,n-1-i,n-1-j);c=min(i,n-1-i)+min(j,n-1-j)
            if c<2:continue
            if d==0 or c==2 and d<2:p[i,j]=K
            elif d==1 or c==3 and d<3:p[i,j]=line
    for a in(2,n-3):
        for b in(2,n-3):p[a,b]=hi
    im=im.resize((n*2,n*2),0);b=io.BytesIO();im.save(b,'PNG');return 'url(data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+')'
FG=frame('',AU,HI);FD=frame('',(94,66,38,255),(138,104,58,255))
def dith(c,a):
    im=Image.new('RGBA',(8,8),Z);p=im.load()
    for x,y in((0,0),(4,4)):
        for i in(0,1):
            for j in(0,1):p[x+i,y+j]=(*c,a)
    b=io.BytesIO();im.save(b,'PNG');return 'url(data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()+')'
DI=dith((255,214,140),13);DR=dith((0,0,0),60)
# recolour the game's own tokens: cold greys and blues become oak and parchment, everything else is left alone
CSS=open('/tmp/asar/x/dist/assets/boot-DV0H_mrF.css').read()+open('/tmp/asar/x/dist/assets/main-DepkoA4H.css').read()
root=re.search(r':root,body\{(--c-charcoal[^}]*)\}',CSS)[1];theme=re.search(r'body\.theme-v1:not\(\.menu-home\)\{(--gm-0[^}]*)\}',CSS)[1]
RAMP=[(0,(14,8,6)),(.09,(30,18,13)),(.16,(48,31,21)),(.25,(72,48,31)),(.4,(116,84,50)),(.6,(186,152,98)),(.8,(232,212,166)),(1,(255,247,224))]
def oak(r,gg,b):
    l=(.3*r+.59*gg+.11*b)/255
    for (a,c),(e,d) in zip(RAMP,RAMP[1:]):
        if l<=e:
            t=(l-a)/(e-a);return tuple(round(c[i]+(d[i]-c[i])*t) for i in range(3))
    return RAMP[-1][1]
def warm(v):
    def one(r,gg,b,a):
        h,l,s=colorsys.rgb_to_hls(r/255,gg/255,b/255)
        if s>.12 and not .45<h<.72:return None
        if a is not None and (r,gg,b)==(0,0,0):return None
        return oak(r,gg,b)
    def hx(m):
        s=m[1];s=s if len(s)==6 else ''.join(c*2 for c in s);c=one(*[int(s[i:i+2],16) for i in(0,2,4)],None);return m[0] if c is None else '#%02x%02x%02x'%c
    def rg(m):
        c=one(int(m[1]),int(m[2]),int(m[3]),m[4]);return m[0] if c is None else 'rgba(%d, %d, %d, %s)'%(*c,m[4])
    return re.sub(r'rgba\((\d+), ?(\d+), ?(\d+), ?([\d.]+)\)',rg,re.sub(r'#([0-9a-f]{6}|[0-9a-f]{3})\b',hx,v))
WANT=re.compile(r'^--(c-charcoal|c-void|c-deep|c-gunmetal|surface|line|text|scrim|instrument|gm-|bezel|lit|seam|ice|t\d|plate|module|well|btn-(?!primary|go|danger)|hatch|key|tabs|pop|tip|toast|steel|dust|void|hull|panel|muted|head-fill|glow-instr|m-ink|m-deep)')
def toks(b):
    o=[]
    for d in re.split(r';(?![^(]*\))',b):
        k,_,v=d.partition(':');k=k.strip();v=v.strip()
        if WANT.match(k) and 'url(' not in v:
            w=warm(v)
            if w!=v:o.append(f'{k}:{w}')
    return ';'.join(o)
STEP='polygon(0 4px,2px 4px,2px 2px,4px 2px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 2px,calc(100% - 2px) 2px,calc(100% - 2px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 2px) calc(100% - 4px),calc(100% - 2px) calc(100% - 2px),calc(100% - 4px) calc(100% - 2px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 2px),2px calc(100% - 2px),2px calc(100% - 4px),0 calc(100% - 4px))'
T='body.theme-v1:not(.menu-home)'
E=T+':not(#_)'
BIG=[]
for m in re.finditer(r'([^{}]+)\{([^{}]*var\(--font-head\)[^{}]*)\}',CSS):
    z=re.search(r'font-size:([^;}]+)',m[2]) or re.search(r'font:([^;}]+)',m[2]);z=z[1] if z else ''
    px=re.search(r'(?<![\w-])(\d+(?:\.\d+)?)px',z);n=float(px[1]) if px else 0
    if n>=18 or re.search(r'--fs-(display|h1|title|h2)\b',z):BIG.append(m[1].strip())
BIG=[x for x in BIG if not x.startswith('@') and '%' not in x]
print(len(BIG),'title styles')
LAB=''.join(re.sub(r'font-family:[^;]+','font-family:"DropKnights Label"',re.sub(r'url\([^)]*/([^/)]+\.woff2)\)',r'url(\1)',x))+'\n' for x in re.findall(r'@font-face\{font-family:Barlow Condensed;[^}]*\}',CSS))
LAB+=''.join('@font-face{font-family:"DropKnights Label";font-weight:%d;src:url(../font.ttf);unicode-range:U+2800}\n'%w for w in(500,600,700))
css=LAB+f'''/* DropKnights interface. Colours, borders and lettering only: no layout, no hidden controls, no behaviour.
   Health, hostile, warning and critical colours stay the game's own, so colour-blind settings still work. */
@font-face{{font-family:"DropKnights Blackletter";src:url(head.ttf);font-weight:100 900}}
:root:root,:root body{{{toks(root)};--font-head:"DropKnights Label","Barlow Condensed","Arial Narrow",sans-serif;--text-2:#f1e2bf;--text-3:#d8bf90;--text-4:#ab8b5c}}
{T}{{{toks(theme)};
--plate-brush:none;--plate-face:linear-gradient(var(--gm-2),var(--gm-2));--module-face:linear-gradient(var(--gm-1),var(--gm-1));--well-fill:linear-gradient(var(--gm-0),var(--gm-0));
--btn-face:linear-gradient(180deg,var(--gm-4) 0 60%,var(--gm-3) 60%);--btn-face-hi:linear-gradient(180deg,var(--gm-5) 0 60%,var(--gm-4) 60%);--key-face:linear-gradient(180deg,var(--gm-5) 0 60%,var(--gm-3) 60%);
--btn-primary-face:linear-gradient(180deg,var(--amber-hi) 0 50%,var(--amber) 50%);--btn-primary-hi:linear-gradient(180deg,#ffe6ac 0 50%,var(--amber-hi) 50%);--cap-active:linear-gradient(180deg,var(--amber-hi) 0 50%,var(--amber) 50%);--cap-ice:linear-gradient(180deg,var(--ice-hi) 0 50%,var(--ice) 50%);
--r-key:0;--t1:#fff6e0;--t2:#f1e2bf;--t3:#d8bf90;--t4:#ab8b5c;--cloth:#5c1216;--cloth-lo:#3f0b0f}}
{E} :is(.ui-bar,.ui-panel,.ui-banner,.ui-trk,.hud-dock__top,.hud-dock__body,.hud-tile,.hud-otile,.ui-btn,.ui-seg,.ui-tab,.hud-dock__findbtn,kbd,.ui-kbd,.spk){{border-radius:0}}
/* top bar: a heraldic cloth with a gold hem */
{E} .ui-bar{{background:{DR},linear-gradient(180deg,var(--cloth) 0 70%,var(--cloth-lo) 70%);box-shadow:inset 0 -2px 0 #b08642,0 2px 0 #120b08}}
/* panels: oak boards in a studded pixel frame */
{E} :is(.ui-panel,.ui-trk){{background:var(--gm-1);clip-path:{STEP};border-image:{FG} 8 / 8px stretch;border-style:solid}}
{E} #buildbar{{--hud-dk-r:0px;--hud-dk-rc:0px}}
{E} :is(.hud-dock__top,.hud-dock__body,#buildbar .hud-dock__grp--ops){{background-image:none;background-color:var(--gm-1);border-image:{FG} 8 / 8px stretch}}
{E} .ui-panel>.ui-panel__head{{background:{DR},var(--cloth-lo);box-shadow:inset 0 -2px 0 #7a5a2e}}
{E} .ui-panel__head :is(.ui-panel__title,h2,h3,b){{color:var(--amber-hi)}}
/* tiles and buttons: flat blocks with a lit top edge */
{E} :is(.hud-sum,.hud-otile,.ui-res__i,.hud-map__body){{background-image:linear-gradient(var(--gm-0),var(--gm-0))}}
{E} #buildbar.is-act-tab .hud-dock__body>.hud-dock__grp--ops{{border-image:none;background:none}}
{E} .ui-btn--ghost:not(.ui-bar .ui-btn):not(.is-active):not(.is-on){{background:var(--gm-3);clip-path:none;box-shadow:inset 0 0 0 1px var(--bezel)}}
{E} .ui-btn--ghost:not(.ui-bar .ui-btn):not(.is-active):not(.is-on):hover:not(:disabled){{background:var(--gm-5)}}
{E} :is(.hud-con,.hud-inb){{background-image:none;background-color:var(--gm-2)}}
'''
css+='/* titles and menus */\n'+'\n'.join(x+'{font-family:"DropKnights Blackletter","Barlow Condensed","Arial Narrow",sans-serif}' for x in BIG)+'\n'
open(OUT+'ui.css','w').write(css);print(len(css))
