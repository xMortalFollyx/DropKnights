# Ship's crew as squires: the knights' mail and red cross, but open faces, short tabards and no great helm.
import json
def p(op,c,size,at,rot=None,mat=None):
    d={'op':op}
    if mat: d['mat']=mat
    else: d['color']=c
    d['size']=[round(v,4) for v in size]; d['at']=[round(v,4) for v in at]
    if rot: d['rot']=[round(v,4) for v in rot]
    return d
ML='#7b848d';MD='#5b6066';ST='#aab2ba';DY='#fefefe';WH='#f1ece0';RD='#a81219';LE='#4d3a2e';LD='#2c2420';BR='#a98548';BT='#4a3423';HO='#6a5a48';EY='#1b1614'
eyes=[p('box',EY,(.026,.016,.014),(x,.684,.146)) for x in(-.036,.036)]
face=[p('ball',None,(.108,.118,.070),(0,.662,.084),None,'skin'),p('box',None,(.026,.040,.026),(0,.660,.158),None,'skin')]+eyes
coif=[p('ball',ML,(.146,.158,.148),(0,.680,-.024)),p('cyl',ML,(.150,.080,.140),(0,.585,-.010))]
def cross(z,y,s,c=RD,back=False):
    q=-1 if back else 1
    return [p('box',c,(.050*s,.210*s,.014),(0,y,z*q)),p('box',c,(.210*s,.050*s,.014),(0,y+.018*s,z*q)),
            p('box',c,(.086*s,.030*s,.015),(0,y+.095*s,z*q)),p('box',c,(.086*s,.030*s,.015),(0,y-.095*s,z*q)),
            p('box',c,(.030*s,.086*s,.015),(.095*s,y+.018*s,z*q)),p('box',c,(.030*s,.086*s,.015),(-.095*s,y+.018*s,z*q))]
mail=[p('box',ML,(.425,.40,.300),(0,.300,.004)),p('ball',ML,(.120,.112,.132),(-.255,.455,0)),p('ball',ML,(.120,.112,.132),(.255,.455,0)),
      p('cyl',ML,(.225,.14,.182),(0,.050,.004)),p('frus',MD,(.262,.20,.222),(0,-.100,.004)),p('cyl',MD,(.128,.050,.122),(0,.520,.002))]
belt=[p('cyl',LE,(.236,.044,.196),(0,.072,.004)),p('box',BR,(.056,.052,.016),(0,.072,.203))]
tool=mail+[p('box',DY,(.300,.40,.345),(0,.330,.004)),p('box',DY,(.270,.335,.016),(0,-.075,.214),(-.10,0,0)),p('box',DY,(.270,.335,.016),(0,-.075,-.206),(.10,0,0)),
      p('box',RD,(.274,.026,.018),(0,-.232,.231),(-.10,0,0)),p('box',RD,(.274,.026,.018),(0,-.232,-.223),(.10,0,0))]+belt+cross(.180,.330,1)+cross(.172,.330,1.1,back=True)+[
      p('box',LE,(.090,.110,.070),(-.215,.000,.085)),p('box',LD,(.028,.230,.036),(.243,-.040,.030),(.18,0,.10)),p('box',BR,(.030,.018,.092),(.236,.082,.044))]
cape=[p('box',RD,(.440,.44,.030),(0,.270,-.196),(.10,0,0)),p('box',RD,(.500,.34,.028),(0,-.100,-.236),(.10,0,0)),p('box',RD,(.500,.040,.250),(0,.512,-.075)),p('box',BR,(.044,.044,.020),(-.110,.500,.182)),p('box',BR,(.044,.044,.020),(.110,.500,.182)),p('box',BR,(.200,.014,.014),(0,.498,.186))]
plain=mail+[p('box',WH,(.330,.42,.345),(0,.320,.004)),p('box',WH,(.310,.42,.018),(0,-.115,.222),(-.10,0,0)),p('box',RD,(.314,.028,.020),(0,-.314,.243),(-.10,0,0))]+belt+cross(.182,.325,1.25)+cape+[
      p('box',WH,(.050,.200,.010),(0,.250,-.222),(.10,0,0)),p('box',WH,(.200,.050,.010),(0,.270,-.220),(.10,0,0))]
heads={
 'cap':coif+face+[p('dome',ST,(.158,.140,.162),(0,.708,-.020)),p('cyl',MD,(.161,.022,.165),(0,.712,-.020)),p('box',MD,(.022,.105,.020),(0,.700,.146)),p('ball',ST,(.022,.022,.022),(0,.850,-.020))],
 'hair':[p('ball',None,(.112,.128,.132),(0,.668,.022),None,'skin'),p('box',None,(.026,.040,.026),(0,.650,.158),None,'skin')]+[dict(e,at=[e['at'][0],e['at'][1],.152]) for e in eyes]+
        [p('ball','#5a3d25',(.134,.112,.136),(0,.735,-.018)),p('box','#5a3d25',(.232,.130,.080),(0,.650,-.088)),p('box','#5a3d25',(.200,.036,.030),(0,.748,.106)),p('cyl',ML,(.176,.070,.160),(0,.560,-.020)),p('ball',ML,(.120,.070,.080),(0,.560,-.120))],
 'beard':coif+face+[p('box','#6b5136',(.120,.070,.040),(0,.592,.132)),p('cyl',ST,(.246,.018,.252),(0,.748,-.010)),p('dome',ST,(.152,.128,.156),(0,.752,-.012)),p('cyl',LE,(.156,.020,.160),(0,.764,-.012))]}
leg=[p('cyl',MD,(.112,.40,.120),(0,-.200,.004)),p('cyl',LE,(.108,.26,.114),(0,-.540,.002)),p('ball',ST,(.088,.072,.060),(0,-.415,.080)),
     p('box',BT,(.136,.105,.235),(0,-.768,.038)),p('cyl',BT,(.120,.050,.126),(0,-.690,.002)),p('cyl',LD,(.114,.022,.120),(0,-.600,.002))]
paint={'cloth':ML,'legs':MD,'vest':ML,'belt':LE,'boots':BT,'eyes':EY,'marks':ML}
row=lambda k,h,t:{'label':'Squire: '+k,'scale':1.0,'whole':True,'squad':['militia'],'paint':paint,'heads':[h],'torso':t,'leg':leg}
rows={'tool':row('hand',heads['cap'],tool),'plain':row('officer',heads['cap'],plain),'cap':row('cap',heads['cap'],[]),'hair':row('bareheaded',heads['hair'],[]),'beard':row('kettle hat',heads['beard'],[])}
for k,r in rows.items():
    q=r['heads'][0]+r['torso']+r['leg']; assert len(q)<=90,(k,len(q)); assert len({a.get('color') for a in q})<=17
json.dump({'//':"The ship's crew. squires.js puts these on the mothership's figures only. It is not in data/ because the game would hand them to anyone.",'dye':DY,'rows':rows},open('dropknights.mod/squires.json','w'),indent=1)
print({k:len(r['heads'][0])+len(r['torso'])+len(leg) for k,r in rows.items()})
