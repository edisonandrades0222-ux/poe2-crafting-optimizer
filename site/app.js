// Interfaz: tres pasos (pieza, objetivo, craftear), ayuda y opciones avanzadas.
{
const $=i=>document.getElementById(i),h=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='poe2-forja-2',OLD='poe2-forja-1';
let D,S,W,fitOn=false,pip=null,seq=0,res={},timer,past=[];
const ES={vida:'life',mana:'mana',fuego:'fire',frio:'cold',rayo:'lightning',caos:'chaos',resistencia:'resistance',velocidad:'speed',movimiento:'movement',ataque:'attack',lanzamiento:'cast',critico:'critical',dano:'damage',fisico:'physical',armadura:'armour',evasion:'evasion',escudo:'energy shield',energia:'energy',fuerza:'strength',destreza:'dexterity',inteligencia:'intelligence',espiritu:'spirit',rareza:'rarity',nivel:'level',hechizo:'spell',hechizos:'spell',proyectil:'projectile',precision:'accuracy',regeneracion:'regeneration',atributos:'attributes',esbirros:'minion',aturdimiento:'stun',congelacion:'freeze',maldicion:'curse',habilidades:'skills'};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const C=()=>D.C.find(c=>c.id===S.cls),price=n=>S.pr[n]??D.P[n];
const fmt=v=>v==null||!isFinite(v)?'–':S.unit==='div'?(v/D.P['Divine Orb']).toFixed(v/D.P['Divine Orb']<10?2:0).replace('.',',')+' div':(Math.abs(v)<10?v.toFixed(1).replace('.',','):Math.round(v).toLocaleString('es-CL'))+' ex';
const pct=p=>p<=0?'0 %':p<.001?'<0,1 %':(p*100).toFixed(p<.1?1:0).replace('.',',')+' %';
const fill=(m,ti)=>{let i=0;const r=m.r[ti][3];return m.t.replace(/#/g,()=>{let q=r[i++];if(q&&q[0]<0&&/reduced/.test(m.t))q=q.map(Math.abs).sort((a,b)=>a-b);return q?(q[0]===q[1]?q[0]:q[0]+'–'+q[1]):'#'}).replace(/\n/g,' / ')};
const T=(m,ti)=>m.ess||m.des?'':'T'+(m.r.length-ti);
// Lo guardado usa el texto del mod, no su posición, para que siga valiendo tras un parche
const kind=m=>m.ess?1:m.des?2:0;
const pack=()=>{const f=x=>x.mi==null?x:{...x,mi:undefined,ti:undefined,id:[D.M[x.mi].t,D.M[x.mi].k,kind(D.M[x.mi]),D.M[x.mi].r[x.ti][0]]};return {...S,pick:{},tg:S.tg.map(f),item:{...S.item,m:S.item.m.map(f)}}};
const unpack=(o,old)=>{const c=D.C.find(q=>q.id===o.cls);if(!c)return null;const all=c.p.concat(c.s,c.d,c.x.map(x=>x[1]),c.e.map(x=>x[1]));
 const f=x=>{let id=x.id;if(old&&x.mi!=null){const m=old[x.mi];id=m&&[m[0],m[1],m[2],m[3][x.ti]]}if(!id)return x.mi==null&&x.raw?x:null;const mi=all.find(i=>{const m=D.M[i];return m.t===id[0]&&m.k===id[1]&&kind(m)===id[2]&&m.r.some(r=>r[0]===id[3])});if(mi==null)return null;const y={...x,mi,ti:D.M[mi].r.findIndex(r=>r[0]===id[3])};delete y.id;return y};
 return {...o,pick:{},tg:o.tg.map(f).filter(Boolean),item:{...o.item,m:o.item.m.map(f).filter(Boolean)}}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(pack()))}catch(e){}};
const find=(c,t,l)=>{const mi=c.p.concat(c.s).find(i=>D.M[i].t===t);let ti=0;D.M[mi].r.forEach((r,i)=>{if(r[1]<=l)ti=i});return{mi,ti}};
const push=()=>{past.push(JSON.stringify([S.cls,S.name,S.ilvl,S.item,S.spent,S.ns]));if(past.length>60)past.shift()};
const wants=x=>x.mi!=null&&S.tg.some(t=>t.mi===x.mi?x.ti>=t.ti:D.M[x.mi].ess&&D.M[x.mi].t===D.M[t.mi].t&&D.M[x.mi].r[0][3][0]&&D.M[x.mi].r[0][3][0][0]>=(D.M[t.mi].r[t.ti][3][0]||[0])[0]);

function check(){const M=S.tg.map(t=>D.M[t.mi]),n=k=>M.filter(m=>m.k===k).length;
 if(!M.length)return 'Elige al menos una cosa que quieras.';if(n('p')>3||n('s')>3)return 'Un objeto raro admite como máximo 3 prefijos y 3 sufijos.';
 if(M.filter(m=>m.ess).length>1)return 'Solo cabe un mod crafteado (esencia o aleación) por objeto.';if(M.filter(m=>m.des).length>1)return 'Solo cabe un mod profanado por objeto.';
 const f=M.flatMap(m=>m.f);if(new Set(f).size!==f.length)return 'Dos de los mods son de la misma familia y no pueden convivir.';
 const b=S.tg.find(t=>D.M[t.mi].r[t.ti][1]>S.ilvl);if(b)return `${nom(D.M[b.mi])} ${Es.value(D.M[b.mi],b.ti,1)} necesita un objeto de nivel ${D.M[b.mi].r[b.ti][1]} y el tuyo es ${S.ilvl}. Baja el valor o cambia de base.`;return ''}
function drawP(){const c=C(),need=new Set([...c.e,...c.x].map(x=>x[0])),bone={w:'Jawbone',a:'Rib',c:'Collarbone'}[c.bone],g={w:/Iron$/,a:/Hide$/,j:/Gold$/}[c.g];
 const L=Object.keys(D.P).filter(n=>/Essence|Alloy/.test(n)?need.has(n):/bone$|Rib$/.test(n)?n.endsWith(bone)&&!/^Gnawed/.test(n):/ (Iron|Hide|Gold)$/.test(n)?g.test(n):/^Omen/.test(n)?!/Whittling|Light|Catalysing/.test(n):!/Divine|Chance|Extraction|Vaal|Fracturing/.test(n));
 $('pr').innerHTML=L.map((n,i)=>`<div class="mr"><label for="p${i}">${h(n)}</label><div class="row"><input id="p${i}" data-p="${h(n)}" type="number" min="0" step="any" inputmode="decimal" value="${price(n)}" style="width:110px"><button data-ban="${h(n)}" aria-pressed="${S.ban.includes(n)}">${S.ban.includes(n)?'Excluida':'Usar'}</button></div></div>`).join('');
 $('pm').textContent=`Precios de la liga del ${new Date(D.precios).toLocaleString('es-CL',{dateStyle:'medium',timeStyle:'short'})}; 1 Divine = ${Math.round(D.divine)} ex. ${D.auto?'Se actualizan solos varias veces al día.':'No se actualizan solos: corrige los que uses mucho.'}`+(S.ban.length?` Excluyes ${S.ban.length}.`:'')}

const NAME=a=>a.op==='reset'?'Empieza con una base nueva':a.use.filter(u=>!/^Omen/.test(u[0])).map(([n,k])=>(k>1?k+' × ':'')+n).join(' + ')+(a.use.some(u=>/^Omen/.test(u[0]))?' con '+a.use.filter(u=>/^Omen/.test(u[0])).map(u=>u[0]).join(' y '):'');
const SD={1:'prefijos',2:'sufijos'};
// ---- textos ----
const nom=m=>Es.name(m.t)||m.t.replace(/#/g,'X').replace(/\n/g,' / ');
const eng=m=>m.t.replace(/\+?#%? ?/g,'').replace(/^(increased|reduced|to) /,'').replace(/\n.*/,'').trim();
const lab=x=>x.mi==null?x.raw:nom(D.M[x.mi])+' '+Es.value(D.M[x.mi],x.ti);
const uno=p=>p>=.995?'Siempre':p<=0?'Nunca':p<.45?'1 de cada '+Math.round(1/p).toLocaleString('es-CL'):Math.round(p*100)+' de cada 100';
const IC={plus:'M12 5v14M5 12h14',swap:'M4 9h13l-3-3M20 15H7l3 3',minus:'M5 12h14',star:'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9z',box:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',hammer:'M14 6l4 4M11 9l4 4-8 8-4-4zM12 4l3-1 6 6-1 3z',eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',up:'M12 19V6M6 11l6-6 6 6',ok:'M5 13l4 4L19 7',
 Helmets:'M4 19v-6a8 8 0 0116 0v6h-5v-5H9v5zM12 5v5',Body_Armours:'M8 3L4 6l1 6h1v8h12v-8h1l1-6-4-3c-1 2-7 2-8 0z',Gloves:'M8 20v-6l-3-4 1.5-1L9 11V4.5a1.2 1.2 0 012.4 0V10 3.7a1.2 1.2 0 012.4 0V10 5a1.2 1.2 0 012.4 0v9l-1 6z',Boots:'M8 3h6v9l5 3c1 .6 1 2 1 5H8zM8 16h5',Belts:'M2 9h20v6H2zM9 7.5h6v9H9zM12 12h4',Rings:'M12 9a6 6 0 100 12 6 6 0 000-12zM9 5l3-3 3 3-3 4z',Amulets:'M5 3c0 7 3 10 7 10s7-3 7-10M12 13l3 3.5-3 4.5-3-4.5z',
 shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',Foci:'M12 4a5 5 0 100 10 5 5 0 000-10zM12 14v7M8 21h8',Quivers:'M7 8h8l-2 13H9zM8 8L6 3M11 8V2M14 8l2-5',Bows:'M7 3c9 3 9 15 0 18M7 3v18M3 12h16M16 9l3 3-3 3',Crossbows:'M12 4v17M4 9c3-4 13-4 16 0M4 9l8 5 8-5',sword:'M19 3l-1 5L9 17l-2-2 9-9zM5 13l6 6M8 16l-4 4',mace:'M14 3l7 7-4 4-7-7zM11 10L4 17l3 3 7-7',staff:'M6 21L16 9M17 4a3 3 0 100 6 3 3 0 000-6z',spear:'M4 20L16 8M14 5l6-1-1 6-3 1z'};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const OP={trans:['up','#8ab8ff'],aug:['plus','#8ab8ff'],regal:['up','#ffe27a'],alch:['up','#ffe27a'],exalt:['plus','#e0b95c'],exalt2:['plus','#e0b95c'],chaos:['swap','#e79a5b'],annul:['minus','#c4cbd8'],ess:['star','#d49bff'],pess:['star','#d49bff'],bone:['eye','#8fdc6a'],forge:['hammer','#ff9d6b'],reset:['box','#d9dee8'],done:['ok','#5fd6a0']};
const orb=(op,s='')=>`<span class="orb ${s}" style="--c:${OP[op][1]}">${ic(OP[op][0])}</span>`;
const USE='Clic derecho en el orbe y luego clic en tu objeto. ';
/** Qué hace el paso, contado para alguien que nunca ha crafteado. */
function how(a){const om=a.use.filter(u=>/^Omen/.test(u[0])).map(u=>u[0]),lado=a.side===1?' de tipo Prefix':a.side===2?' de tipo Suffix':'';
 return (om.length?`Primero activa ${om.join(' y ')} con clic derecho en tu inventario. `:'')+({
 reset:'Deja este objeto: arreglarlo cuesta más que empezar otra vez. Véndelo o guárdalo y toma otra base blanca igual.',
 trans:USE+'El objeto blanco pasa a azul (mágico) y recibe 1 mod al azar.',aug:USE+'El objeto azul recibe su segundo mod al azar.',regal:USE+'El objeto azul pasa a amarillo (raro), conserva lo que tiene y gana 1 mod al azar.',alch:USE+'El objeto blanco pasa a amarillo (raro) con 4 mods al azar.',
 exalt:USE+`Agrega 1 mod al azar${lado}. No quita nada.`,exalt2:USE+`Agrega 2 mods al azar${lado}. No quita nada.`,annul:USE+`Quita 1 mod al azar${lado}. Puede quitar uno bueno.`,chaos:USE+`Quita 1 mod al azar${lado} y pone otro al azar. Puede quitar uno bueno.`,
 ess:'Clic derecho en la esencia y luego clic en tu objeto. Pasa a amarillo (raro) con el mod que buscas garantizado.',pess:'Clic derecho en la esencia y luego clic en tu objeto. Pone el mod que buscas, pero quita otro al azar.',
 bone:'Clic derecho en el hueso y luego clic en tu objeto. Agrega un mod oculto. Llévalo al Well of Souls: te dará 3 opciones. Elige una de tu lista; si no hay, la que menos estorbe.',
 forge:`Usa el material sobre cada mod malo${lado} para marcarlo y después reforja en el Reforging Bench. Solo se puede una vez y lo que salga queda fijo para siempre.`}[a.op]||'')}
const gname=i=>{const t=S.tg[i],m=t&&D.M[t.mi];return m?`${h(nom(m))} <small>${h(Es.value(m,t.ti,1))}${t.ti<m.r.length-1?' o más':''} · ${h(eng(m))}</small>`:''};
const gshort=i=>S.tg[i]?h(nom(D.M[S.tg[i].mi])):'';
/** Filas «salió esto → haz esto», juntando las que llevan al mismo paso. */
function outs(){const L=[];for(const x of res.step.after||[]){const k=x.gain.length&&!x.lose.length?'g':x.lose.length?'l':'o',y=L.find(z=>z.k===k&&z.act===x.act&&(k==='o'||x.gain.length===1&&z.one));if(y){y.p+=x.p;y.sts.push(...x.sts)}else L.push({k,act:x.act,p:x.p,sts:[...x.sts],next:x.next,one:x.gain.length===1})}return L}
const what=(s,L)=>{const a=s.gain.map(gname);s.lose.forEach(i=>a.push(`<span class="bad">Se fue ${gshort(i)}</span>`));s.low.forEach(i=>a.push(`${gshort(i)} con valor bajo <small>${h(eng(D.M[S.tg[i].mi]))}</small>`));if(!a.length||s.side&&!s.gain.length&&!s.low.length)a.push(s.side===1?'Otro mod <small>tipo Prefix</small>':s.side===2?'Otro mod <small>tipo Suffix</small>':s.side===3?'Otros dos mods':'Nada útil');return a.join(' y ')};
let solving=false,openRow=-1,undo=null;
function outHTML(){const L=outs();if(!L.length)return '';
 return `<div class="outs"><h3>¿Qué te salió? Tócalo y te digo cómo seguir</h3>${L.map((x,i)=>{const n=x.sts.length,t=x.k==='g'?(n===1?what(x.sts[0]):x.one?'Algo de tu lista':'Varias cosas de tu lista'):x.k==='l'?(n===1?what(x.sts[0]):'Perdí algo bueno'):n===1?what(x.sts[0]):L.filter(z=>z.k==='o').length>1?cap([...new Set(x.sts.map(s=>s.low.length?'algo de tu lista con valor bajo':s.side===1?'otro mod (Prefix)':s.side===2?'otro mod (Suffix)':'otra cosa'))].slice(0,3).join(' o ')):'Otra cosa';
  return `<div class="out ${x.k}"><button data-out="${i}" ${n>1?`aria-expanded="${openRow===i}"`:''}>${ic(x.k==='g'?'ok':x.k==='l'?'minus':'swap')}<span><b>${t}</b><small class="mut">${uno(x.p)}</small></span><span class="nx"><small class="mut">después</small>${x.next.op==='done'?'<b class="ok">¡Terminado!</b>':`<b>${h(NAME(x.next))}</b>`}</span></button>${openRow===i&&n>1?(n>9?'<p class="sm">Aquí hay muchas combinaciones. Copia el objeto en el juego y pulsa «Leer objeto copiado».</p>':`<div class="pick"><span class="sm mut">¿Cuál exactamente?</span>${x.sts.map((s,j)=>`<button data-out="${i}" data-sub="${j}">${what(s)}</button>`).join('')}</div>`):''}</div>`}).join('')}
  ${L.some(x=>x.sts.some(s=>s.side&&!s.gain.length))?'<p class="sm mut">¿Prefix o Suffix? En el juego, mantén Alt con el cursor sobre el objeto.</p>':''}</div>`}
/** Aplica a mano el resultado elegido. */
function take(i,j){const x=outs()[i];if(!x)return;if(x.sts.length>1&&j==null){openRow=openRow===i?-1:i;drawR();return}
 const s=x.sts[j||0],n=s.st,a=res.step.best,old=S.item;push();S.spent=(S.spent||0)+a.cost;S.ns=(S.ns||0)+1;openRow=-1;S.last='';S.log='';
 if(!n){S.item={r:0,m:[]};note('Ese objeto quedó inservible para tu objetivo. Empieza con otra base.');all();return}
 const m=[],used=new Set(),rem=['annul','chaos','pess','forge'].includes(a.op)||old.m.length>=6;
 n.t.forEach((v,k)=>{const t=S.tg[k];if(!v)return;const o=v===2&&old.m.find(q=>!used.has(q)&&q.mi===t.mi&&q.ti>=t.ti);if(o){used.add(o);m.push(o)}else m.push({mi:t.mi,ti:v===2?t.ti:Math.max(0,t.ti-1),...(v===2&&s.gain.includes(k)&&(a.op==='ess'||a.op==='pess')?{cr:1}:{})})});
 [[1,n.fp,n.lp],[2,n.fs,n.ls]].forEach(([sd,f,l])=>{const pre=rem?[]:old.m.filter(q=>!used.has(q)&&!q.fr&&!wants(q)&&(q.mi==null?q.side:D.M[q.mi].k==='p'?1:2)===sd&&!m.some(z=>z.mi!=null&&z.mi===q.mi)).slice(0,f);m.push(...pre);for(let q=pre.length;q<f;q++)m.push({mi:null,side:sd,raw:'Otro mod'});for(let q=0;q<l;q++)m.push({mi:null,side:sd,raw:'Otro mod',fr:1})});
 S.item={r:n.r,m,c:n.c,d:n.d,g:n.g};note('Anotado.');all()}
// ---- dibujo ----
const SLOT=[['Protección',['Helmets','Body_Armours','Gloves','Boots','Belts']],['Joyas',['Rings','Amulets']],['Mano izquierda',['Tower_Shields','Targes','Crest_Shields','Bucklers','Foci','Quivers']],['Armas',['Bows','Crossbows','Wands','Staves','Sceptres','Quarterstaves','Spears','Daggers','OneHand_Swords','TwoHand_Swords','OneHand_Maces','TwoHand_Maces']]];
const SN={Helmets:'Casco',Body_Armours:'Armadura',Gloves:'Guantes',Boots:'Botas',Belts:'Cinturón',Rings:'Anillo',Amulets:'Amuleto',Tower_Shields:'Escudo torre',Targes:'Targe',Crest_Shields:'Escudo Crest',Bucklers:'Broquel',Foci:'Foco',Quivers:'Carcaj',Bows:'Arco',Crossbows:'Ballesta',Wands:'Varita',Staves:'Báculo',Sceptres:'Cetro',Quarterstaves:'Bastón de combate',Spears:'Lanza',Daggers:'Daga',OneHand_Swords:'Espada, 1 mano',TwoHand_Swords:'Espada, 2 manos',OneHand_Maces:'Maza, 1 mano',TwoHand_Maces:'Maza, 2 manos'};
const SI={Tower_Shields:'shield',Targes:'shield',Crest_Shields:'shield',Bucklers:'shield',Wands:'staff',Staves:'staff',Sceptres:'mace',Quarterstaves:'staff',Spears:'spear',Daggers:'sword',OneHand_Swords:'sword',TwoHand_Swords:'sword',OneHand_Maces:'mace',TwoHand_Maces:'mace'};
const KN={str:['Armadura','Armour'],dex:['Evasión','Evasion'],int:['Escudo de energía','Energy Shield'],str_dex:['Armadura y evasión','Armour + Evasion'],str_int:['Armadura y escudo','Armour + Energy Shield'],dex_int:['Evasión y escudo','Evasion + Energy Shield'],'':['Normal','sin elemento fijo'],chaos:['De caos','Chaos'],cold:['De frío','Cold'],fire:['De fuego','Fire'],lightning:['De rayo','Lightning'],physical:['Física','Physical']};
const root=id=>Object.keys(SN).sort((a,b)=>b.length-a.length).find(r=>id===r||id.startsWith(r+'_')),suf=id=>id.slice(root(id).length+1);
const piece=()=>{const r=root(S.cls),n=D.C.filter(c=>root(c.id)===r).length;return SN[r]+(n>1&&KN[suf(S.cls)]&&suf(S.cls)?`, ${low1(KN[suf(S.cls)][0])}`:'')},low1=s=>s[0].toLowerCase()+s.slice(1);
const cap=t=>t&&t[0].toUpperCase()+t.slice(1);
function drawPiece(){const r=root(S.cls);
 $('slots').innerHTML=SLOT.map(([t,L])=>`<div><h3>${t}</h3><div class="tiles">${L.map(x=>`<button data-slot="${x}" aria-pressed="${x===r}">${ic(SI[x]||x)}<span>${SN[x]}</span></button>`).join('')}</div></div>`).join('');
 const V=D.C.filter(c=>root(c.id)===r);$('kinds').hidden=V.length<2;$('kq').textContent=/Wands|Staves/.test(r)?'¿Tiene un elemento propio?':'¿Qué defensa da?';
 $('kl').innerHTML=V.map(c=>`<button data-cls="${c.id}" aria-pressed="${c.id===S.cls}"><b>${KN[suf(c.id)][0]}</b><small class="mut">${KN[suf(c.id)][1]}</small></button>`).join('');
 $('ilvl').value=S.ilvl;$('base').value=S.base}
function drawItem(){const I=S.item,capn=I.r===2?3:I.r,sl=(k,n)=>{const L=I.m.map((x,i)=>[x,i]).filter(([x])=>(x.mi==null?(x.side===1?'p':'s'):D.M[x.mi].k)===k);
  return L.map(([x,i])=>`<div class="sl ${wants(x)?'w':''}"><span>${wants(x)?ic('ok'):''}${h(lab(x))}<small class="mut">${n}${x.mi!=null?' · '+h(eng(D.M[x.mi])):''}${x.fr?' · fijo':''}${x.de?' · de hueso':''}</small></span>${x.mi==null?`<button class="x" data-flip="${i}">Cambiar a ${k==='p'?'Suffix':'Prefix'}</button>`:''}<button class="x" data-rm="${i}" aria-label="Quitar ${h(lab(x))}">Quitar</button></div>`).join('')+(capn>L.length?`<div class="sl e">${capn-L.length} ${capn-L.length>1?'espacios libres':'espacio libre'} (${n})</div>`:'')};
 $('item').innerHTML=`<p class="itn" style="--rc:${['#d9dee8','#8ab8ff','#ffe27a'][I.r]}"><b>${h(S.name||piece())}</b><small>${['Blanco (normal)','Azul (mágico)','Amarillo (raro)'][I.r]}, nivel ${S.ilvl}</small></p>${sl('p','Prefix')+sl('s','Suffix')||'<p class="mut">Sin mods todavía.</p>'}`;
 $('undo').disabled=!past.length;$('ctx').textContent=`${S.name||piece()}, nivel ${S.ilvl}`;$('where').textContent=piece();
 const got=S.tg.map(t=>I.m.some(x=>x.mi!=null&&(x.mi===t.mi?x.ti>=t.ti:wants(x)&&D.M[x.mi].t===D.M[t.mi].t)));$('prog').innerHTML=`<h3>${got.filter(Boolean).length} de ${got.length} conseguidos</h3>`+S.tg.map((t,i)=>`<div class="ck ${got[i]?'ok':''}">${got[i]?ic('ok'):'<i></i>'}<span>${gname(i)}</span></div>`).join('')}
function sel(mi,ti,id){const m=D.M[mi];return `<select ${id} aria-label="Valor mínimo de ${h(nom(m))}">${m.r.map((r,i)=>`<option value="${i}" ${i===ti?'selected':''} ${r[1]>S.ilvl?'disabled':''}>${h(Es.value(m,i,1))||h(r[0])}${i<m.r.length-1?' o más':' (máximo)'}${r[1]>S.ilvl?`, pide nivel ${r[1]}`:''}</option>`).reverse().join('')}</select>`}
function drawT(){$('tg').innerHTML=S.tg.map((t,i)=>{const m=D.M[t.mi];return `<div class="tgt"><span><b>${h(nom(m))}</b><small class="mut">${h(eng(m))}</small></span>${m.r.length>1?sel(t.mi,t.ti,`data-tt="${i}"`):`<span class="sm">${h(Es.value(m,0))}</span>`}<button class="x" data-tx="${i}" aria-label="Quitar ${h(nom(m))}">Quitar</button></div>`}).join('')||'<p class="mut">Todavía nada. Elige un estilo arriba o agrega algo de la lista.</p>'}
const STX={Defensa:['shield','Aguantar más golpes'],Ataque:['sword','Pegar más fuerte con el arma'],Hechizos:['star','Hacer más daño con magia'],Utilidad:['Rings','Encontrar más cosas y tener maná']};
function first(){const n=Object.keys(STY).find(n=>style(n).length>1);if(n)return style(n);const c=C(),L=[c.p,c.s].map(l=>l.find(i=>!D.M[i].u&&D.M[i].r[0][1]<=S.ilvl)??l[0]);return L.filter(i=>i!=null).map(mi=>{let ti=0;D.M[mi].r.forEach((r,i)=>{if(r[1]<=S.ilvl)ti=i});return{mi,ti:Math.max(0,ti-2)}})}
function drawS(){const cur=S.tg.map(t=>t.mi).sort().join();$('sty').innerHTML=Object.keys(STY).filter(n=>style(n).length>1).map(n=>{const L=style(n);return `<button data-sty="${n}" aria-pressed="${L.map(t=>t.mi).sort().join()===cur}">${ic(STX[n][0])}<span><b>${n}</b><small class="mut">${STX[n][1]}</small><small>${L.map(t=>h(nom(D.M[t.mi]))).join(', ')}</small></span></button>`}).join('')||'<p class="mut">Para esta pieza elige lo que quieras en la lista de abajo.</p>'}
function drawM(){const c=C(),q=plain($('q').value).split(/\s+/).filter(Boolean),src=$('src').value,ctx=Forge.context(D,S.cls,S.ilvl,[],D.P,1),[,W0]=Forge.options(ctx,{r:2,m:[]},3,0);
 const L=src==='n'?c.p.concat(c.s):src==='d'?c.d:c.x.map(x=>x[1]).filter(mi=>!c.p.concat(c.s).some(n=>D.M[n].t===D.M[mi].t)),on=new Set(S.tg.map(t=>t.mi));
 const o=L.filter(mi=>{const x=plain(nom(D.M[mi])+' '+D.M[mi].t);return q.every(w=>x.includes(w)||x.includes(ES[w]||w))}).map(mi=>{const m=D.M[mi];let ti=S.pick[mi]??-1;if(ti<0||m.r[ti][1]>S.ilvl){ti=-1;m.r.forEach((r,i)=>{if(r[1]<=S.ilvl)ti=i});if(ti>2)ti-=2}
  if(ti<0)return `<div class="mr mut"><span>${h(nom(m))}</span><span class="sm">Pide objeto de nivel ${m.r[0][1]}</span></div>`;const w=m.r.reduce((a,r,i)=>a+(i>=ti&&r[1]<=S.ilvl?r[2]:0),0)/W0;
  return `<div class="mr"><span><b>${h(nom(m))}</b><small class="mut">${h(eng(m))} · ${m.k==='p'?'Prefix':'Suffix'}${src==='n'?` · sale ${low1(uno(w))}${m.u?' (≈)':''}`:src==='x'?' · '+h(m.r[0][0]):''}</small></span><span class="row">${m.r.length>1?sel(mi,ti,`data-pk="${mi}"`):`<span class="sm">${h(Es.value(m,0))}</span>`}<button data-want="${mi}" data-ti="${ti}" ${on.has(mi)?'disabled':''}>${on.has(mi)?'Ya está':'Agregar'}</button>${S.view==='avanzado'?'':''}</span></div>`}).join('');
 $('ml').innerHTML=o||'<p class="mut">Nada con ese nombre. Prueba con otra palabra, por ejemplo «vida».</p>'}
function stepHTML(bot){const s=res.step;if(res.err)return `<p class="big">${h(res.err)}</p>${bot?'':'<div><button data-go="objetivo">Ir al paso 2</button></div>'}`;
 if(!s)return `<div class="load"></div><p>${fitOn?'Buscando los mejores valores para tu dinero…':S.tg.length>4?`Calculando. Con ${S.tg.length} mods puede tardar un minuto o más.`:'Calculando el camino más barato…'}</p>`;
 const nb='<button class="go" data-act="newbase">Ya tengo una base nueva</button>';
 if(s.done)return `<div class="do">${orb('done')}<div><p class="act ok">¡Terminado! No uses más orbes</p><p>El objeto ya tiene todo lo que pediste. Cualquier orbe extra podría arruinarlo.</p></div></div>${S.ns?`<p>Gastaste cerca de <b>${fmt(S.spent)}</b> en ${S.ns} pasos.</p>`:''}<div class="row">${nb.replace('Ya tengo una base nueva','Craftear otro igual').replace(' class="go"','')}</div>`;
 if(s.dead)return `<div class="do">${orb('reset')}<div><p class="act">Este objeto no puede llegar a tu objetivo</p><p>Tiene un mod fijo que ocupa el lugar de algo que pides. Empieza con otra base o cambia el objetivo.</p></div></div><div class="row">${nb}</div>`;
 const a=s.best,reset=a.op==='reset',bad=a.dn+a.dead;
 return `<div class="do">${orb(a.op)}<div><p class="act">${reset?'Empieza con otra base':'Usa '+h(NAME(a))}</p><p>${h(how(a))}</p></div></div>
 ${reset?`<div class="row">${nb}</div>`:`<div class="facts"><div><b class="ok">${uno(a.up)}</b><span>sale algo que quieres</span></div><div><b class="${bad>0?'bad':''}">${bad>0?uno(bad):'Sin riesgo'}</b><span>${bad>0?'pierdes algo bueno':'no pierdes nada bueno'}</span></div><div><b>${fmt(a.cost)}</b><span>cuesta este paso</span></div></div>${outHTML()}`}
 <div class="row alt"><span class="sm mut">O sin elegir a mano:</span><button data-act="read">Leer objeto copiado</button>${bot||reset?'':'<button data-act="simu">Practicar sin gastar</button>'}</div>${past.length?'<div><button class="x" data-act="undo">Me equivoqué, deshacer</button></div>':''}
 ${S.log&&!bot?`<p class="sm note">${h(S.log)}</p>`:''}${S.ns?`<p class="sm mut">Llevas gastados cerca de <b>${fmt(S.spent)}</b> en ${S.ns} pasos. <button class="x" data-act="zero">Poner a cero</button></p>`:''}`}
function drawBot(){if(!pip||pip.closed)return;const b=pip.document.getElementById('bot');if(b)b.innerHTML=`<p class="sm mut">${h(S.name||piece())}, nivel ${S.ilvl}</p>`+stepHTML(true)+`<p class="sm ${$('pmsg').className.replace('sm','')}">${h($('pmsg').textContent)}</p>`}
async function openBot(){const css=[...document.querySelectorAll('style,link[rel=stylesheet]')].map(e=>e.outerHTML).join('');
 try{pip=window.documentPictureInPicture?await documentPictureInPicture.requestWindow({width:420,height:640}):window.open('','bot','popup,width=420,height=640')}catch(e){pip=null}
 if(!pip){note('Aquí no se puede abrir la ventana flotante. Usa la app en Chrome o Edge desde github.io, o sigue los pasos en esta página.',1);return}
 const d=pip.document;d.title='Bot de crafteo';d.head.innerHTML='<meta name="viewport" content="width=device-width">'+css;d.body.innerHTML='<div id="bot" class="col"></div>';d.documentElement.lang='es';
 d.addEventListener('click',e=>act(e,pip));d.addEventListener('paste',e=>{e.preventDefault();ingest(e.clipboardData.getData('text'))});drawBot()}
async function act(e,w){const o=e.target.closest('[data-out]');if(o)return take(+o.dataset.out,o.dataset.sub==null?null:+o.dataset.sub);const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;
 if(k==='undo')undo();else if(k==='zero'){S.spent=0;S.ns=0;save();drawR()}else if(k==='simu')simu();
 else if(k==='newbase'){push();if(res.step&&res.step.done){S.spent=0;S.ns=0}else{S.spent=(S.spent||0)+(+S.base||0);S.ns=(S.ns||0)+1}S.item={r:0,m:[]};S.last='';S.log='';note('');all()}
 else if(k==='read'){let t='';try{t=await w.navigator.clipboard.readText()}catch(x){note('El navegador no dio permiso para leer lo copiado. Pega con Ctrl+V.',1);if(w===window)$('paste').focus();return}ingest(t)}}
function drawR(){drawBot();const s=res.step,m=res.mc;$('step').innerHTML=stepHTML(false);
 const e=$('est');e.innerHTML=res.err?`<span class="bad">${h(res.err)}</span>`:m&&m.n?`<b>Lo normal es gastar unos ${fmt(m.p50)}.</b> Con mala suerte, más de ${fmt(m.p95)}.`:m?`Te costará cerca de <b>${fmt(s.v)}</b>.`:s&&s.done?'Tu objeto ya tiene todo esto.':'Calculando cuánto costará…';$('go3').disabled=!!res.err;
 if(!m||!m.n||!s){$('cost').innerHTML=s&&!s.done&&!s.dead&&!m?'<div class="load"></div><p class="sm mut">Probando miles de crafteos…</p>':'';$('opts').innerHTML='';$('xcost').innerHTML=''}
 else{$('cost').innerHTML=`<h3>Cuánto falta gastar</h3><div class="facts two"><div><b>${fmt(m.p50)}</b><span>lo normal</span></div><div><b>${fmt(m.p95)}</b><span>con mala suerte</span></div></div><h3>Ten a mano</h3><div class="use">${m.use.slice(0,6).map(([n,q])=>`<span>${h(n)}</span><b>${q<1?'quizá 1':'unos '+Math.ceil(q).toLocaleString('es-CL')}</b>`).join('')}</div>`;
  $('xcost').innerHTML=`<p>Promedio ${fmt(m.mean)}; 3 de cada 4 veces cuesta ${fmt(m.p75)} o menos; unas ${Math.round(m.steps).toLocaleString('es-CL')} acciones. ${m.n.toLocaleString('es-CL')} crafteos simulados.${m.n<200?' Son pocos: toma las cifras como aproximadas.':''}</p><svg id="hist" role="img" aria-label="Distribución del coste"></svg>`;hist();
  $('opts').innerHTML=`<table><thead><tr><th>Acción</th><th class="num">Avanzas</th><th class="num">Pierdes</th><th class="num">Total con tu tiempo</th></tr></thead><tbody>${s.all.map((o,i)=>`<tr><td>${i?h(NAME(o)):`<b class="gold">${h(NAME(o))}</b>`}</td><td class="num">${pct(o.up)}</td><td class="num">${pct(o.dn+o.dead)}</td><td class="num">${fmt(o.v)}</td></tr>`).join('')}</tbody></table>`}
 verdict()}
const VIEWS=['pieza','objetivo','craftear','ayuda','avanzado'];
function go(v,quiet){if(!VIEWS.includes(v))v='pieza';S.view=v;for(const x of VIEWS)$('v-'+x).hidden=x!==v;document.querySelectorAll('[data-go]').forEach(b=>{if(b.closest('header'))b.toggleAttribute('aria-current',b.dataset.go===v)});if(location.hash.slice(1)!==v)try{history[quiet?'replaceState':'pushState'](null,'','#'+v)}catch(e){}save();if(!quiet){scrollTo(0,0);$('v-'+v).querySelector('h2').focus({preventScroll:true})}if(v==='avanzado')hist()}

function note(t,bad){$('pmsg').className='sm '+(bad?'bad':'ok');$('pmsg').textContent=t;drawBot()}
/** Entra un objeto copiado del juego; si cambió, se da por hecho el paso recomendado. */
function ingest(t){const r=ItemText.parse(D,t);if(r.error){note(r.error,1);return false}
 const same=r.cls===S.cls,sig=o=>JSON.stringify(o),eq=same&&r.ilvl===S.ilvl&&sig(r.item)===sig(S.item)&&(S.last||'')===t.trim();
 if(eq){note('Es el mismo objeto que ya leí. Haz la tirada y cópialo de nuevo.',1);return true}
 if(same&&S.last&&res.step&&res.step.best){S.spent=(S.spent||0)+res.step.best.cost;S.ns=(S.ns||0)+1}
 S.last=t.trim();push();S.cls=r.cls;S.name=r.base;S.ilvl=r.ilvl;S.item=r.item;S.log='';if(!same){S.tg=first();S.pick={};S.spent=0;S.ns=0}
 note((r.warn.join(' ')||`Leído: ${S.name||'objeto'} con ${r.item.m.length} mods.`)+(same?'':' Es otro tipo de objeto, así que elegí mods nuevos: revísalos en el paso 2.')+(!r.adv&&r.item.m.length?' Con Ctrl+Alt+C la lectura es más exacta.':''),r.warn.length>0&&!r.item.m.length);
 $('paste').value='';drawP();all();go('craftear');return true}
function simu(){push();const x=Forge.context(D,S.cls,S.ilvl,S.tg,D.P,1),a=res.step.best,old=S.item,V=it=>{let n=0;for(const q of it.m)n+=wants(q)?10:0;const s=Forge.abstract(x,it);return n-(s?s.t.filter(z=>z===1).length:50)};
   S.item=Forge.apply(x,S.item,a,Math.random,(of,it)=>of.slice().sort((p,q)=>V({...it,m:it.m.concat(q)})-V({...it,m:it.m.concat(p)}))[0]);if(a.op==='reset')S.name=S.name||'';const nw=S.item.m.filter(m=>!old.m.includes(m)).map(m=>lab(m)),lo=old.m.filter(m=>!S.item.m.includes(m)).map(m=>m.mi!=null?lab(m):m.raw);
   S.log='Tirada de práctica. '+(a.op==='reset'?'Base nueva.':(nw.length?'Salió: '+nw.join('; ')+'. ':'')+(lo.length?'Se fue: '+lo.join('; ')+'.':''));all()}
// ---- elegir por ti ----
const STY={Defensa:[/^#% increased Movement Speed$/,/^\+# to maximum Life$/,/^\+#% to Fire Resistance$/,/^\+#% to Cold Resistance$/,/^\+#% to Lightning Resistance$/],Ataque:[/^#% increased Physical Damage$/,/^#% increased Attack Speed$/,/^Adds # to # Physical Damage( to Attacks)?$/,/Critical Hit Chance$/,/Level of all (Melee|Projectile|Attack) Skills$/],Hechizos:[/^#% increased Spell Damage$/,/^#% increased Cast Speed$/,/Level of all Spell Skills$/,/^#% increased Critical Hit Chance( for Spells)?$/,/^\+# to maximum Mana$/]};
const KEYM={Ataque:3,Hechizos:3};
function style(n){if(KEYM[n]){const q=C(),A=q.p.concat(q.s);if(!STY[n].slice(0,KEYM[n]).some(re=>A.some(i=>re.test(D.M[i].t))))return []}const c=C(),L=c.p.concat(c.s),out=[],f=new Set();for(const re of STY[n]){const mi=L.find(i=>re.test(D.M[i].t));if(mi==null||out.length>=3)continue;const m=D.M[mi];if(m.f.some(x=>f.has(x))||m.r[0][1]>S.ilvl)continue;m.f.forEach(x=>f.add(x));let ti=0;m.r.forEach((r,i)=>{if(r[1]<=S.ilvl)ti=i});out.push({mi,ti:Math.max(0,ti-2)})}return out}
function fitTiers(){const b=+$('bud').value;const e=check(),m=$('fmsg');if(!(b>0)){m.className='sm bad';m.textContent='Escribe cuántos Exalted quieres gastar.';return}
 if(e&&!/necesita nivel/.test(e)){m.className='sm bad';m.textContent=e;return}
 clearTimeout(timer);seq++;if(W){W.terminate();start.sp()}solving=true;res={};fitOn=true;$('fit').disabled=true;m.className='sm mut';m.textContent='Buscando los mejores valores para ese dinero…';drawR();
 const pr={...D.P};for(const k in S.pr)pr[k]=+S.pr[k];const q={id:seq,fit:1,cls:S.cls,ilvl:S.ilvl,targets:S.tg,prices:pr,base:+S.base||0,ban:S.ban,click:+S.click||0,item:S.item,budget:b};
 if(W)W.postMessage(q);else setTimeout(()=>Brain.handle(q,got),30)}
function fitted(r){const m=$('fmsg');if(r.fitting){m.textContent=`Buscando los mejores valores para ese dinero… (${r.fitting})`;return}
 if(r.fit.ok){r.fit.ti.forEach((t,i)=>S.tg[i].ti=t);m.className='sm ok';m.textContent=`Listo: puse los valores más altos que caben en tu dinero.`}
 else{m.className='sm bad';m.textContent=isFinite(r.fit.v)?`No alcanza: incluso con valores bajos cuesta cerca de ${fmt(r.fit.v)}. Quita un mod o sube el presupuesto.`:'No encontré una combinación que quepa. Quita un mod o sube el presupuesto.'}all()}
function hist(){const e=$('hist'),m=res.mc;if(!e||!m||!m.n)return;const w=e.clientWidth||500,H=150,b=H-24,mx=Math.max(...m.h),n=m.h.length,x=v=>Math.min(w-1,v/m.top*w);e.setAttribute('viewBox',`0 0 ${w} ${H}`);
 let o=m.h.map((v,i)=>{const c=(i+.5)/n*m.top;return `<rect x="${i*w/n+1}" y="${b-v/mx*(b-22)}" width="${w/n-2}" height="${v/mx*(b-22)}" fill="${c<=m.p50?'#5fd6a0':c<=m.p95?'#e0b95c':'#ff8f85'}"/>`}).join('');
 const mk=(v,t,y,an)=>`<path d="M${x(v)} ${y+3}V${b}" stroke="#e8ecf3" stroke-dasharray="3 3"/><text x="${x(v)+(an==='end'?-5:5)}" y="${y+10}" text-anchor="${an}" fill="#e8ecf3" font-size="13">${t}</text>`;
 o+=mk(m.p50,'la mitad',0,x(m.p50)>w*.7?'end':'start')+mk(m.p95,'19 de cada 20',0,'end');if(+S.bud>0&&S.bud<m.top)o+=`<path d="M${x(+S.bud)} 16V${b}" stroke="#8ab8ff" stroke-width="2"/>`;
 o+=`<text x="0" y="${H-5}" fill="#a3aec0" font-size="13">0</text><text x="${w}" y="${H-5}" text-anchor="end" fill="#a3aec0" font-size="13">${fmt(m.top)} o más</text>`;e.innerHTML=o}
function verdict(){const s=res.step,m=res.mc,v=[],cost=m&&m.n?m.mean:s&&s.v;if(!s||s.dead||s.done||!cost){$('verd').textContent='';return}
 if(+S.bud>0&&m&&m.cdf!=null)v.push(`Con ${fmt(+S.bud)} lo terminas ${pct(m.cdf)} de las veces.`);
 if(+S.fin>0){const g=S.fin-cost,n=+S.now||0;v.push(n>0&&n>=g?`Conviene parar y vender: ahora vale ${fmt(n)} y seguir ${g>0?'deja '+fmt(g):'pierde '+fmt(-g)} de media.`:g>0?`Seguir rinde ${fmt(g)} de media sobre el precio terminado.`:`Sale mejor comprarlo hecho: craftearlo cuesta ${fmt(cost)} de media y vale ${fmt(+S.fin)}.`)}
 $('verd').textContent=v.join(' ')}

function start(){const local=()=>{W=null;Brain.handle({data:D})};
 // cada aviso se atiende solo si viene del worker en uso, no de uno ya cancelado
 start.sp=()=>{let w;try{w=W=new Worker('worker.js')}catch(e){return local()}w.onmessage=e=>{if(w===W)got(e.data)};w.onerror=()=>{if(w!==W)return;local();calc()};w.postMessage({data:D})};start.sp()}
function got(r){if(r.id!==seq)return;if(r.busy)return;if(r.step||r.error||r.fit)solving=false;if(r.fitting||r.fit)return fitted(r);
 if(r.error)res={err:{imposible:'Con estas monedas y este nivel no hay forma de llegar. Revisa las monedas excluidas o baja algún tier.',grande:'Son demasiadas combinaciones. Quita un objetivo.'}[r.error]||'El cálculo falló. Cambia algún dato y vuelve a probar.'};
 if(r.step)res.step=r.step;if(r.mc)res.mc=r.mc;drawR()}
function calc(){fitOn=false;$('fit').disabled=false;clearTimeout(timer);save();const e=check();$('tmsg').textContent=e;res={};seq++;if(e){res={err:e};drawR();return}
 drawR();timer=setTimeout(()=>{const pr={...D.P};for(const k in S.pr)pr[k]=+S.pr[k];const q={id:seq,cls:S.cls,ilvl:S.ilvl,targets:S.tg,prices:pr,base:+S.base||0,ban:S.ban,click:+S.click||0,item:S.item,budget:+S.bud||0};
  if(solving&&W){W.terminate();start.sp()}solving=true;if(W)W.postMessage(q);else setTimeout(()=>Brain.handle(q,got),30)},60)}
STY.Utilidad=[/^#% increased Rarity of Items found$/,/^\+# to maximum Mana$/,/^\+# to Spirit$/,/^\+#% to Lightning Resistance$/];
function all(){drawPiece();drawItem();drawS();drawT();drawM();calc()}
function setCls(id){push();S.cls=id;S.name='';S.item={r:0,m:[]};S.pick={};S.log='';S.last='';S.spent=0;S.ns=0;S.tg=first();drawP();all()}
function boot(saved){if(saved&&!saved.v2)saved=null;
 S={cls:'Boots_str',name:'',ilvl:75,base:1,click:.2,unit:'ex',item:{r:0,m:[]},tg:[],pr:{},ban:[],pick:{},bud:'',fin:'',now:'',log:'',spent:0,ns:0,view:'pieza'};S.tg=first();
 try{let o=saved||JSON.parse(localStorage.getItem(KEY)),old=null;if(!o&&(o=JSON.parse(localStorage.getItem(OLD))))old=boot.old;o=o&&unpack(o,old);if(o)S={...S,...o}}catch(e){}
 $('meta').textContent=`Datos del parche ${D.patch}, liga ${D.liga}`;
 for(const k of['bud','fin','now','click','unit'])$(k).value=S[k];
 start();drawP();all();go(VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):S.view,true);addEventListener('hashchange',()=>go(location.hash.slice(1),true));
 $('paste').addEventListener('input',()=>{const t=$('paste').value;if(t.trim())ingest(t)});
 document.addEventListener('paste',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const t=e.clipboardData.getData('text');if(/Rarity:|Rareza:/.test(t)){e.preventDefault();ingest(t)}});
 $('float').onclick=openBot;$('v-craftear').addEventListener('click',e=>act(e,window));$('read1').onclick=e=>act({target:e.currentTarget},window);$('fit').onclick=fitTiers;
 $('ilvl').onchange=e=>{S.ilvl=Math.max(1,Math.min(100,+e.target.value||1));for(const t of S.tg)while(t.ti>0&&D.M[t.mi].r[t.ti][1]>S.ilvl)t.ti--;all()};
 $('base').onchange=e=>{S.base=Math.max(0,+e.target.value||0);calc()};$('click').onchange=e=>{S.click=Math.max(0,+e.target.value||0);calc()};
 $('unit').onchange=e=>{S.unit=e.target.value;save();drawR()};for(const k of['fin','now'])$(k).oninput=e=>{S[k]=e.target.value;save();verdict()};$('bud').onchange=e=>{S.bud=e.target.value;calc()};
 $('q').oninput=drawM;$('src').onchange=drawM;$('prst').onclick=()=>{S.pr={};S.ban=[];drawP();calc()};
 $('clear').onclick=()=>{push();S.item={r:0,m:[]};S.log='';S.last='';all()};$('undo').onclick=undo=()=>{const p=past.pop();if(!p)return;const c=S.cls;[S.cls,S.name,S.ilvl,S.item,S.spent,S.ns]=JSON.parse(p);if(c!==S.cls){S.tg=first();drawP()}S.log='';S.last='';note('');all()};
 document.addEventListener('change',e=>{const d=e.target.dataset;if(d.tt!=null){S.tg[d.tt].ti=+e.target.value;all()}else if(d.pk!=null){S.pick[d.pk]=+e.target.value;save();drawM()}else if(d.p){S.pr[d.p]=Math.max(0,+e.target.value||0);calc()}});
 document.addEventListener('click',e=>{const b=e.target.closest('button,a[data-go]');if(!b)return;const d=b.dataset;
  if(d.go){e.preventDefault();go(d.go)}
  else if(d.slot){const V=D.C.filter(c=>root(c.id)===d.slot);if(root(S.cls)!==d.slot)setCls((V.find(c=>suf(c.id)===suf(S.cls))||V[0]).id);$(V.length>1?'kinds':'lvl').scrollIntoView({block:'nearest'});document.querySelector(`[data-slot="${d.slot}"]`)?.focus({preventScroll:true})}
  else if(d.cls){if(d.cls!==S.cls)setCls(d.cls);document.querySelector(`[data-cls="${d.cls}"]`)?.focus({preventScroll:true})}
  else if(d.sty){S.tg=style(d.sty);$('fmsg').textContent='';all();document.querySelector(`[data-sty="${d.sty}"]`)?.focus({preventScroll:true})}
  else if(d.bud){$('bud').value=S.bud=d.bud;fitTiers()}
  else if(d.rm!=null){push();S.item.m.splice(+d.rm,1);S.last='';all()}else if(d.flip!=null){const x=S.item.m[d.flip];x.side=3-x.side;all()}
  else if(d.tx!=null){S.tg.splice(+d.tx,1);all()}
  else if(d.want!=null){const m=D.M[d.want],k=S.tg.findIndex(t=>D.M[t.mi].f.some(f=>m.f.includes(f)));const n={mi:+d.want,ti:+d.ti};if(k>=0)S.tg[k]=n;else S.tg.push(n);all()}
  else if(d.ban){const i=S.ban.indexOf(d.ban);i<0?S.ban.push(d.ban):S.ban.splice(i,1);drawP();calc()}});
 const ro=new ResizeObserver(hist);ro.observe($('xcost'));
 window.claude?.hot?.snapshot?.(()=>({...pack(),v2:1}))}

fetch('data.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(async d=>{D=d;try{if(!localStorage.getItem(KEY)&&localStorage.getItem(OLD))boot.old=await(await fetch('indices-1.0.0.json')).json()}catch(e){}try{const p=await fetch('precios.json',{cache:'no-cache'});if(p.ok){const j=await p.json();if(j.divine>0&&j.precios>=D.precios){D.precios=j.precios;D.divine=j.divine;D.auto=true;for(const k in j.P)if(k in D.P&&j.P[k]>0)D.P[k]=+j.P[k]}}}catch(e){}const hot=window.claude?.hot;hot?.ready?hot.ready(boot):boot(hot?.data)}).catch(e=>{console.error(e);$('meta').textContent='No se pudieron cargar los datos. Recarga la página.'})
}
