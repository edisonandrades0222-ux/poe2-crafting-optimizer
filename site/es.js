// Nombres en español de los mods, para leer la app sin saber la jerga. El juego los muestra en inglés.
(function (root) {
'use strict';
const EL = { Fire: 'fuego', Cold: 'frío', Lightning: 'rayo', Chaos: 'caos', Physical: 'físico', Elemental: 'elemental', Spell: 'hechizos' };
const de = e => (/^(Physical|Elemental)$/i.test(e) ? EL[cap(e)] : 'de ' + EL[cap(e)]), cap = s => s[0].toUpperCase() + s.slice(1);
const SK = { Melee: 'cuerpo a cuerpo', Minion: 'de esbirros', Projectile: 'de proyectil', Spell: 'de hechizo', Trap: 'de trampa', Attack: 'de ataque', 'Chaos Spell': 'de hechizo de caos', 'Cold Spell': 'de hechizo de frío', 'Fire Spell': 'de hechizo de fuego', 'Lightning Spell': 'de hechizo de rayo', 'Physical Spell': 'de hechizo físico' };
const N = {
'Armour': 'Armadura', 'Evasion Rating': 'Evasión', 'Energy Shield': 'Escudo de energía', 'maximum Energy Shield': 'Escudo de energía máximo', 'Armour and Energy Shield': 'Armadura y escudo de energía', 'Armour and Evasion': 'Armadura y evasión', 'Evasion and Energy Shield': 'Evasión y escudo de energía',
'maximum Life': 'Vida máxima', 'maximum Mana': 'Maná máximo', 'Stun Threshold': 'Resistencia al aturdimiento', 'Attack Speed': 'Velocidad de ataque', 'Cast Speed': 'Velocidad de lanzamiento', 'Movement Speed': 'Velocidad de movimiento', 'Block chance': 'Probabilidad de bloqueo',
'Charm Charges gained': 'Cargas de amuletos menores (Charms)', 'Charm Effect Duration': 'Duración de los Charms', 'Critical Damage Bonus': 'Daño crítico', 'Critical Damage Bonus for Attack Damage': 'Daño crítico de ataques', 'Critical Hit Chance': 'Probabilidad de crítico', 'Critical Hit Chance for Attacks': 'Probabilidad de crítico con ataques', 'Critical Hit Chance for Spells': 'Probabilidad de crítico con hechizos', 'Critical Spell Damage Bonus': 'Daño crítico de hechizos',
'Curse Magnitudes': 'Fuerza de las maldiciones', 'Damage with Bow Skills': 'Daño con arco', 'Decay inflicted': 'Daño de descomposición', 'Elemental Damage with Attacks': 'Daño elemental con ataques', 'Energy Shield Recharge Rate': 'Recarga del escudo de energía', 'Exposure Effect': 'Efecto de exposición', 'Flammability Magnitude': 'Facilidad para prender fuego', 'Flask Charges gained': 'Cargas de frasco ganadas', 'Flask Life Recovery rate': 'Recuperación de vida con frascos', 'Flask Mana Recovery rate': 'Recuperación de maná con frascos', 'Freeze Buildup': 'Facilidad para congelar', 'Light Radius': 'Radio de luz', 'Magnitude of Damaging Ailments you inflict': 'Daño de sangrado, veneno e ignición', 'Mana Regeneration Rate': 'Regeneración de maná', 'Presence Area of Effect': 'Área de tu presencia', 'Projectile Speed': 'Velocidad de proyectiles', 'Rarity of Items found': 'Rareza de objetos encontrados', 'Spell Damage': 'Daño de hechizos', 'Spirit': 'Espíritu', 'Withered Magnitude': 'Efecto de marchitar', 'chance to Shock': 'Probabilidad de electrizar',
'Damage taken Recouped as Life': 'Daño recibido que recuperas como vida', 'Damage taken Recouped as Mana': 'Daño recibido que recuperas como maná', 'Attribute Requirements': 'Requisitos de atributos', 'Charm Charges used': 'Gasto de cargas de Charms', 'Flask Charges used': 'Gasto de cargas de frasco', 'Chill Duration on you': 'Duración del enfriamiento sobre ti', 'Duration of Bleeding on You': 'Duración del sangrado sobre ti', 'Freeze Duration on you': 'Duración de la congelación sobre ti', 'Ignite Duration on you': 'Duración de la ignición sobre ti', 'Poison Duration on you': 'Duración del veneno sobre ti', 'Shock duration on you': 'Duración de la electrización sobre ti', 'Movement Speed Penalty from using Skills while moving': 'Freno al usar habilidades en movimiento',
'Accuracy Rating': 'Precisión', 'Dexterity': 'Destreza', 'Intelligence': 'Inteligencia', 'Strength': 'Fuerza', 'all Attributes': 'Todos los atributos', 'Maximum Darkness': 'Oscuridad máxima', 'Maximum Rage': 'Furia máxima', 'maximum number of Elemental Infusions': 'Infusiones elementales máximas', 'all Elemental Resistances': 'Todas las resistencias elementales', 'all Maximum Elemental Resistances': 'Máximo de resistencias elementales', 'Shade Limit': 'Límite de sombras', 'Global Armour, Evasion and Energy Shield': 'Todas tus defensas', 'Area of Effect for Attacks': 'Área de los ataques', 'Skill Effect Duration': 'Duración de habilidades', 'Mana Cost Efficiency': 'Ahorro de maná', 'Weapon Range': 'Alcance del arma', 'effect of Socketed Augment Items': 'Efecto de las runas engarzadas', 'Quantity of Gold Dropped by Slain Enemies': 'Oro de los enemigos', 'maximum Runic Ward': 'Protección rúnica máxima', 'Runic Ward': 'Protección rúnica', 'Runic Ward Regeneration Rate': 'Regeneración de protección rúnica', 'Totem Placement speed': 'Velocidad al colocar tótems', 'Slowing Potency of Debuffs on You': 'Ralentización sobre ti', 'Magnitude of Ailments you inflict': 'Fuerza de tus dolencias', 'Effect of your Mark Skills': 'Efecto de tus marcas', 'Archon Buff duration': 'Duración de Archon', 'Duration of Damaging Ailments on Enemies': 'Duración de tus dolencias de daño'
};
const RULES = [
[/^# Life Regeneration per second$/, () => 'Vida regenerada por segundo'], [/^# to # Physical Thorns damage$/, () => 'Daño de espinas'],
[/^Adds # to # (\w+) damage( to Attacks)?$/i, m => `Daño ${de(m[1])} añadido${m[2] ? ' a ataques' : ''}`],
[/^Gain #% of Damage as Extra (\w+) Damage$/, m => `Daño extra ${de(m[1])}`],
[/^\+?#% to Maximum (\w+) Resistance$/, m => `Máximo de resistencia al ${EL[m[1]]}`], [/^\+?#% to (\w+) Resistance$/, m => `Resistencia al ${EL[m[1]]}`],
[/^#% increased (Fire|Cold|Lightning|Chaos|Physical) Damage$/, m => `Daño ${de(m[1])}`],
[/^\+[#\d] to Level of all (.+) Skills$/, m => SK[m[1]] && `Nivel de habilidades ${SK[m[1]]}`],
[/^Allies in your Presence Regenerate # Life per second$/, () => 'Aliados cercanos: vida por segundo'],
[/^Allies in your Presence deal # to # added Attack (\w+) Damage$/, m => `Aliados cercanos: daño ${de(m[1])} añadido`],
[/^Allies in your Presence deal #% increased Damage$/, () => 'Aliados cercanos: daño'],
[/^Allies in your Presence have (?:\+#% to|#% increased) (.+)$/, m => N[m[1]] && 'Aliados cercanos: ' + low(N[m[1]])],
[/^Gain # Life per Enemy Hit with Attacks$|^Grants # Life per Enemy Hit$/, () => 'Vida por golpe'], [/^Gain # (Life|Mana) per enemy killed$/, m => (m[1] === 'Life' ? 'Vida' : 'Maná') + ' por enemigo muerto'],
[/^Leech(?:es)? #% of Physical (?:Attack )?Damage as (Life|Mana)$/, m => `Robo de ${m[1] === 'Life' ? 'vida' : 'maná'} con daño físico`],
[/^Gain Deflection Rating equal to #% of Evasion Rating$/, () => 'Desvío según tu evasión'], [/^\+?#% of Armour also applies to Elemental Damage$/, () => 'Armadura que también frena daño elemental'], [/^#% additional Physical Damage Reduction$/, () => 'Reducción de daño físico'],
[/^Hits against you have #% reduced Critical Damage Bonus$/, () => 'Menos daño crítico recibido'], [/^Flasks gain # charges per Second$/, () => 'Cargas de frasco por segundo'], [/^Break #% increased Armour$/, () => 'Rotura de armadura enemiga'], [/^Causes #% increased Stun Buildup$/, () => 'Facilidad para aturdir'],
[/^Minions have #% increased maximum Life$/, () => 'Vida de tus esbirros'], [/^Loads an additional bolt$/, () => 'Un virote más por recarga'], [/^Generate # Glory when you kill an enemy$/, () => 'Gloria por enemigo muerto'], [/^Grenade Skills have \+# Cooldown Use$/, () => 'Usos extra de granadas'], [/^Warcries Empower an additional Attack$/, () => 'Los gritos potencian un ataque más'],
[/^\+#% Surpassing chance to Pierce a target$/, () => 'Probabilidad de atravesar enemigos'], [/^Bow Attacks have .*additional Projectile$/, () => 'Probabilidad de una flecha extra'], [/^#% chance for Spell Skills to fire 2 additional Projectiles$/, () => 'Probabilidad de 2 proyectiles extra'],
[/^#% chance when you gain an? (\w+) Charge to gain/, m => `Probabilidad de otra carga de ${{ Frenzy: 'frenesí', Power: 'poder', Endurance: 'aguante' }[m[1]]}`], [/^#% Surpassing chance for Slam Skills/, () => 'Probabilidad de réplica en golpes de suelo'], [/^Skills which create Fissures/, () => 'Probabilidad de otra fisura'], [/^#% Surpassing Chance to gain a Puppet Master/, () => 'Probabilidad de carga de Puppet Master'],
[/^#% of (Fire|Cold|Lightning) Damage taken Recouped as Life$/, m => `Daño de ${EL[m[1]]} que recuperas como vida`], [/^Damage Penetrates #% Elemental Resistances$/, () => 'Penetración de resistencias elementales'], [/^Projectile Attacks have #% chance to Chain$/, () => 'Probabilidad de rebote'], [/^Spell Skills have #% increased Area of Effect$/, () => 'Área de los hechizos'], [/^Aura Skills have #% increased Magnitudes$/, () => 'Fuerza de tus auras'], [/^Allocates a random Notable Passive Skill$/, () => 'Una pasiva notable al azar'],
[/^(?:\+?[#\d]+%? (?:increased|reduced|more|of|to)|\+[#\d]+ to|\+[#\d]+) (.+)$/, m => N[m[1]]]
];
const low = s => s[0].toLowerCase() + s.slice(1);
const memo = {};
/** Nombre en español, o null si no hay traducción fiable. */
function name(t) {
  if (t in memo) return memo[t];
  const out = [];
  for (const l of t.split('\n')) { let r = null; for (const [re, f] of RULES) { const m = l.match(re); if (m) { r = f(m); if (r) break; } } if (!r) return (memo[t] = null); out.push(r); }
  return (memo[t] = out.map((x, i) => (i ? low(x) : x)).join(out.length > 2 ? ', ' : ' y '));
}
/** Los números de un tier. min = solo el mínimo. */
function value(m, ti, min) {
  let i = 0; const r = m.r[ti][3], f = q => (min || q[0] === q[1] ? String(q[0]) : q[0] + ' a ' + q[1]).replace(/\./g, ',');
  return m.t.split('\n').map(l => {
    const n = (l.match(/#/g) || []).length; if (!n) { const k = l.match(/^\+?\d+%?/); return k ? k[0] : ''; }
    let q = r.slice(i, i + n); i += n; if (q.length < n || !q[0]) return '';
    if (/reduced/.test(l)) q = q.map(z => z.map(Math.abs).sort((a, b) => a - b));
    if (n === 2) return min ? `${q[0][0]} a ${q[1][0]}` : `${q[0].join('–')} a ${q[1].join('–')}`;
    return (/reduced/.test(l) ? '−' : /^\+|increased|more/.test(l) ? '+' : '') + f(q[0]) + (/#%/.test(l) ? ' %' : '');
  }).filter(Boolean).join(' y ');
}
root.Es = { name, value };
})(typeof self !== 'undefined' ? self : globalThis);
