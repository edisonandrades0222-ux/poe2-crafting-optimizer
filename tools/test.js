// node tools/test.js — reglas, probabilidades publicadas, lectura de objetos y solver contra Monte Carlo
const fs=require('fs');globalThis.self=globalThis;require('../site/engine.js');require('../site/item.js');const F=Forge,D=JSON.parse(fs.readFileSync(__dirname+'/../site/data.json'));
let ok=0,ko=0;const t=(n,c,x='')=>{c?ok++:ko++;console.log((c?'ok   ':'FALLO ')+n,x)};
const cl=c=>D.C.find(x=>x.id===c),mod=(c,re)=>{const C=cl(c);return C.p.concat(C.s).find(mi=>re.test(D.M[mi].t))},tier=(mi,l)=>D.M[mi].r.findIndex(r=>r[1]===l);
const ms=mod('Boots_dex',/Movement Speed/),T=[{mi:ms,ti:tier(ms,82)}],X=F.context(D,'Boots_dex',82,T,D.P,1);
const M0=[/maximum Life/,/^#% increased Evasion Rating$/].map(r=>({mi:mod('Boots_dex',r),ti:0}));t('Prefijos de botas suman 44.000 (2ª fuente)',F.options(X,{r:2,m:[]},1,0)[1]===44000);
const pr=(mask,L)=>{const[c,W]=F.options(X,{r:2,m:M0},mask,L);const m=c.find(q=>q.mi===ms);return m.ts.find(q=>q[0]===T[0].ti)[1]/W};
const near=(a,b,e)=>Math.abs(a-b)<=e;
t('Sinistral ≈3,6%',near(pr(1,0),.036,.002),(pr(1,0)*100).toFixed(2));
t('Greater+Sinistral ≈7,7%',near(pr(1,35),.077,.004),(pr(1,35)*100).toFixed(2));
t('Perfect+Sinistral ≈14,3%',near(pr(1,50),.143,.008),(pr(1,50)*100).toFixed(2));
// invariantes por tiradas reales
let bad=0;const ops={};for(const c of D.C.filter((_,i)=>i%5===0)){const a=c.p[0],b=c.s[0],x=F.context(D,c.id,78,[{mi:a,ti:0},{mi:b,ti:0}],D.P,1);for(let k=0;k<60;k++){let it={r:0,m:[]};for(let j=0;j<25;j++){const s=F.abstract(x,it);if(!s)break;const A=F.actions(x,s).filter(q=>q.op!=='reset');if(!A.length)break;const q=A[Math.floor(Math.random()*A.length)],pre=it;it=F.apply(x,it,q,Math.random);ops[q.op]=1;
 const free=pre.m.some(m=>!m.fr&&(F.mside(x,m)&(q.side||3)));const p=it.m.filter(m=>F.mside(x,m)===1).length,u=it.m.length-p,cap=it.r===2?3:it.r;const fam=it.m.flatMap(m=>x.fams(m.mi));
 if(p>cap||u>cap||new Set(fam).size!==fam.length||it.m.filter(m=>m.cr).length>1||it.m.filter(m=>m.de).length>1)bad++;
 if(pre.m.filter(m=>m.fr).some(m=>!it.m.includes(m)))bad++;
 if(it.m.some(m=>D.M[m.mi].r[m.ti][1]>78))bad++;
 if(q.op==='chaos'&&pre.m.length!==it.m.length)bad++;
 if(q.op==='annul'&&free&&pre.m.length-1!==it.m.length)bad++;
 if(q.op==='trans'&&it.m.length!==1||q.op==='alch'&&it.m.length!==4)bad++;}}}
t('Límites 3/3, familias únicas, 1 crafteado, 1 profanado, fracturados intactos',bad===0,bad+' errores; '+Object.keys(ops).join(','));
const txt=`Item Class: Boots
Rarity: Rare
Doom Track
Stacked Sabatons
--------
Armour: 300
--------
Requires: Level 70
--------
Item Level: 82
--------
{ Prefix Modifier "Cheetah's" (Tier: 2) — Speed }
30% increased Movement Speed
{ Prefix Modifier "Robust" (Tier: 3) — Life }
+92(85-99) to maximum Life
{ Fractured Suffix Modifier "of the Kiln" (Tier: 5) — Elemental, Fire, Resistance }
+23(21-25)% to Fire Resistance
`;
const base=cl('Boots_str').b[5];const p1=ItemText.parse(D,txt.replace('Stacked Sabatons',base));
t('Leer Ctrl+Alt+C',!p1.error&&p1.cls==='Boots_str'&&p1.item.m.length===3&&p1.item.m.every(m=>m.mi!=null)&&p1.item.m[2].fr===1&&D.M[p1.item.m[0].mi].r[p1.item.m[0].ti][1]===65,JSON.stringify(p1.item||p1.error));
const p2=ItemText.parse(D,`Item Class: Boots\nRarity: Rare\nX\n${base}\n--------\nItem Level: 80\n--------\n30% increased Movement Speed\n+92 to maximum Life\n+23% to Fire Resistance (fractured)\n+12% to Chaos Resistance\n`);
t('Leer Ctrl+C simple',p2.item.m.length===4&&p2.item.m.every(m=>m.mi!=null),JSON.stringify(p2.warn));
t('Aviso cliente en español',/español/.test(ItemText.parse(D,'Clase de objeto: Botas\nRareza: Raro').error));
// ida y vuelta de TODOS los mods
let mm=0,tot=0;const ex=new Set();for(const c of D.C)for(const mi of c.p.concat(c.s,c.d))D.M[mi].r.forEach((r,ti)=>{let i=0;const s=D.M[mi].t.replace(/#/g,()=>{const q=r[3][i++];return q?q[0]:1});const g=ItemText.match(D,c,s.split('\n').map(l=>l.replace(/^\+(-)/,'$1')),D.M[mi].k,r[0]);tot++;if(!g||D.M[g.mi].t!==D.M[mi].t||g.ti!==ti){mm++;ex.add(c.id+':'+D.M[mi].t.replace(/\n/g,'/')+' '+r[0])}});
t('Reconocer cada mod y tier',mm/tot<.01,`${tot-mm}/${tot} `+[...ex].slice(0,6).join(' | '));
for(const[c,il,ts]of[['Boots_str',75,[[/Movement Speed/,46],[/Fire Res/,36]]],['Gloves_dex',70,[[/Attack Speed/,37],[/maximum Life/,33]]],['Bows',70,[[/^#% increased Physical Damage$/,16],[/Attack Speed/,22]]]]){
 const tg=ts.map(([re,l])=>{const mi=mod(c,re);let ti=0;D.M[mi].r.forEach((r,i)=>{if(r[1]<=l)ti=i});return{mi,ti}});const x=F.context(D,c,il,tg,D.P,5),s=F.plan(x),m=F.simulate(x,s,null,4000,60000);t('Solver = Monte Carlo '+c,Math.abs(s.scratch/m.mean-1)<.08,s.scratch.toFixed(1)+' vs '+m.mean.toFixed(1))}
// todas las clases resuelven
let f=0;for(const c of D.C){const w=m=>D.M[m].r.some(r=>r[2]>1&&r[1]<=60);const x=F.context(D,c.id,82,[{mi:c.p.find(w),ti:0},{mi:c.s.find(w),ti:0}],D.P,1);const s=F.plan(x);if(s.error||!(s.scratch>0)){f++;console.log(c.id,s.error)}}t('Las 55 clases dan plan',f===0);
require('../site/worker.js');
{const c=cl('Rings'),fd=D.M[c.p.find(i=>/increased Fire Damage/.test(D.M[i].t))],lr=D.M[c.s.find(i=>/^# Life Regen/.test(D.M[i].t))];t('Cambios del 1.0.1 en anillos',fd.r[0][3][0].join()==='12,14'&&fd.r[3][3][0].join()==='24,28'&&lr.r[0][2]===800);
 const o=ItemText.parse(D,`Item Class: Rings\nRarity: Rare\nX\nRuby Ring\n--------\nItem Level: 80\n--------\n9% increased Fire Damage\n`);t('Leer un anillo anterior al 1.0.1',o.item.m[0].mi!=null&&o.item.m[0].ti===0)}
{const c=cl('Boots_str'),f=(re,l)=>{const mi=mod('Boots_str',re);let ti=0;D.M[mi].r.forEach((r,i)=>{if(r[1]<=l)ti=i});return{mi,ti}},q={cls:c.id,ilvl:75,targets:[f(/Movement Speed/,75),f(/maximum Life/,75)],prices:D.P,base:1,ban:[],click:.2,item:{r:0,m:[]}};let R={};const post=m=>Object.assign(R,m);Brain.handle({data:D});
 Brain.handle({...q,id:1,runs:1500,ms:4000,sync:1},post);const s=R.step,sum=s.after.reduce((a,x)=>a+x.p,0);t('El plan por adelantado cubre todos los casos',Math.abs(sum-1)<1e-6,s.after.map(x=>x.gain+':'+x.next.op+' '+x.p.toFixed(2)).join(' | '));
 R={};Brain.handle({...q,id:2,fit:1,budget:30},post);t('Ajuste al presupuesto',R.fit.ok&&R.fit.v<=30&&R.fit.ti.some((x,i)=>x>0),JSON.stringify(R.fit))}
require('../site/es.js');
{const f=new Set();for(const c of D.C)for(const i of c.p.concat(c.s))if(!Es.name(D.M[i].t))f.add(D.M[i].t);t('Todos los mods normales tienen nombre en español',f.size===0,[...f].join(' | '))}
{const x=F.context(D,'Boots_dex',82,T,D.P,1),s=F.abstract(x,{r:2,m:[{mi:null,side:2}],c:1,d:1,g:1});t('Objeto marcado a mano conserva sus límites',s.c===1&&s.d===1&&s.g===1&&s.fs===1)}
console.log(ok,'ok',ko,'fallos');process.exit(ko?1:0);
