import json,re,statistics as st
# Regenera site/data.json. Uso: python3 tools/build.py CARPETA
# CARPETA contiene: POE2_HTC (git clone https://github.com/Dboire9/POE2_HTC) y
# poe2-craft-assistant-prices/package (npm pack poe2-craft-assistant-prices, descomprimido).
import sys,os
X=os.path.join(sys.argv[1],''); P=X+'POE2_HTC/data/patches/1.0.0/'
M={x['id']:x for x in json.load(open(P+'mods.json'))['mods']}
B=json.load(open(P+'base_items.json'))['items']
PR=json.load(open(X+'poe2-craft-assistant-prices/package/prices.json'))
L=PR['leagues']['conquerors-of-wraeclast']
price={v[0]:v[2] for v in L['items'].values()}
KIND={'str':'Armadura','dex':'Evasión','int':'Escudo de energía','str_dex':'Armadura/Evasión','str_int':'Armadura/ES','dex_int':'Evasión/ES','str_dex_int':'Híbrido'}
NAME={'Amulets':'Amuleto','Belts':'Cinturón','Body_Armours':'Armadura de cuerpo','Boots':'Botas','Gloves':'Guantes','Helmets':'Casco','Bows':'Arco','Bucklers':'Broquel (Buckler)','Crest_Shields':'Escudo Crest (Armadura/ES)','Crossbows':'Ballesta','Daggers':'Daga','Foci':'Foco','OneHand_Maces':'Maza a una mano','OneHand_Swords':'Espada a una mano','Quarterstaves':'Bastón de combate (Quarterstaff)','Quivers':'Carcaj','Rings':'Anillo','Sceptres':'Cetro','Spears':'Lanza','Staves':'Báculo','Targes':'Targe (Armadura/Evasión)','Tower_Shields':'Escudo torre (Armadura)','TwoHand_Maces':'Maza a dos manos','TwoHand_Swords':'Espada a dos manos','Wands':'Varita'}
EL={'chaos':'caos','cold':'frío','fire':'fuego','lightning':'rayo','physical':'físico'}
WEAP={'Bows','Crossbows','Daggers','OneHand_Maces','OneHand_Swords','Quarterstaves','Quivers','Sceptres','Spears','Staves','TwoHand_Maces','TwoHand_Swords','Wands'}
JEW={'Amulets','Rings'}
CORR={'Delirium','Horror','Hysteria','Insanity','the Sanguar'}
mods=[];idx={}
def add(o):
    k=json.dumps(o,sort_keys=True)
    if k not in idx: idx[k]=len(mods); mods.append(o)
    return idx[k]
out=[];unk=0;miss=set()
for b in B:
    i=b['id']
    if i.startswith('Tablets'): continue
    root=next(r for r in sorted(NAME,key=len,reverse=True) if i==r or i.startswith(r+'_')); suf=i[len(root)+1:]
    lab=NAME[root]+(f' · {KIND.get(suf) or "implícito de "+EL[suf]}' if suf else '')
    grp='w' if root in WEAP else 'j' if root in JEW else 'a'
    n=b['pools']; allw=[]
    for s in('prefixes','suffixes'):
        for m in n['normal'][s]:
            w=[t['weight'] for t in M[m]['tiers']]
            if max(w)>1: allw+= [x for x in w if x>1]
    med=st.median(allw) if allw else 1000
    c=dict(id=i,n=lab,g=grp,bone='c' if root in JEW|{'Belts'} else 'w' if grp=='w' else 'a',b=b['bases'],p=[],s=[],d=[],e=[],x=[])
    def fam(m): return m.get('families') or [m['family']]
    for side,key in(('p','prefixes'),('s','suffixes')):
        for mid in n['normal'][key]:
            m=M[mid]; w=[t['weight'] for t in m['tiers']]; u=0
            if max(w)<=1: w=[med]*len(w); u=1; unk+=1
            elif m.get('weightsAssumed'): u=1
            c[side].append(add(dict(k=side,t=m['text'],f=fam(m),u=u,r=[[t['name'],t['ilvl'],w[j],t['ranges']] for j,t in enumerate(m['tiers'])])))
        for mid in n['desecrated'][key] if 'desecrated' in n else []:
            m=M[mid]; c['d'].append(add(dict(k=side,t=m['text'],f=fam(m),u=1,des=1,r=[[t['name'],t['ilvl'],t['weight'],t['ranges']] for t in m['tiers']])))
        for mid in n.get('essence',{}).get(key,[]):
            m=M[mid]; per=m['source']=='perfect_essence'
            for t in m['tiers']:
                nm=t['name']
                core=nm.replace('Perfect Essence of ','')
                if per and core in('the Abyss','the Breach'): continue
                if per and core in CORR: nm='Essence of '+core
                nm=nm.replace('Runefathers','Runefather\'s').replace('Runebinders','Runebinder\'s')
                if nm not in price: miss.add(nm)
                ff=fam(m)
                if ff==['DefencesPercent']:
                    ff=[f for q in n['normal']['prefixes'] if re.fullmatch(r'#% increased (Armour|Evasion|Energy Shield)[^\n]*',M[q]['text']) for f in fam(M[q])] or ff
                same=[q for q in n['normal'][key] if M[q]['text']==m['text']]
                if same and not any(set(fam(M[q]))&set(ff) for q in same): print('familia distinta',i,m['text'][:50],ff,fam(M[same[0]]))
                mi=add(dict(k=side,t=m['text'],f=ff,u=0,ess=1,r=[[nm,t['ilvl'],0,t['ranges']]]))
                (c['x'] if per else c['e']).append([nm,mi])
    out.append(c)
print('sin precio',miss,'sin peso',unk,'mods',len(mods),'clases',len(out))
for nm in miss: price[nm]=5
want=[k for k in price if re.search(r'^(Orb of|Greater Orb|Perfect Orb|Greater (Regal|Exalted|Chaos)|Perfect (Regal|Exalted|Chaos)|(Regal|Exalted|Chaos|Divine|Fracturing|Vaal) Orb)|Essence of|Alloy$|(Annulment|Erasure|Exaltation|Necromancy|Crystallisation|Whittling|Light)$|(Preserved|Ancient|Gnawed) (Jawbone|Rib|Collarbone)|(Iron|Hide|Gold)$',k) and 'Iron Rune' not in k and 'Helbrym' not in k]
D=dict(patch='1.0.1',liga=L['league'],precios=L['updatedAt'],divine=L['divine'],P={k:price[k] for k in sorted(want)},C=out,M=mods)
rows=json.dumps(D,ensure_ascii=False,separators=(',',':'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../site/data.json'),'w').write(rows); print(len(rows)); print(sorted(want))
