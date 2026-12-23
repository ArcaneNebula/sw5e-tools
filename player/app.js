/* SW5e Character Tracker. Rules data: window.SW5E (built from the SW5e Foundry project's data). */
(() => {
'use strict';
const D = window.SW5E;
const KEY = 'sw5e-tracker-v1';
const ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABN = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
const SKILLS = {
  acr: ['Acrobatics', 'dex'], ani: ['Animal Handling', 'wis'], ath: ['Athletics', 'str'], dec: ['Deception', 'cha'],
  ins: ['Insight', 'wis'], itm: ['Intimidation', 'cha'], inv: ['Investigation', 'int'], lor: ['Lore', 'int'],
  med: ['Medicine', 'wis'], nat: ['Nature', 'int'], prc: ['Perception', 'wis'], prf: ['Performance', 'cha'],
  per: ['Persuasion', 'cha'], pil: ['Piloting', 'int'], slt: ['Sleight of Hand', 'dex'], ste: ['Stealth', 'dex'],
  sur: ['Survival', 'wis'], tec: ['Technology', 'int'] };
const POINTS_BASE = { full: 4, '3/4': 3, half: 2, arch: 1 };
const MAX_LVL = {
  full: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9],
  '3/4': [0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 7],
  half: [0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5],
  arch: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4] };
const KNOWN = {
  force: { full: [0, 9, 11, 13, 15, 17, 19, 21, 23, 25, 26, 28, 29, 31, 32, 34, 35, 37, 38, 39, 40], '3/4': [0, 7, 9, 11, 13, 15, 17, 18, 19, 21, 22, 24, 25, 26, 28, 29, 30, 32, 33, 34, 35], half: [0, 5, 7, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 25, 27, 28, 29, 30], arch: [0, 0, 0, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 25] },
  tech: { full: [0, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], '3/4': [0, 0, 0, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26], half: [0, 0, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], arch: [0, 0, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] } };
const XP_TABLE = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
const POWER_LIMIT = { full: 6, '3/4': 5, half: 4, arch: 4 };
const SUP_DICE = [0, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12];
const SUP_SIZE = ['', 'd4', 'd4', 'd4', 'd4', 'd6', 'd6', 'd6', 'd6', 'd8', 'd8', 'd8', 'd8', 'd10', 'd10', 'd10', 'd10', 'd12', 'd12', 'd12', 'd12'];
const SUP_KNOWN = [0, 1, 2, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24];
const SCHOOL = { lgt: 'Light', drk: 'Dark', uni: 'Universal', tec: 'Tech', enh: 'Enhanced' };
const CAT_LABEL = { class: 'Class feature', archetype: 'Archetype feature', species: 'Species trait', feat: 'Feat', invocation: 'Class option',
  maneuver: 'Maneuver', fightingstyle: 'Fighting style', fightingmastery: 'Fighting mastery', lightsaberform: 'Lightsaber form', background: 'Background' };
const ECON = { action: ['Action', '--green'], bonus: ['Bonus Action', '--orange'], reaction: ['Reaction', '--purple'], trigger: ['Free / triggered (no action needed)', '--blue'] };
const STD_ACTIONS = {
  action: [
    ['Attack', 'Make one melee or ranged attack (more if you have Extra Attack).'],
    ['Cast a power', 'Cast a force or tech power with a casting time of 1 action.'],
    ['Dash', 'Gain extra movement equal to your speed for this turn.'],
    ['Disengage', 'Your movement doesn\'t provoke opportunity attacks for the rest of the turn.'],
    ['Dodge', 'Attacks against you have disadvantage and you have advantage on Dex saves until your next turn, if you can see the attacker.'],
    ['Help', 'Give an ally advantage on their next ability check, or on their next attack against a creature within 5 ft of you.'],
    ['Hide', 'Make a Dexterity (Stealth) check to hide.'],
    ['Ready', 'Choose a trigger and an action to take as a reaction when it happens.'],
    ['Search', 'Make a Wisdom (Perception) or Intelligence (Investigation) check to find something.'],
    ['Use an Object', 'Interact with a second object, or use an item that needs an action (medpac, grenade…).'],
    ['Grapple / Shove', 'Replace one attack: Athletics vs. the target\'s Athletics or Acrobatics.']],
  bonus: [['Two-weapon fighting', 'After attacking with a light weapon, attack with a different light weapon in your other hand (no ability modifier to damage unless negative).']],
  reaction: [['Opportunity attack', 'When a hostile creature you can see leaves your reach, make one melee attack against it.'],
    ['Readied action', 'Take the action you prepared with Ready when its trigger happens.']],
  trigger: [['Free object interaction', 'Draw or stow a weapon, open a door, etc. once during your turn.'], ['Movement', 'Move up to your speed, split up however you like.']] };

const plural = w => /y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sgn = n => (n >= 0 ? '+' : '') + n;
const modOf = s => Math.floor((s - 10) / 2);
const uid = () => Math.random().toString(36).slice(2, 10);
const byName = (a, b) => a.n.localeCompare(b.n);
const stripTags = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------------- storage ---------------- */
let store;
try { store = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { store = null; }
if (!store || !Array.isArray(store.chars)) store = { chars: [], cur: null, tab: 'sheet' };
let storageOk = true;
const save = () => { if (typeof liveAfterSave === 'function') liveAfterSave(); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { if (storageOk) { storageOk = false; toast('This browser is not saving. Use Export to keep your character.'); } } };
const C = () => store.chars.find(c => c.id === store.cur);

function newChar() {
  return {
    id: uid(), v: 1, name: 'New Character', player: '', species: '', background: '', alignment: '',
    classes: [{ id: 'guardian', level: 1, arch: '', choices: {}, archChoices: {} }],
    base: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, bonus: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
    skills: {}, extraSaves: [], hp: { cur: null, temp: 0, maxBonus: 0, override: null }, hdUsed: {},
    fpUsed: 0, tpUsed: 0, supUsed: 0, fpBonus: 0, tpBonus: 0, highUsed: {}, uses: {}, extra: [], powers: [],
    inv: [], credits: 0, acMode: 'std', acBonus: 0, speedBonus: 0, initBonus: 0, conds: [], exh: 0, death: { s: 0, f: 0 },
    insp: false, conc: '', turn: { action: false, bonus: false, reaction: false }, notes: '', langs: '', profs: '', custom: [], xp: 0, milestone: false, asiDone: {}, notes2: null
  };
}
function migrate(c) {
  const d = newChar();
  for (const k in d) if (c[k] === undefined) c[k] = d[k];
  c.classes.forEach(k => { k.choices ||= {}; k.archChoices ||= {}; });
  c.npcs ||= []; c.players ||= []; c.hpRolls ||= {}; c.partyCredits ||= 0; c.want ||= []; c.advs ||= []; c.advSuggest ||= [];
  if (!c.desc) c.desc = { languages: c.langs || '', otherProfs: c.profs || '' };
  if (!Array.isArray(c.notes2)) {
    const now = Date.now(); const mk = (title, body, i) => ({ id: uid(), kind: 'section', title, body: body || '', date: '', created: now + i, updated: now + i });
    c.notes2 = [mk('Languages', c.langs, 0), mk('Proficiencies', c.profs, 1), mk('Backstory', '', 2)];
    if (c.notes) c.notes2.push(mk('Notes', c.notes, 3));
  }
  if (!c.xp) { const lv = c.classes.reduce((a, x) => a + (+x.level || 0), 0); c.xp = XP_TABLE[Math.min(lv, 20) - 1] || 0; }
  return c;
}
store.chars.forEach(migrate);

/* ---------------- derived stats ---------------- */
function scaleVal(sc, level) {
  let best = null;
  for (const k of Object.keys(sc.s)) if (+k <= level) best = sc.s[k];
  if (!best) return null;
  if (sc.ty === 'dice') return { txt: `${best.n || 1}d${best.die}`, num: best.die };
  return { txt: String(best.value) + (sc.ty === 'distance' ? ' ft' : ''), num: best.value };
}

function calc(c) {
  const k = {};
  k.lvl = c.classes.reduce((a, x) => a + (+x.level || 0), 0) || 1;
  k.prof = 2 + Math.floor((Math.min(k.lvl, 20) - 1) / 4);
  const sp = D.species[c.species];
  k.speciesAsi = {};
  (sp?.tr || []).forEach(t => { if (t.asi) for (const a in t.asi) k.speciesAsi[a] = (k.speciesAsi[a] || 0) + t.asi[a]; });
  k.score = {}; k.mod = {};
  ABIL.forEach(a => { k.score[a] = (+c.base[a] || 0) + (k.speciesAsi[a] || 0) + (+c.bonus[a] || 0); k.mod[a] = modOf(k.score[a]); });
  k.clsLevel = {}; k.scales = [];
  const scaleMap = {};
  c.classes.forEach(x => {
    const cl = D.classes[x.id]; if (!cl) return;
    k.clsLevel[x.id] = (k.clsLevel[x.id] || 0) + (+x.level || 0);
    const arch = D.archetypes[x.arch];
    [[cl, x.id], [arch, x.id]].forEach(([src, key]) => (src?.sc || []).forEach(sc => {
      const v = scaleVal(sc, x.level); scaleMap[key + '.' + sc.id] = v;
      if (v) k.scales.push({ t: sc.t, v: v.txt, src: src.n });
    }));
  });
  k.scale = (cl, id) => scaleMap[cl + '.' + id]?.num ?? null;
  k.scaleT = (cl, id) => scaleMap[cl + '.' + id]?.txt ?? null;
  // saves
  const first = D.classes[c.classes[0]?.id];
  k.saves = new Set([...(first?.saves || []), ...c.extraSaves]);
  // powercasting
  k.cast = {};
  for (const t of ['force', 'tech']) {
    const p = { points: 0, classes: 0, casterLevel: 0, maxClassLevel: 0, maxProg: null, known: 0 };
    c.classes.forEach(x => {
      const cl = D.classes[x.id]; if (!cl) return;
      const arch = D.archetypes[x.arch];
      let prog = arch?.pc?.[t]; if (!prog || prog === 'none') prog = cl.pc[t];
      if (!prog || prog === 'none' || !POINTS_BASE[prog]) return;
      const lv = Math.min(+x.level || 0, 20); if (lv < 1) return;
      if (prog === 'half' && t === 'tech' && lv < 2) return;
      p.classes++; p.points += lv * POINTS_BASE[prog]; p.casterLevel += lv * (MAX_LVL[prog][20] / 9); p.known += KNOWN[t][prog][lv];
      if (lv > p.maxClassLevel) { p.maxClassLevel = lv; p.maxProg = prog; }
    });
    if (t === 'tech') p.points /= 2;
    p.points = Math.round(p.points); p.casterLevel = Math.round(p.casterLevel);
    p.maxPower = !p.classes ? 0 : p.classes === 1 ? MAX_LVL[p.maxProg][p.maxClassLevel] : MAX_LVL.full[Math.min(p.casterLevel, 20)];
    p.limit = POWER_LIMIT[p.maxProg] || 99;
    if (p.classes) {
      const am = t === 'force' ? Math.max(k.mod.wis, k.mod.cha) : k.mod.int;
      p.points += am + (+c[t === 'force' ? 'fpBonus' : 'tpBonus'] || 0);
      p.points = Math.max(p.points, 0);
    }
    k.cast[t] = p;
  }
  k.dc = {
    lgt: 8 + k.prof + k.mod.wis, drk: 8 + k.prof + k.mod.cha, uni: 8 + k.prof + Math.max(k.mod.wis, k.mod.cha), tec: 8 + k.prof + k.mod.int };
  k.atkBonus = { lgt: k.prof + k.mod.wis, drk: k.prof + k.mod.cha, uni: k.prof + Math.max(k.mod.wis, k.mod.cha), tec: k.prof + k.mod.int };
  // superiority
  let sl = 0, sls = 0, sk = 0, sd = 0;
  c.classes.forEach(x => {
    const cl = D.classes[x.id]; if (!cl) return;
    const prog = Math.max(cl.sup || 0, D.archetypes[x.arch]?.sup || 0); const lv = Math.min(+x.level || 0, 20);
    if (prog) { sl += lv * prog; sls += lv; sk += SUP_KNOWN[Math.round(lv * prog)]; sd += Math.round(SUP_DICE[lv] * prog); }
  });
  k.sup = { dice: sd, die: SUP_SIZE[Math.min(Math.round(sls), 20)], known: sk,
    dcPhys: 8 + k.prof + Math.max(k.mod.str, k.mod.dex, k.mod.con), dcMent: 8 + k.prof + Math.max(k.mod.int, k.mod.wis, k.mod.cha) };
  // HP
  let hp = 0;
  c.classes.forEach((x, i) => {
    const cl = D.classes[x.id]; if (!cl) return; const hd = +cl.hd.slice(1);
    for (let l = 1; l <= (+x.level || 0); l++) hp += (i === 0 && l === 1 ? hd : (c.hpRolls?.[x.id + ':' + l] ?? hd / 2 + 1)) + k.mod.con;
  });
  k.hpMax = c.hp.override ? +c.hp.override : Math.max(1, hp + (+c.hp.maxBonus || 0));
  k.hitDice = {};
  c.classes.forEach(x => { const cl = D.classes[x.id]; if (cl) k.hitDice[cl.hd] = (k.hitDice[cl.hd] || 0) + (+x.level || 0); });
  // AC
  const eq = c.inv.filter(i => i.eq).map(i => ({ ...i, it: D.items[i.id] }));
  const armor = eq.find(i => i.it && ['light', 'medium', 'heavy'].includes(i.it.aty));
  const shield = eq.find(i => i.it && i.it.aty === 'shield');
  let ac;
  if (armor) {
    const t = armor.it.aty; const base = +armor.it.ac || 10;
    ac = base + (t === 'light' ? k.mod.dex : t === 'medium' ? Math.min(k.mod.dex, 2) : 0);
    k.armorName = armor.it.n;
    if (armor.it.str && k.score.str < armor.it.str) k.armorWarn = `Needs STR ${armor.it.str}: speed -10 ft`;
  } else if (c.acMode === 'berserker') ac = 10 + k.mod.dex + k.mod.con;
  else if (c.acMode === 'monk') ac = 10 + k.mod.dex + k.mod.wis;
  else ac = 10 + k.mod.dex;
  if (shield) ac += +shield.it.ac || 0;
  k.ac = ac + (+c.acBonus || 0);
  k.init = k.mod.dex + (+c.initBonus || 0);
  k.speed = (sp?.mv?.walk ?? 30) + (+c.speedBonus || 0);
  k.skill = s => {
    const p = c.skills[s] || 0; return k.mod[SKILLS[s][1]] + Math.floor(p * k.prof);
  };
  k.passive = 10 + k.skill('prc');
  k.features = gatherFeatures(c, k);
  // superiority dice / maneuvers granted by feats, styles and masteries
  k.supGrants = [];
  k.features.filter(o => ['feat', 'fightingstyle', 'fightingmastery', 'invocation', 'species', 'custom'].includes(o.f.c)).forEach(o => {
    const t = stripTags(o.f.d);
    if (!/\bgain one superiority die\b/i.test(t)) return;
    const had = k.sup.dice > 0;
    const dice = had && /instead gain two additional superiority dice/i.test(t) ? 2 : 1;
    const known = /learn one maneuver/i.test(t) ? (k.sup.known > 0 && /instead learn three maneuvers/i.test(t) ? 3 : 1) : 0;
    k.sup.dice += dice; k.sup.known += known; k.supGrants.push(`${o.f.n} (+${dice} ${dice > 1 ? 'dice' : 'die'}${known ? `, +${known} maneuver${known > 1 ? 's' : ''}` : ''})`);
    if (!k.sup.die) k.sup.die = /changes as you gain levels/i.test(t) ? SUP_SIZE[Math.min(k.lvl, 20)] : 'd4';
  });
  k.sup.dice += +c.supBonus || 0; k.sup.known += +c.supKnownBonus || 0;
  if (k.sup.dice && !k.sup.die) k.sup.die = 'd4';
  return k;
}

function evalFormula(f, k) {
  if (f == null) return null;
  let s = String(f).replace(/@attributes\.prof/g, k.prof).replace(/@abilities\.(\w+)\.mod/g, (m, a) => k.mod[a] ?? 0)
    .replace(/@scale\.([\w-]+)\.([\w-]+)/g, (m, cl, id) => k.scale(cl, id) ?? 0)
    .replace(/@classes\.([\w-]+)\.levels/g, (m, cl) => k.clsLevel[cl] || 0).replace(/@details\.level/g, k.lvl);
  if (!/^[\d\s+\-*/().,maxinroudflce]*$/.test(s)) return null;
  try { return Math.max(0, Math.floor(Function('max', 'min', 'round', 'floor', 'ceil', '"use strict";return (' + s + ')')(Math.max, Math.min, Math.round, Math.floor, Math.ceil))); }
  catch (e) { return null; }
}

function gatherFeatures(c, k) {
  const out = []; const seen = new Set();
  const add = (id, src, lv, kind) => { if (!D.features[id] || seen.has(id)) return; seen.add(id); out.push({ id, f: D.features[id], src, lv, kind }); };
  c.classes.forEach(x => {
    const cl = D.classes[x.id]; if (!cl) return;
    for (const l of Object.keys(cl.f).map(Number).sort((a, b) => a - b)) if (l <= x.level) cl.f[l].forEach(id => add(id, cl.n, l, 'class'));
    const ar = D.archetypes[x.arch];
    if (ar) for (const l of Object.keys(ar.f).map(Number).sort((a, b) => a - b)) if (l <= x.level) ar.f[l].forEach(id => add(id, ar.n, l, 'archetype'));
    Object.values(x.choices || {}).flat().forEach(id => add(id, cl.n, null, 'option'));
    Object.values(x.archChoices || {}).flat().forEach(id => add(id, ar?.n || cl.n, null, 'option'));
  });
  const sp = D.species[c.species];
  (sp?.f || []).forEach(id => add(id, sp.n, null, 'species'));
  c.extra.forEach(id => add(id, 'Chosen', null, 'extra'));
  (c.custom || []).forEach(f => { if (f && f.n) { out.push({ id: f.id, f: { n: f.n, d: f.d, a: f.a || [], c: 'custom', u: f.u, fx: f.fx, adv: f.adv }, src: f.g || 'Custom', lv: null, kind: 'custom' }); } });
  out.forEach(o => { o.max = o.f.u ? evalFormula(o.f.u[0], k) : null; o.per = o.f.u?.[1]; });
  return out;
}

/* ---------------- render plumbing ---------------- */
let K = null;
function render() {
  const sel = $('#charSelect');
  sel.innerHTML = store.chars.map(c => `<option value="${c.id}" ${c.id === store.cur ? 'selected' : ''}>${esc(c.name)}${c.classes.length ? ' · ' + esc(classLine(c)) : ''}</option>`).join('') || '<option>No characters yet</option>';
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === store.tab));
  const c = C();
  const v = $('#view');
  if (!c && store.tab === 'library') { v.innerHTML = renderLibrary(null); return; }
  if (!c) { v.innerHTML = `<div class="empty"><h2>Welcome!</h2><p>Make a character to get started. Everything saves in this browser automatically, and you can export a file to share it.</p><button class="primary" data-act="new">Create a character</button></div>`; return; }
  K = calc(c);
  const fn = { sheet: renderSheet, actions: renderActions, features: renderFeatures, powers: renderPowers, inventory: renderInventory, levelup: renderLevelUp, library: renderLibrary, dice: renderDice, build: renderBuild, want: renderWant, description: renderDescription, notes: renderNotesTab, calc: renderCalc, share: renderShare }[store.tab] || renderSheet;
  const lb = $('#tabs [data-tab=levelup]'); if (lb) lb.innerHTML = 'Level Up' + (canLevel(c, K) ? ' <span class="badge">!</span>' : pending(c, K).length ? ` <span class="badge soft">${pending(c, K).length}</span>` : '');
  const y = window.scrollY;
  v.innerHTML = fn(c, K);
  window.scrollTo(0, y);
}
const commit = () => { save(); render(); };
function classLine(c) { return c.classes.map(x => `${D.classes[x.id]?.n || '?'} ${x.level}`).join(' / '); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('hidden'), 1800); }
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.remove('hidden'); const i = $('#modalBody input'); if (i) i.focus(); }
function closeModal() { $('#modal').classList.add('hidden'); }

/* ---------------- small widgets ---------------- */
function usesBoxes(key, max, used, econ) {
  if (!max) return '';
  if (max > 12) return `<span class="uses"><button class="small" data-act="use" data-k="${key}" data-d="1">−</button><b>${max - used}/${max}</b><button class="small" data-act="use" data-k="${key}" data-d="-1">+</button></span>`;
  let h = '<span class="uses">';
  for (let i = 0; i < max; i++) h += `<span class="box ${i < used ? 'used' : ''}" data-act="usebox" data-k="${key}" data-i="${i}" ${econ ? `data-econ="${econ}"` : ''} title="Click to mark used/unused"></span>`;
  return h + '</span>';
}
function tags(a) { return (a || []).filter(t => ECON[t]).map(t => `<span class="tag ${t}">${ECON[t][0].split(' (')[0]}</span>`).join(''); }
function perLabel(p) { return { sr: 'short rest', lr: 'long rest', day: 'day', charges: 'charges' }[p] || p; }

function featureCard(o, c, opts = {}) {
  const used = c.uses[o.id] || 0; const spent = o.max && used >= o.max;
  return `<details class="card ${spent ? 'spent' : ''}" ${opts.open ? 'open' : ''}>
    <summary><span class="t">${esc(o.f.n)}</span>${tags(o.f.a)}<span class="tag">${esc(o.src)}${o.lv ? ' ' + o.lv : ''}</span>
      ${o.max ? `<span class="spacer"></span><span class="small muted">${perLabel(o.per)}</span>${usesBoxes(o.id, o.max, used, opts.econ)}` : ''}
      ${fxChips(o.f)}${featRoll(o)}${(o.f.adv || []).some(a => a.when === 'use') ? `<button class="small" data-act="applyadv" data-id="${o.id}" data-econ="${opts.econ || ''}">⚡ Apply</button>` : ''}${(o.f.adv || []).map(a => `<span class="tag ${a.kind === 'adv' ? 'advt' : 'dist'}" title="${esc(a.text)}">${a.kind.toUpperCase()}</span>`).join('')}${opts.remove ? `<button class="small danger" data-act="rmextra" data-id="${o.id}">Remove</button>` : ''}</summary>
    <div class="body">${o.f.r ? `<p class="small muted">Requires: ${esc(o.f.r)}</p>` : ''}${o.f.d || '<p class="muted">No description.</p>'}</div></details>`;
}

function featRoll(o) {
  if (!K || !o.f.dm?.length) return '';
  const f = o.f.dm.map(x => resolveFormula(x[0], K, Math.max(K.mod.str, K.mod.dex))).join(' + ');
  const sp = parseFormula(f); if (!sp || !sp.dice.length) return '';
  return rbtn('rolldmg', { n: o.f.n, f }, fmtSpec(sp));
}
function powerCost(p) { return p.l ? p.l + 1 : 0; }
function canCast(c, k, p, lvl = p.l) {
  const cast = k.cast[p.k]; if (!cast.classes) return [false, `You have no ${p.k}casting`];
  if (lvl > cast.maxPower) return [false, `Above your max power level (${cast.maxPower})`];
  const left = cast.points - (p.k === 'force' ? c.fpUsed : c.tpUsed);
  if (lvl && left < lvl + 1) return [false, `Needs ${lvl + 1} points (${left} left)`];
  if (lvl >= cast.limit && c.highUsed[p.k + lvl]) return [false, `Level ${lvl} already used this long rest`];
  return [true, ''];
}
function powerCard(id, c, k, opts = {}) {
  const p = D.powers[id]; if (!p) return '';
  const [ok, why] = canCast(c, k, p);
  const school = SCHOOL[p.sch] || p.sch;
  const dc = k.dc[p.sch] ?? k.dc.tec, atk = k.atkBonus[p.sch] ?? k.atkBonus.tec;
  const at = p.at === 'bonus' ? 'bonus' : p.at === 'reaction' ? 'reaction' : p.at === 'action' ? 'action' : null;
  const cast = k.cast[p.k];
  const lvls = []; for (let l = Math.max(p.l, 1); l <= cast.maxPower; l++) lvls.push(l);
  return `<details class="card ${opts.dim && !ok ? 'spent' : ''}">
    <summary><span class="t">${esc(p.n)}</span>${at ? `<span class="tag ${at}">${ECON[at][0]}</span>` : `<span class="tag">${esc(p.at || '')}</span>`}
      <span class="tag">${p.l ? 'Level ' + p.l : 'At-will'} · ${school}</span>${p.conc ? '<span class="tag conc">Concentration</span>' : ''}
      ${p.sv ? `<span class="tag">${p.sv.toUpperCase()} save DC ${dc}</span>` : ''}${/pak|sak/.test(p.atk || '') ? rbtn('rollpatk', { id }, 'Attack ' + sgn(atk)) : ''}${p.dm?.length && parseFormula(powerDamage(p, k, p.l)) ? rbtn('rollpdmg', { id }, p.atk === 'heal' ? 'Heal' : 'Damage') : ''}
      <span class="spacer"></span>
      ${opts.cast ? (p.l ? `<select data-castlvl="${id}" class="small">${lvls.map(l => `<option value="${l}">Lv ${l} (${l + 1} pts)</option>`).join('')}</select>` : '') + `<button class="small primary" data-act="cast" data-id="${id}" ${ok ? '' : 'disabled'} title="${esc(why)}">Cast</button>` : ''}
      ${opts.remove ? `<button class="small danger" data-act="rmpower" data-id="${id}">Remove</button>` : ''}
    </summary>
    <div class="body"><p class="small muted">Casting time: ${esc(p.ac || '')} ${esc(p.at || '')}${p.cond ? ' (' + esc(p.cond) + ')' : ''} · Range: ${esc(p.rg || '—')} · Duration: ${esc(p.du || '—')}${p.req ? ' · Prerequisite: ' + esc(p.req) : ''}</p>
    ${!ok && opts.cast ? `<p class="warn small">${esc(why)}</p>` : ''}${p.d}</div></details>`;
}

function weaponInfo(i, k) {
  const it = D.items[i.id]; if (!it || !it.dmg) return null;
  const pr = it.pr || {}; const ranged = it.at === 'rwak';
  const abil = pr.fin ? (k.mod.str >= k.mod.dex ? 'str' : 'dex') : ranged ? 'dex' : 'str';
  const m = k.mod[abil]; const prof = i.np ? 0 : k.prof;
  const fmt = s => String(s).replace(/@mod/g, m).replace(/\+\s*-/g, '- ').replace(/\s+/g, ' ').trim();
  const dmg = it.dmg.map(([f, t]) => `${fmt(f)} ${t || ''}`).join(' + ');
  const props = Object.keys(pr).filter(p => p !== 'ran' && D.props[p]?.n).map(p => { const n = D.props[p].n; const v = typeof pr[p] === 'number' ? pr[p] : '';
    return n.includes('{value}') ? n.replace('{value}', v) : n + (v !== '' && v !== 1 ? ' ' + v : ''); });
  const rng = it.rg && it.rg[0] ? `${it.rg[0]}${it.rg[1] ? '/' + it.rg[1] : ''} ft` : typeof pr.ran === 'number' ? `${pr.ran}/${pr.ran * 4} ft` : ranged ? 'Ranged' : 'Melee';
  const dmgF = it.dmg.map(([f]) => fmt(f)).join(' + ');
  return { dmgF, verF: it.ver ? fmt(it.ver) : '', name: i.name || it.n, hit: m + prof + (+i.atk || 0), dmg, ver: it.ver ? fmt(it.ver) : '', props, rng, light: !!pr.lgt, abil, reload: pr.rel };
}

/* ---------------- collapsible sections ---------------- */
const isCol = key => !!(store.col || {})[key];
const colH = (key, title, tag = 'div', cls = 'section-h', extra = '') => `<${tag} class="${cls} colh ${isCol(key) ? 'closed' : ''}" data-collapse="${esc(key)}"><span class="car">▾</span>${title}${extra}</${tag}>`;

/* ---------------- SHEET ---------------- */
function resource(label, cur, max, color, act, extra = '') {
  const pct = max ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  return `<div class="res"><div class="top"><span>${label}</span><span class="num">${cur} / ${max}</span></div>
    <div class="bar"><div style="width:${pct}%;background:var(${color})"></div></div>
    ${act ? `<div class="row" style="margin-top:6px"><button class="small" data-act="${act}" data-d="1">Spend 1</button><button class="small" data-act="${act}" data-d="-1">Regain 1</button>${extra}</div>` : ''}</div>`;
}
function renderSheet(c, k) {
  const sp = D.species[c.species], bg = D.backgrounds[c.background];
  const hpCur = c.hp.cur ?? k.hpMax;
  const fp = k.cast.force, tp = k.cast.tech;
  const hdRows = Object.entries(k.hitDice).map(([d, n]) => { const u = c.hdUsed[d] || 0; return `<div class="row"><b>${n - u}/${n}</b> ${d} <button class="small" data-act="hd" data-die="${d}" ${n - u <= 0 ? 'disabled' : ''}>Spend</button></div>`; }).join('');
  return `
  <div class="hero"><div><div class="name">${esc(c.name)}</div><div class="muted origin">${sp ? `<a href="#" data-act="origin" data-t="species" data-id="${c.species}">${esc(sp.n)}</a>` : 'No species'} · ${c.classes.map(x => D.classes[x.id] ? `<a href="#" data-act="origin" data-t="class" data-id="${x.id}">${esc(D.classes[x.id].n)} ${x.level}</a>${D.archetypes[x.arch] ? ` (<a href="#" data-act="origin" data-t="arch" data-id="${x.arch}">${esc(D.archetypes[x.arch].n)}</a>)` : ''}` : '').join(' / ')} · ${bg ? `<a href="#" data-act="origin" data-t="background" data-id="${c.background}">${esc(bg.n)}</a>` : 'No background'}</div>${xpBar(c, k)}</div>
    <span class="spacer"></span>
    <button class="credits" data-act="credits" title="Adjust your credits">💰 ${(+c.credits || 0).toLocaleString()} cr</button>
    <button class="credits party" data-act="pcredits" title="Adjust party credits">🚀 Party ${(+c.partyCredits || 0).toLocaleString()} cr</button>
    <label class="row small"><input type="checkbox" data-f="insp" ${c.insp ? 'checked' : ''}> Inspiration</label>
    <button data-act="short">Short rest</button><button class="primary" data-act="long">Long rest</button></div>
  <div class="stats">${ABIL.map(a => `<div class="stat roll" data-act="rollcheck" data-l="${ABN[a]} check" data-m="${k.mod[a]}" title="Roll a ${ABN[a]} check"><div class="lbl">${ABN[a]}</div><div class="mod">${sgn(k.mod[a])}</div><div class="score">${k.score[a]}</div></div>`).join('')}</div>
  <div class="pills" style="margin:12px 0">
    <div class="pill"><div class="v">${k.ac}</div><div class="l">Armor Class</div></div>
    <div class="pill roll" data-act="rollcheck" data-l="Initiative" data-m="${k.init}" title="Roll initiative"><div class="v">${sgn(k.init)}</div><div class="l">Initiative 🎲</div></div>
    <div class="pill"><div class="v">${k.speed} ft</div><div class="l">Speed</div></div>
    <div class="pill"><div class="v">+${k.prof}</div><div class="l">Proficiency</div></div>
    <div class="pill"><div class="v">${k.passive}</div><div class="l">Passive Perception</div></div>
    <div class="pill"><div class="v">${k.lvl}</div><div class="l">Level</div></div>
  </div>
  ${k.armorWarn ? `<p class="warn small">${esc(k.armorWarn)}</p>` : ''}
  <div class="grid g3">
    <div class="panel"><h3>Hit Points</h3>
      ${resource('HP', hpCur, k.hpMax, hpCur / k.hpMax < .34 ? '--red' : '--green')}
      <div class="row"><input type="number" id="hpAmt" placeholder="amt" min="0"><button data-act="dmg" class="danger">Damage</button><button data-act="heal">Heal</button></div>
      <div class="row" style="margin-top:8px">Temp HP <input type="number" data-f="hp.temp" value="${c.hp.temp || 0}" min="0"></div>
      <h3 style="margin-top:12px">Hit Dice</h3>${hdRows}
      ${hpCur <= 0 ? `<h3 style="margin-top:12px">Death Saves</h3><div class="row">Successes ${[0, 1, 2].map(i => `<span class="box ${i < c.death.s ? '' : 'used'}" data-act="death" data-t="s" data-i="${i}"></span>`).join('')} Failures ${[0, 1, 2].map(i => `<span class="box ${i < c.death.f ? '' : 'used'}" data-act="death" data-t="f" data-i="${i}"></span>`).join('')}</div>` : ''}
    </div>
    <div class="panel"><h3>Power & Resources</h3>
      ${fp.classes ? resource('Force points', fp.points - c.fpUsed, fp.points, '--blue', 'fp') + `<p class="small muted">Max power level ${fp.maxPower} · DC light ${k.dc.lgt} / dark ${k.dc.drk} / univ ${k.dc.uni} · Attack ${sgn(k.atkBonus.lgt)}/${sgn(k.atkBonus.drk)}</p>` : ''}
      ${tp.classes ? resource('Tech points', tp.points - c.tpUsed, tp.points, '--purple', 'tp') + `<p class="small muted">Max power level ${tp.maxPower} · Tech DC ${k.dc.tec} · Attack ${sgn(k.atkBonus.tec)}</p>` : ''}
      ${k.sup.dice ? resource(`Superiority dice (${k.sup.die})`, k.sup.dice - c.supUsed, k.sup.dice, '--orange', 'sup') + `<p class="small muted">Maneuver DC physical ${k.sup.dcPhys} / mental ${k.sup.dcMent}${k.supGrants.length ? ' · Includes ' + esc(k.supGrants.join(', ')) : ''}</p>` : ''}
      ${!fp.classes && !tp.classes && !k.sup.dice ? '<p class="muted small">No force points, tech points or superiority dice for this build.</p>' : ''}
      ${c.conc ? `<p>Concentrating on <b>${esc(c.conc)}</b> <button class="small" data-act="endconc">End</button></p>` : ''}
      ${k.scales.length ? `<h3 style="margin-top:10px">Class values</h3><div class="list">${k.scales.map(s => `<div class="li"><span>${esc(s.t)}</span><span class="spacer"></span><b>${esc(s.v)}</b></div>`).join('')}</div>` : ''}
    </div>
    <div class="panel"><h3>Conditions</h3>
      <div>${c.conds.map(n => `<span class="cond"><a href="#" data-act="condone" data-n="${esc(n)}">${esc(n)}</a> <button class="small" data-act="rmcond" data-n="${esc(n)}">✕</button></span>`).join('') || '<span class="muted small">None</span>'}</div>
      <div class="row" style="margin-top:8px"><select id="condSel"><option value="">Add condition…</option>${Object.values(D.conditions).filter(x => x.n !== 'Exhaustion').map(x => `<option>${esc(x.n)}</option>`).join('')}</select><button class="small" data-act="addcond">Add</button><button class="small" data-act="condinfo">Rules</button></div>
      <div class="row" style="margin-top:8px">Exhaustion level <input type="number" min="0" max="6" data-f="exh" value="${c.exh}">${c.exh > 0 ? '<a href="#" data-act="condone" data-n="Exhaustion" class="small">rules</a>' : ''}</div>
      ${advPanel(c)}
    </div>
  </div>
  <div class="grid g2" style="margin-top:12px">
    <div class="panel"><h3>Saving Throws</h3><div class="list">${ABIL.map(a => { const p = k.saves.has(a); return `<div class="li"><span class="dot ${p ? 'p1' : ''}" data-act="togsave" data-a="${a}" title="Toggle proficiency"></span><span>${ABN[a]}</span><span class="spacer"></span><button class="small roll" data-act="rollcheck" data-l="${ABN[a]} save" data-m="${k.mod[a] + (p ? k.prof : 0)}">🎲 ${sgn(k.mod[a] + (p ? k.prof : 0))}</button></div>`; }).join('')}</div></div>
    <div class="panel"><h3>Skills <span class="muted small" style="text-transform:none;letter-spacing:0">(tap the dot: proficient → expertise → half → none)</span></h3><div class="list">${Object.entries(SKILLS).map(([s, [n, a]]) => { const p = c.skills[s] || 0; return `<div class="li"><span class="dot ${p === 1 ? 'p1' : p === 2 ? 'p2' : p === .5 ? 'half' : ''}" data-act="togskill" data-s="${s}"></span><span>${n} <span class="muted small">${a.toUpperCase()}</span></span><span class="spacer"></span><button class="small roll" data-act="rollcheck" data-l="${n}" data-m="${k.skill(s)}">🎲 ${sgn(k.skill(s))}</button></div>`; }).join('')}</div></div>
  </div>`;
}

/* ---------------- ACTIONS ---------------- */
function attacksPerAction(k) { return 1 + k.features.filter(o => /^(Greater )?Extra Attack$/.test(o.f.n)).length; }
function useEcon(c, e, k) {
  if (!['action', 'bonus', 'reaction'].includes(e)) return;
  if (e === 'action' && k) { c.turn.attacks = (c.turn.attacks || 0); }
  c.turn[e] = true; (store.col ||= {})['act:' + e] = true;
}
function castPop(p, lvl, k) {
  const pop = $('#rollpop'); const f = powerDamage(p, k, lvl); const canRoll = f && parseFormula(f);
  const atk = /pak|sak/.test(p.atk || ''); const dc = k.dc[p.sch] ?? k.dc.tec;
  pop.innerHTML = `<button class="modal-x" data-act="closeroll">✕</button><div class="rl">Cast ${esc(p.n)}${lvl ? ` at level ${lvl}` : ''}</div>
    <div class="rnote">${lvl ? `${lvl + 1} ${p.k} points spent. ` : ''}${p.sv ? `Targets make a ${p.sv.toUpperCase()} save against DC ${dc}.` : ''}${p.conc ? ' Concentration.' : ''}</div><div class="rfollow row"></div>`;
  const fol = [];
  if (atk) fol.push(['Roll attack ' + sgn(k.atkBonus[p.sch] ?? k.atkBonus.tec), () => rollAttack(p.n, k.atkBonus[p.sch] ?? k.atkBonus.tec, canRoll ? f : null)]);
  else if (canRoll) fol.push([p.atk === 'heal' ? 'Roll healing' : 'Roll damage', () => rollDice(p.n + (p.atk === 'heal' ? ' healing' : ' damage'), parseFormula(f), { note: p.sv ? `${p.sv.toUpperCase()} save DC ${dc}` : '' })]);
  pop.querySelector('.rfollow').innerHTML = fol.map(([l], i) => `<button class="primary small" data-act="follow" data-i="${i}">${esc(l)}</button>`).join('');
  pop._follow = fol.map(x => x[1]); pop.classList.remove('hidden');
}
function renderActions(c, k) {
  const q = (store.aq || '').toLowerCase();
  const onlyAvail = store.onlyAvail !== false;
  const match = (n, d) => !q || n.toLowerCase().includes(q) || stripTags(d).toLowerCase().includes(q);
  const weapons = c.inv.filter(i => i.eq && D.items[i.id]?.dmg).map(i => weaponInfo(i, k)).filter(Boolean);
  const out = [];
  for (const econ of ['action', 'bonus', 'reaction', 'trigger']) {
    let html = '';
    const std = STD_ACTIONS[econ].filter(([n, d]) => match(n, d));
    if (std.length) html += `<div class="chips">${std.map(([n, d]) => `<span class="chip" data-act="${econ === 'trigger' ? 'info' : 'stduse'}" data-e="${econ}" data-t="${esc(n)}" data-d="${esc(d)}" title="${esc(d)}">${esc(n)}${econ === 'trigger' ? '' : ` <span class="qi" data-act="info" data-t="${esc(n)}" data-d="${esc(d)}">?</span>`}</span>`).join('')}</div>`;
    if (econ === 'action') {
      const w = weapons.filter(x => match(x.name, ''));
      if (w.length) html += `<div class="panel" style="margin-bottom:8px"><h3>Weapon attacks</h3>${w.map(x => `<div class="li"><b>${esc(x.name)}</b>${rbtn('rollatk', { n: x.name, b: x.hit, f: x.dmgF, e: 'action' }, 'Attack')}${rbtn('rolldmg', { n: x.name, f: x.dmgF }, 'Damage')}${x.verF ? rbtn('rolldmg', { n: x.name + ' (two-handed)', f: x.verF }, '2H') : ''}<span class="atk">${sgn(x.hit)} to hit</span><span>${esc(x.dmg)}${x.ver ? ` <span class="muted">(${esc(x.ver)} two-handed)</span>` : ''}</span><span class="muted small">${esc(x.rng)}${x.props.length ? ' · ' + esc(x.props.join(', ')) : ''}</span></div>`).join('')}</div>`;
      else if (!q) html += `<p class="muted small">Equip a weapon on the Inventory tab to see its attack here.</p>`;
    }
    if (econ === 'bonus') {
      const lw = weapons.filter(x => x.light);
      if (lw.length >= 2 && !q) html += `<p class="small">You're holding ${lw.length} light weapons, so two-weapon fighting is available.</p>`;
      const rl = weapons.filter(x => x.reload);
      if (rl.length && !q) html += `<p class="small">Reload (action or bonus action, needs a free hand): ${rl.map(x => `${esc(x.name)} holds ${x.reload} shots`).join(', ')}.</p>`;
    }
    const feats = k.features.filter(o => o.f.a.includes(econ) && match(o.f.n, o.f.d)).map(o => ({ o, ok: !o.max || (c.uses[o.id] || 0) < o.max }));
    const fShow = feats.filter(x => !onlyAvail || x.ok);
    const powers = c.powers.map(id => D.powers[id]).filter(p => p && ((econ === 'action' && p.at === 'action') || (econ === 'bonus' && p.at === 'bonus') || (econ === 'reaction' && p.at === 'reaction')) && match(p.n, p.d));
    const pIds = c.powers.filter(id => powers.includes(D.powers[id]));
    const pShow = pIds.filter(id => !onlyAvail || canCast(c, k, D.powers[id])[0]);
    if (fShow.length) html += `<h3 class="muted small" style="margin:10px 0 6px">FEATURES & OPTIONS</h3>` + fShow.map(x => featureCard(x.o, c, { econ })).join('');
    if (pShow.length) html += `<h3 class="muted small" style="margin:10px 0 6px">POWERS</h3>` + pShow.map(id => powerCard(id, c, k, { cast: true, dim: true })).join('');
    const hidden = (feats.length - fShow.length) + (pIds.length - pShow.length);
    if (hidden) html += `<p class="small muted">${hidden} more hidden because they're used up or out of points. Untick “Only what I can use now” to see them.</p>`;
    const [label, color] = ECON[econ];
    const usedFlag = econ !== 'trigger' && c.turn[econ];
    const apa = attacksPerAction(k); const atkN = c.turn.attacks || 0;
    const extra = (econ === 'action' && atkN && apa > 1 ? ` <span class="tag">attack ${atkN} of ${apa}</span>` : '') + (usedFlag ? ' <span class="tag">used this turn</span>' : '');
    const ck = 'act:' + econ;
    out.push(colH(ck, `<span class="sw" style="background:var(${color})"></span>${label}`, 'div', 'section-h', extra) + (isCol(ck) ? '' : `<div class="${usedFlag ? 'locked' : ''}">${usedFlag ? `<p class="small warn">You've used your ${label.toLowerCase()} this turn. Tap ${label} at the top or New turn to unlock.</p>` : ''}${html || '<p class="muted small">Nothing here.</p>'}</div>`));
  }
  const fp = k.cast.force, tp = k.cast.tech;
  return `
  <div class="turnbar">
    ${['action', 'bonus', 'reaction'].map(e => `<button class="econ ${e} ${c.turn[e] ? 'used' : ''}" data-act="turn" data-e="${e}">${ECON[e][0]}</button>`).join('')}
    <button data-act="newturn">New turn</button>
    <span class="spacer"></span>
    ${fp.classes ? `<span class="tag">FP ${fp.points - c.fpUsed}/${fp.points}</span>` : ''}${tp.classes ? `<span class="tag">TP ${tp.points - c.tpUsed}/${tp.points}</span>` : ''}${k.sup.dice ? `<span class="tag">Sup ${k.sup.dice - c.supUsed}/${k.sup.dice} ${k.sup.die}</span>` : ''}
  </div>
  <div class="row" style="margin-bottom:6px"><input id="aq" placeholder="Search actions…" value="${esc(store.aq || '')}" style="flex:1;min-width:180px"><label class="row small"><input type="checkbox" id="onlyAvail" ${onlyAvail ? 'checked' : ''}> Only what I can use now</label></div>
  <p class="small muted">Using something under Action, Bonus Action or Reaction marks it spent and folds that section away; tap the button at the top or New turn to unlock it. Features are sorted by what they cost to use, read from their rules text, so a feature that offers more than one use can show up in more than one place.</p>
  ${out.join('')}`;
}

/* ---------------- FEATURES ---------------- */
function renderFeatures(c, k) {
  const groups = {};
  k.features.forEach(o => { const g = o.kind === 'extra' ? plural(CAT_LABEL[o.f.c] || 'Other') : o.src; (groups[g] ||= []).push(o); });
  const bg = D.backgrounds[c.background];
  const choiceUI = c.classes.map((x, ci) => {
    const cl = D.classes[x.id]; if (!cl) return '';
    const rows = [];
    const mk = (src, store_, key) => (src?.ch || []).forEach((ch, i) => {
      const allowed = Object.entries(ch.lv).reduce((a, [l, n]) => a + (+l <= x.level ? n : 0), 0); if (!allowed) return;
      const have = (x[store_][i] || []).length;
      rows.push(`<div class="li"><span>${esc(ch.t)}</span><span class="spacer"></span><span class="${have < allowed ? 'warn' : 'muted'}">${have}/${allowed} chosen</span><button class="small" data-act="choose" data-ci="${ci}" data-store="${store_}" data-i="${i}">Choose</button></div>`);
    });
    mk(cl, 'choices'); mk(D.archetypes[x.arch], 'archChoices');
    return rows.join('');
  }).join('');
  return `
  <div class="row" style="margin-bottom:10px"><h2 style="margin:0">Features & Traits</h2><span class="spacer"></span>
    <button data-act="addfeat" data-cat="feat">+ Feat</button><button data-act="addfeat" data-cat="fightingstyle">+ Fighting style</button>
    <button data-act="addfeat" data-cat="fightingmastery">+ Mastery</button><button data-act="addfeat" data-cat="lightsaberform">+ Lightsaber form</button>
    <button data-act="addfeat" data-cat="maneuver">+ Maneuver</button><button data-act="addfeat" data-cat="">+ Any list…</button></div>
  ${choiceUI ? `<div class="panel" style="margin-bottom:12px">${colH('feat-choices', 'Class choices', 'h3', '')}${isCol('feat-choices') ? '' : `<div class="list">${choiceUI}</div>`}</div>` : ''}
  ${k.sup.known ? `<p class="small muted">Maneuvers known: ${k.features.filter(o => o.f.c === 'maneuver').length} / ${k.sup.known}</p>` : ''}
  <div class="row small" style="margin:6px 0"><button class="small" data-act="colall" data-p="feat:" data-v="1">Collapse all</button><button class="small" data-act="colall" data-p="feat:" data-v="0">Expand all</button></div>
  ${Object.entries(groups).map(([g, list]) => colH('feat:' + g, esc(g), 'div', 'section-h', ` <span class="colcount">${list.length}</span>`) + (isCol('feat:' + g) ? '' : list.map(o => featureCard(o, c, { remove: o.kind === 'extra' })).join(''))).join('')}
  ${bg ? colH('feat:bg', 'Background: ' + esc(bg.n)) + (isCol('feat:bg') ? '' : `<details class="card"><summary><span class="t">${esc(bg.fn)}</span></summary><div class="body">${bg.ft}</div></details>`) : ''}
  ${!k.features.length ? '<div class="empty">Pick a species and class on the Build tab to see features.</div>' : ''}`;
}

/* ---------------- POWERS ---------------- */
function renderPowers(c, k) {
  const sec = [];
  for (const t of ['force', 'tech']) {
    const cast = k.cast[t];
    const mine = c.powers.filter(id => D.powers[id]?.k === t);
    if (!cast.classes && !mine.length) continue;
    const used = t === 'force' ? c.fpUsed : c.tpUsed;
    const byLvl = {}; mine.forEach(id => (byLvl[D.powers[id].l] ||= []).push(id));
    sec.push(`<div class="panel" style="margin-bottom:12px"><div class="row"><h2 style="margin:0">${t === 'force' ? 'Force' : 'Tech'} Powers</h2><span class="spacer"></span>
      <span class="${mine.length > cast.known ? 'warn' : 'muted'}">Known ${mine.length} / ${cast.known}</span>
      <button class="primary" data-act="addpower" data-k="${t}">+ Learn power</button></div>
      ${resource(`${t === 'force' ? 'Force' : 'Tech'} points`, cast.points - used, cast.points, t === 'force' ? '--blue' : '--purple', t === 'force' ? 'fp' : 'tp')}
      <p class="small muted">Max power level ${cast.maxPower}. Powers of level ${cast.limit} and up can each be cast once per long rest. Cost is power level + 1 points; at-will powers are free.
      ${t === 'force' ? `Save DC light ${k.dc.lgt} / dark ${k.dc.drk} / universal ${k.dc.uni}.` : `Save DC ${k.dc.tec}, attack ${sgn(k.atkBonus.tec)}.`}</p>
    </div>
    ${Object.keys(byLvl).sort((a, b) => a - b).map(l => `<div class="section-h">${+l ? 'Level ' + l : 'At-will'}</div>${byLvl[l].sort((a, b) => D.powers[a].n.localeCompare(D.powers[b].n)).map(id => powerCard(id, c, k, { cast: true, remove: true })).join('')}`).join('')}`);
  }
  return sec.join('') || `<div class="empty">This character has no force or tech casting. <button data-act="addpower" data-k="force">Add a force power anyway</button> <button data-act="addpower" data-k="tech">Add a tech power anyway</button></div>`;
}

/* ---------------- INVENTORY ---------------- */
const wtype = w => { const m = /^(simple|martial|exotic)(B|LW|VW)$/.exec(w || ''); return m ? `${m[1][0].toUpperCase() + m[1].slice(1)} ${{ B: 'blaster', LW: 'lightweapon', VW: 'vibroweapon' }[m[2]]}` : (w || ''); };
const GEAR_CATS = ['gear', 'consumable', 'explosive', 'ammo', 'kit', 'implement', 'gamingset', 'instrument'];
function invSection(i) { const it = D.items[i.id]; if (!it) return 'custom'; if (it.dmg) return 'weapons'; if (it.aty) return 'armor'; if (GEAR_CATS.includes(it.c)) return 'gear'; return 'other'; }
const INV_SECS = [['weapons', 'Weapons'], ['armor', 'Armor & shields'], ['gear', 'Gear'], ['other', 'Other (enhanced items)'], ['custom', 'Custom']];
const INV_SORTS = { name: ['Name', (i, it) => (i.name || it?.n || '').toLowerCase()], type: ['Type', (i, it) => it ? (it.aty ? it.aty : wtype(it.wt_) || it.c) : 'custom'], cost: ['Cost', (i, it) => +(it?.cost) || 0, 1], weight: ['Weight', (i, it) => +(it?.wt ?? i.wt) || 0, 1], eq: ['Equipped first', (i) => i.eq ? 0 : 1, 1] };
function renderInventory(c, k) {
  const wt = c.inv.reduce((a, i) => a + (+(D.items[i.id]?.wt ?? i.wt ?? 0) || 0) * (+i.qty || 1), 0);
  const secs = INV_SECS.map(([key, label]) => {
    const rows = c.inv.map((i, n) => ({ i, n, it: D.items[i.id] })).filter(r => invSection(r.i) === key);
    if (!rows.length) return '';
    const sk = (store.invSort ||= {})[key] || 'name'; const [, fn, num] = INV_SORTS[sk]; const dir = (store.invDir ||= {})[key] || 1;
    rows.sort((a, b) => { const va = fn(a.i, a.it), vb = fn(b.i, b.it); return (num ? va - vb : String(va).localeCompare(String(vb))) * dir; });
    const ck = 'inv:' + key;
    return `<div class="row" style="margin-top:14px">${colH(ck, label, 'div', 'section-h', ` <span class="colcount">${rows.length}</span>`)}<span class="spacer"></span>
      <select data-invsort="${key}">${Object.entries(INV_SORTS).map(([kk, [l]]) => `<option value="${kk}" ${kk === sk ? 'selected' : ''}>Sort: ${l}</option>`).join('')}</select><button class="small" data-act="invdir" data-s="${key}">${dir > 0 ? '▲' : '▼'}</button></div>
    ${isCol(ck) ? '' : `<div class="panel" style="padding:4px 8px"><table class="inv"><thead><tr><th>Eq.</th><th>Item</th><th class="opt">Type</th><th class="opt">Cost</th><th class="opt">Wt</th><th>Qty</th><th></th></tr></thead><tbody>
    ${rows.map(({ i, n, it }) => { const w = it?.dmg ? weaponInfo(i, k) : null;
      return `<tr><td><input type="checkbox" data-act="equip" data-n="${n}" ${i.eq ? 'checked' : ''}></td>
        <td><a href="#" data-act="iteminfo" data-n="${n}"><b>${esc(i.name || it?.n || '?')}</b></a>${it?.aty ? ` <span class="muted small">AC ${it.ac}</span>` : ''}
        ${w ? `<div class="small"><span class="atk">${sgn(w.hit)}</span> · ${esc(w.dmg)} · ${esc(w.rng)} <label class="muted"><input type="checkbox" data-act="np" data-n="${n}" ${i.np ? 'checked' : ''}> not proficient</label></div>` : ''}
        ${i.note ? `<div class="small muted">${esc(i.note)}</div>` : ''}</td>
        <td class="opt small muted">${esc(INV_SORTS.type[1](i, it))}</td><td class="opt small">${it?.cost != null && it?.cost !== '' ? esc(it.cost) + ' cr' : '—'}</td><td class="opt small">${esc(it?.wt ?? i.wt ?? '—')}</td>
        <td><input type="number" min="0" data-act="qty" data-n="${n}" value="${i.qty ?? 1}" style="width:60px"></td>
        <td><button class="small danger" data-act="rmitem" data-n="${n}">✕</button></td></tr>`; }).join('')}</tbody></table></div>`}`; }).join('');
  return `
  <div class="row" style="margin-bottom:10px"><h2 style="margin:0">Inventory</h2><span class="spacer"></span>
    <button class="credits" data-act="credits">💰 ${(+c.credits || 0).toLocaleString()} cr</button>
    <button class="primary" data-act="additem">+ Add item</button><button data-act="addcustom">+ Custom item</button></div>
  <p class="small muted">Total weight ${Math.round(wt * 10) / 10} lb · Carrying capacity ${k.score.str * 15} lb. Equipped armor, shields and weapons feed your AC and the Actions tab.</p>
  ${secs || '<div class="empty">Nothing yet. Add items from the full SW5e list or make your own.</div>'}`;
}

/* ---------------- BUILD ---------------- */
function opts(obj, cur, filter = () => true, blank = '—') {
  return `<option value="">${blank}</option>` + Object.entries(obj).filter(([id, v]) => filter(v)).sort((a, b) => a[1].n.localeCompare(b[1].n))
    .map(([id, v]) => `<option value="${id}" ${id === cur ? 'selected' : ''}>${esc(v.n)}${v.src && v.src !== 'PHB' ? ' (' + esc(v.src) + ')' : ''}</option>`).join('');
}
function renderBuild(c, k) {
  const sp = D.species[c.species], bg = D.backgrounds[c.background];
  const spAsi = Object.entries(k.speciesAsi).map(([a, n]) => `${a.toUpperCase()} ${sgn(n)}`).join(', ');
  const spChoices = (sp?.tr || []).filter(t => t.ch?.length || t.pts).map(t => t.pts ? `${t.pts} ability points of your choice (add them in Bonus below)` : t.ch.map(ch => `Choose ${ch.count}: ${ch.pool.map(p => SKILLS[p.split(':')[1]]?.[0] || p.split(':')[1]).join(', ')}`).join('; '));
  return `
  <h2>Build</h2>
  <div class="grid g2">
  <div class="panel"><h3>Identity</h3>
    <div class="formrow"><label>Name</label><input data-f="name" value="${esc(c.name)}"></div>
    <div class="formrow"><label>Player</label><input data-f="player" value="${esc(c.player)}"></div>
    <div class="formrow"><label>Species</label><select data-f="species">${opts(D.species, c.species)}</select></div>
    ${sp ? `<p class="small muted">Ability scores: ${spAsi || 'none fixed'}${spChoices.length ? '. ' + esc(spChoices.join('. ')) : ''}. Speed ${sp.mv?.walk ?? 30} ft${sp.se?.darkvision ? ', darkvision ' + sp.se.darkvision + ' ft' : ''}. <a href="#" data-act="speciesinfo">Read more</a></p>` : ''}
    <div class="formrow"><label>Background</label><select data-f="background">${opts(D.backgrounds, c.background)}</select></div>
    ${bg ? `<p class="small muted">Skills: ${esc(bg.sk)}. Tools: ${esc(bg.tool)}. Languages: ${esc(bg.lang)}.<br>Equipment: ${esc(bg.eq)}</p>` : ''}
    <div class="formrow"><label>Alignment</label><input data-f="alignment" value="${esc(c.alignment)}"></div>
  </div>
  <div class="panel"><h3>Classes</h3>
    ${c.classes.map((x, i) => { const cl = D.classes[x.id];
      return `<div class="panel" style="margin-bottom:8px;background:var(--panel2)"><div class="row">
        <select data-cls="${i}" data-k="id">${Object.entries(D.classes).map(([id, v]) => `<option value="${id}" ${id === x.id ? 'selected' : ''}>${v.n}</option>`).join('')}</select>
        Level <input type="number" min="1" max="20" data-cls="${i}" data-k="level" value="${x.level}">
        ${i > 0 ? `<button class="small danger" data-act="rmclass" data-i="${i}">Remove</button>` : ''}</div>
        <div class="row" style="margin-top:6px">Archetype <select data-cls="${i}" data-k="arch" style="flex:1">${opts(D.archetypes, x.arch, a => a.cls === x.id, x.level < 3 ? '— (chosen at level 3)' : '— choose —')}</select></div>
        ${cl ? `<p class="small muted">Hit die ${cl.hd} · Saves ${cl.saves.join(', ').toUpperCase()} · Choose ${cl.sk.n} skills from: ${cl.sk.c.map(s => SKILLS[s]?.[0]).join(', ')}</p>` : ''}</div>`; }).join('')}
    <button data-act="addclass">+ Multiclass</button>
  </div>
  <div class="panel"><h3>Ability Scores</h3>
    <table class="inv"><tr><th></th><th>Base</th><th>Species</th><th>Bonus<br><span class="small muted">(ASI, feats, choices)</span></th><th>Total</th></tr>
    ${ABIL.map(a => `<tr><td>${ABN[a]}</td><td><input type="number" data-f="base.${a}" value="${c.base[a]}"></td><td>${sgn(k.speciesAsi[a] || 0)}</td><td><input type="number" data-f="bonus.${a}" value="${c.bonus[a]}"></td><td><b>${k.score[a]}</b> (${sgn(k.mod[a])})</td></tr>`).join('')}</table>
  </div>
  ${hpPanel(c, k)}
  <div class="panel"><h3>Adjustments</h3>
    <div class="formrow"><label>AC formula (no armor)</label><select data-f="acMode"><option value="std" ${c.acMode === 'std' ? 'selected' : ''}>10 + DEX</option><option value="berserker" ${c.acMode === 'berserker' ? 'selected' : ''}>Berserker: 10 + DEX + CON</option><option value="monk" ${c.acMode === 'monk' ? 'selected' : ''}>Monk: 10 + DEX + WIS</option></select></div>
    <div class="formrow"><label>AC bonus</label><input type="number" data-f="acBonus" value="${c.acBonus}"></div>
    <div class="formrow"><label>Max HP bonus</label><input type="number" data-f="hp.maxBonus" value="${c.hp.maxBonus || 0}"></div>
    <div class="formrow"><label>Max HP override</label><input type="number" data-f="hp.override" value="${c.hp.override ?? ''}" placeholder="auto (${k.hpMax})"></div>
    <div class="formrow"><label>Speed bonus</label><input type="number" data-f="speedBonus" value="${c.speedBonus}"></div>
    <div class="formrow"><label>Initiative bonus</label><input type="number" data-f="initBonus" value="${c.initBonus}"></div>
    <div class="formrow"><label>Extra force points</label><input type="number" data-f="fpBonus" value="${c.fpBonus}"></div>
    <div class="formrow"><label>Extra tech points</label><input type="number" data-f="tpBonus" value="${c.tpBonus}"></div>
    <div class="formrow"><label>Extra superiority dice</label><input type="number" data-f="supBonus" value="${c.supBonus || 0}"></div>
    <div class="formrow"><label>Extra maneuvers known</label><input type="number" data-f="supKnownBonus" value="${c.supKnownBonus || 0}"></div>
    ${k.supGrants.length ? `<p class="small muted">Already counted automatically: ${esc(k.supGrants.join(', '))}. Use the fields above only for anything else.</p>` : ''}
    <p class="small muted">Set each level's hit points in the Hit Points box. The override replaces the whole total.</p>
  </div>
  </div>
  <div class="row" style="margin-top:16px"><button class="danger" data-act="delete">Delete this character</button></div>`;
}

function renderNotes(c) {
  return `<h2>Notes</h2><div class="grid g2">
  <div class="panel"><h3>Languages</h3><textarea data-f="langs" style="min-height:70px">${esc(c.langs)}</textarea>
  <h3 style="margin-top:10px">Other proficiencies</h3><textarea data-f="profs" style="min-height:70px">${esc(c.profs)}</textarea></div>
  <div class="panel"><h3>Session notes</h3><textarea data-f="notes" style="min-height:260px">${esc(c.notes)}</textarea></div></div>`;
}

/* ---------------- XP & LEVEL UP ---------------- */
const xpLevel = xp => { let l = 1; XP_TABLE.forEach((t, i) => { if (xp >= t) l = i + 1; }); return l; };
const canLevel = (c, k) => !c.milestone && k.lvl < 20 && xpLevel(+c.xp || 0) > k.lvl;
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');

function xpBar(c, k) {
  if (c.milestone) return `<div class="xpbar"><span class="lvl">${k.lvl}</span><div class="xptrack"><div style="width:100%"></div><span>Milestone leveling</span></div><button class="small" data-act="levelup">Level up</button></div>`;
  const xp = +c.xp || 0, cur = XP_TABLE[k.lvl - 1] ?? 0, next = XP_TABLE[k.lvl] ?? cur;
  const pct = k.lvl >= 20 ? 100 : Math.max(0, Math.min(100, (xp - cur) / (next - cur) * 100));
  const ready = canLevel(c, k);
  return `<div class="xpbar"><span class="lvl">${k.lvl}</span><div class="xptrack" title="${xp} / ${next} XP"><div style="width:${pct}%"></div><span>${xp.toLocaleString()} / ${next.toLocaleString()} XP</span></div><span class="lvl next">${Math.min(k.lvl + 1, 20)}</span>
    ${ready ? `<button class="bang" data-act="levelup" title="You can level up!">!</button>` : ''}</div>`;
}

function asiSlots(c) {
  const out = [];
  c.classes.forEach(x => { const cl = D.classes[x.id]; if (!cl) return;
    (cl.tr || []).filter(t => t.pts && t.lv <= x.level).forEach(t => out.push({ key: `${x.id}:${t.lv}`, cls: cl.n, lv: t.lv })); });
  return out;
}

function pending(c, k) {
  const out = [];
  c.classes.forEach((x, ci) => {
    const cl = D.classes[x.id]; if (!cl) return;
    if (x.level >= 3 && !x.arch) out.push({ t: `Choose your ${cl.n} archetype`, why: `${cl.n} level 3`, btn: `<button class="primary small" data-act="pickarch" data-ci="${ci}">Choose</button>` });
    const chk = (src, st) => (src?.ch || []).forEach((ch, i) => {
      const allowed = Object.entries(ch.lv).reduce((a, [l, n]) => a + (+l <= x.level ? n : 0), 0);
      const have = (x[st][i] || []).length;
      if (have < allowed) out.push({ t: `${ch.t}: choose ${allowed - have} more`, why: `${have} of ${allowed} chosen`, btn: `<button class="primary small" data-act="choose" data-ci="${ci}" data-store="${st}" data-i="${i}">Choose</button>` });
    });
    chk(cl, 'choices'); chk(D.archetypes[x.arch], 'archChoices');
  });
  asiSlots(c).filter(s => !c.asiDone[s.key]).forEach(s => out.push({ t: 'Ability Score Improvement or feat', why: `${s.cls} level ${s.lv}`, btn: `<button class="primary small" data-act="asi" data-key="${s.key}">Choose</button>` }));
  for (const t of ['force', 'tech']) {
    const cast = k.cast[t]; const have = c.powers.filter(id => D.powers[id]?.k === t).length;
    if (cast.classes && have < cast.known) out.push({ t: `Learn ${cast.known - have} more ${t} power${cast.known - have > 1 ? 's' : ''}`, why: `${have} of ${cast.known} known, max level ${cast.maxPower}`, btn: `<button class="primary small" data-act="addpower" data-k="${t}">Learn</button>` });
  }
  const man = k.features.filter(o => o.f.c === 'maneuver').length;
  if (k.sup.known > man) out.push({ t: `Learn ${k.sup.known - man} more maneuver${k.sup.known - man > 1 ? 's' : ''}`, why: `${man} of ${k.sup.known} known`, btn: `<button class="primary small" data-act="addfeat" data-cat="maneuver">Learn</button>` });
  const cl0 = D.classes[c.classes[0]?.id];
  const profSkills = Object.values(c.skills).filter(v => v >= 1).length;
  if (cl0 && profSkills < cl0.sk.n) out.push({ t: 'Mark your skill proficiencies', why: `${cl0.n} gives ${cl0.sk.n} skills, plus your species and background`, btn: `<button class="small" data-tabgo="sheet">Go to Sheet</button>` });
  if (!c.species) out.push({ t: 'Pick a species', why: 'Build tab', btn: `<button class="small" data-tabgo="build">Go</button>` });
  return out;
}

function levelGains(before, after, c, ci) {
  const x = c.classes[ci]; const cl = D.classes[x.id]; const ar = D.archetypes[x.arch];
  const feats = [...(cl.f[x.level] || []).map(id => ({ id, src: cl.n })), ...((ar?.f?.[x.level]) || []).map(id => ({ id, src: ar.n }))].filter(o => D.features[o.id]);
  const rows = [];
  const diff = (label, a, b, fmt = v => v) => { if (a !== b) rows.push(`<div class="li"><span>${label}</span><span class="spacer"></span><span class="muted">${fmt(a)}</span>&nbsp;→&nbsp;<b>${fmt(b)}</b></div>`); };
  diff('Max HP', before.hpMax, after.hpMax);
  diff('Proficiency bonus', before.prof, after.prof, v => '+' + v);
  diff('Force points', before.cast.force.points, after.cast.force.points);
  diff('Max force power level', before.cast.force.maxPower, after.cast.force.maxPower);
  diff('Force powers known', before.cast.force.known, after.cast.force.known);
  diff('Tech points', before.cast.tech.points, after.cast.tech.points);
  diff('Max tech power level', before.cast.tech.maxPower, after.cast.tech.maxPower);
  diff('Tech powers known', before.cast.tech.known, after.cast.tech.known);
  diff('Superiority dice', before.sup.dice, after.sup.dice);
  diff('Superiority die', before.sup.die, after.sup.die);
  diff('Maneuvers known', before.sup.known, after.sup.known);
  const sb = Object.fromEntries(before.scales.map(s => [s.src + s.t, s.v]));
  after.scales.forEach(s => diff(s.t, sb[s.src + s.t] ?? '—', s.v));
  if ((cl.tr || []).some(t => t.pts && t.lv === x.level)) rows.push(`<div class="li"><b>Ability Score Improvement or a feat</b></div>`);
  [[cl, cl.n], [ar, ar?.n]].forEach(([src]) => (src?.ch || []).forEach(ch => { if (ch.lv[x.level]) rows.push(`<div class="li"><b>${esc(ch.t)}: pick ${ch.lv[x.level]}</b></div>`); }));
  if (x.level === 3 && !x.arch) rows.push(`<div class="li"><b>Choose your archetype</b></div>`);
  return { feats, rows };
}

function renderLevelUp(c, k) {
  const pend = pending(c, k);
  const xp = +c.xp || 0;
  const ready = canLevel(c, k);
  const done = asiSlots(c).filter(s => c.asiDone[s.key]);
  const prog = c.classes.map(x => { const cl = D.classes[x.id]; if (!cl) return ''; const ar = D.archetypes[x.arch];
    const ck = 'lu-prog:' + x.id; let h = colH(ck, esc(cl.n) + (ar ? ' · ' + esc(ar.n) : '')); if (isCol(ck)) return h;
    for (let l = 1; l <= x.level; l++) {
      const ids = [...(cl.f[l] || []), ...((ar?.f?.[l]) || [])].filter(id => D.features[id]);
      const asi = (cl.tr || []).some(t => t.pts && t.lv === l);
      h += `<div class="li"><b style="width:44px">${ord(l)}</b><span>${ids.map(id => `<a href="#" data-act="featinfo" data-id="${id}">${esc(D.features[id].n)}</a>`).join(', ') || '<span class="muted">—</span>'}${asi ? ' <span class="tag">ASI / feat</span>' : ''}</span></div>`;
    }
    return h; }).join('');
  return `
  <h2>Level Up</h2>
  <div class="grid g2">
    <div class="panel">${colH('lu-xp', 'Experience', 'h3', '')}${isCol('lu-xp') ? '' : `
      ${xpBar(c, k)}
      ${ready ? `<p class="warn"><b>You have enough XP for level ${xpLevel(xp)}.</b> <button class="primary" data-act="levelup">Level up now</button></p>` : ''}
      <div class="row" style="margin-top:10px"><input type="number" id="xpAmt" placeholder="XP" min="0" style="width:110px"><button class="primary" data-act="xpadd">Add XP</button><button data-act="xpsub">Remove</button><button data-act="xpset">Set total</button></div>
      <label class="row small" style="margin-top:10px"><input type="checkbox" data-f="milestone" ${c.milestone ? 'checked' : ''}> We use milestone leveling (no XP)</label>
      ${!ready ? `<div class="row" style="margin-top:10px"><button data-act="levelup">Level up anyway</button><span class="small muted">for milestone games or DM-granted levels</span></div>` : ''}`}
    </div>
    <div class="panel">${colH('lu-pend', `Waiting for you to choose (${pend.length})`, 'h3', '')}${isCol('lu-pend') ? '' : `
      ${pend.length ? `<div class="list">${pend.map(p => `<div class="li"><div><div><b>${esc(p.t)}</b></div><div class="small muted">${esc(p.why)}</div></div><span class="spacer"></span>${p.btn}</div>`).join('')}</div>` : '<p class="muted">Nothing left to choose. 🎉</p>'}
      ${done.length ? `<h3 style="margin-top:12px">Ability Score Improvements</h3>${done.map(s => { const v = c.asiDone[s.key]; return `<div class="li small"><span>${esc(s.cls)} ${s.lv}: ${v.type === 'feat' ? 'Feat: ' + esc(D.features[v.id]?.n || '?') : v.a.map(a => a.toUpperCase() + ' +1').join(', ')}</span><span class="spacer"></span><button class="small" data-act="asiundo" data-key="${s.key}">Undo</button></div>`; }).join('')}` : ''}`}
    </div>
  </div>
  <div class="panel" style="margin-top:12px"><div class="row">${colH('lu-custom', `Custom features <span class="colcount">${(c.custom || []).length}</span>`, 'h3', '')}<span class="spacer"></span><button class="small" data-act="addcustomfeat">+ Add custom feature</button></div>
    ${isCol('lu-custom') ? '' : `<p class="small muted">For choices written inside a feature's text, like a Totem Specialist's totems. They show up on the Features and Actions tabs, under the header you give them.</p>
    ${Object.entries((c.custom || []).reduce((g, f) => { (g[f.g || 'Custom'] ||= []).push(f); return g; }, {})).map(([g, list]) => `<div class="small muted" style="margin-top:8px">${esc(g)}</div>${list.map(f => `<div class="li"><b>${esc(f.n)}</b>${tags(f.a)}${fxChips(f)}<span class="spacer"></span><button class="small" data-act="editcustomfeat" data-id="${f.id}">Edit</button><button class="small danger" data-act="rmcustomfeat" data-id="${f.id}">✕</button></div>`).join('')}`).join('')}`}
  </div>
  <h2 style="margin-top:18px">What you've gained, level by level</h2>${prog}
  ${colH('lu-xptable', 'XP table')}${isCol('lu-xptable') ? '' : `<table class="inv small" style="max-width:420px"><tr><th>Level</th><th>XP needed</th></tr>${XP_TABLE.map((t, i) => `<tr ${i + 1 === k.lvl ? 'style="color:var(--accent)"' : ''}><td>${i + 1}</td><td>${t.toLocaleString()}</td></tr>`).join('')}</table>`}`;
}

function levelUpModal(c, k) {
  const atMax = k.lvl >= 20;
  if (atMax) return toast('Already level 20');
  const used = new Set(c.classes.map(x => x.id));
  modal(`<h2>Level up to ${k.lvl + 1}</h2><p class="muted">Which class gets this level?</p>
    <div class="list">${c.classes.map((x, i) => `<label class="li"><input type="radio" name="lucls" value="i${i}" ${i === 0 ? 'checked' : ''}> <b>${esc(D.classes[x.id]?.n)}</b> <span class="muted">${x.level} → ${x.level + 1}</span></label>`).join('')}
    <label class="li"><input type="radio" name="lucls" value="new"> Multiclass into <select id="luNew">${Object.entries(D.classes).filter(([id]) => !used.has(id)).map(([id, v]) => `<option value="${id}">${v.n}</option>`).join('')}</select></label></div>
    <div class="row" style="margin-top:12px"><button class="primary" data-act="doLevel">Level up</button><button data-close>Cancel</button></div>`);
}

function doLevel(c) {
  const pick = document.querySelector('input[name=lucls]:checked')?.value; if (!pick) return;
  const before = calc(c);
  let ci;
  if (pick === 'new') { c.classes.push({ id: $('#luNew').value, level: 1, arch: '', choices: {}, archChoices: {} }); ci = c.classes.length - 1; }
  else { ci = +pick.slice(1); c.classes[ci].level = Math.min(20, c.classes[ci].level + 1); }
  const after = calc(c);
  if (c.hp.cur != null) c.hp.cur += Math.max(0, after.hpMax - before.hpMax);
  save(); K = after; render();
  const x = c.classes[ci]; const g = levelGains(before, after, c, ci); const hdN = +D.classes[x.id].hd.slice(1);
  const hpKey = x.id + ':' + x.level; const firstEver = ci === 0 && x.level === 1;
  const pend = pending(c, after);
  modal(`<h2>${esc(D.classes[x.id].n)} ${x.level}!</h2>
    ${firstEver ? '' : `<div class="panel" id="hpChoice" style="margin-bottom:10px">${hpChoiceHtml(c, hpKey, hdN)}</div>`}
    ${g.rows.length ? `<div class="panel" style="margin-bottom:10px"><h3>What changed</h3><div class="list">${g.rows.join('')}</div></div>` : ''}
    ${g.feats.length ? `<h3 class="muted small">NEW FEATURES</h3>${g.feats.map(o => featureCard({ id: o.id, f: D.features[o.id], src: o.src, lv: x.level }, c)).join('')}` : '<p class="muted">No new features at this level, but check the changes above.</p>'}
    ${pend.length ? `<div class="panel" style="margin-top:10px"><h3>Choices to make</h3><div class="list">${pend.map(p => `<div class="li"><div><b>${esc(p.t)}</b><div class="small muted">${esc(p.why)}</div></div><span class="spacer"></span>${p.btn}</div>`).join('')}</div>
      <p class="small muted">Not sure yet? Close this and pick later on the Level Up tab.</p></div>` : ''}
    <div class="row" style="margin-top:12px"><button class="primary" data-close>Done</button></div>`);
}

function hpChoiceHtml(c, key, hd) {
  const v = c.hpRolls[key]; const avg = hd / 2 + 1; const con = K.mod.con;
  return `<div class="row"><b>Hit points this level:</b> ${v == null ? `took the average, ${avg}` : `rolled ${v}`} ${sgn(con)} CON = <b>${Math.max(1, (v ?? avg) + con)}</b><span class="spacer"></span>
    <button class="small ${v == null ? 'primary' : ''}" data-act="hpset" data-key="${key}" data-hd="${hd}" data-v="avg">Take ${avg}</button><button class="small roll" data-act="hpset" data-key="${key}" data-hd="${hd}" data-v="roll">🎲 Roll d${hd}</button></div>
    <p class="small muted">You can change this later on the Build tab.</p>`;
}
function hpPanel(c, k) {
  const rows = []; const con = k.mod.con;
  c.classes.forEach((x, i) => { const cl = D.classes[x.id]; if (!cl) return; const hd = +cl.hd.slice(1);
    for (let l = 1; l <= x.level; l++) { const key = x.id + ':' + l; const first = i === 0 && l === 1; const v = first ? hd : c.hpRolls[key];
      rows.push(`<tr><td>${esc(cl.n)} ${l}</td><td>${first ? `<b>${hd}</b> <span class="small muted">(max at 1st level)</span>` : `<input type="number" min="1" max="${hd}" data-hp="${key}" value="${v ?? ''}" placeholder="${hd / 2 + 1}"> <button class="small roll" data-act="hpset" data-key="${key}" data-hd="${hd}" data-v="roll">🎲 d${hd}</button>`}</td><td class="muted">${sgn(con)}</td><td><b>${Math.max(1, (v ?? hd / 2 + 1) + con)}</b></td></tr>`); } });
  return `<div class="panel">${colH('build-hp', 'Hit Points', 'h3', '')}${isCol('build-hp') ? '' : `<p class="small muted">Your first level is the max of your hit die. After that, type what you rolled, roll here, or leave it blank to take the average.</p>
    <table class="inv"><tr><th>Level</th><th>Die</th><th>CON</th><th>HP</th></tr>${rows.join('')}</table>
    <div class="row" style="margin-top:8px"><b>Max HP ${k.hpMax}</b>${c.hp.maxBonus ? ` <span class="muted small">(includes +${c.hp.maxBonus} bonus)</span>` : ''}${c.hp.override ? ' <span class="warn small">Override is on in Adjustments</span>' : ''}<span class="spacer"></span><button class="small" data-act="hpall">Reset all to average</button></div>`}</div>`;
}
function originModal(c, t, id) {
  if (t === 'species') { const x = D.species[id]; return modal(`<h2>${esc(x.n)}</h2>${LIB.species.detail({ id, ...x })}`); }
  if (t === 'background') { const x = D.backgrounds[id]; return modal(`<h2>${esc(x.n)}</h2>${LIB.backgrounds.detail({ id, ...x })}`); }
  if (t === 'arch') { const x = D.archetypes[id]; return modal(`<h2>${esc(x.n)}</h2>${LIB.archetypes.detail({ id, ...x })}`); }
  const x = D.classes[id]; return modal(`<h2>${esc(x.n)}</h2>${LIB.classes.detail({ id, ...x })}`);
}
function asiModal(c, key) {
  modal(`<h2>Ability Score Improvement</h2><p class="muted">Raise one score by 2, or two scores by 1 each (pick the same one twice for +2). Or take a feat instead.</p>
    <div class="row"><select id="asiA">${ABIL.map(a => `<option value="${a}">${ABN[a]} +1</option>`).join('')}</select><select id="asiB">${ABIL.map(a => `<option value="${a}">${ABN[a]} +1</option>`).join('')}</select><button class="primary" data-act="asiapply" data-key="${key}">Apply</button></div>
    <p style="margin-top:14px"><button data-act="asifeat" data-key="${key}">Take a feat instead</button></p>`);
}

function customFeatModal(c, f) {
  f = f || { id: 'cu_' + uid(), n: '', d: '', a: [], u: null };
  CFW = { fx: JSON.parse(JSON.stringify(f.fx || [])), adv: JSON.parse(JSON.stringify(f.adv || [])) };
  modal(`<h2>${f.n ? 'Edit' : 'Add'} custom feature</h2>
    <div class="formrow"><label>Name</label><input id="cfN" value="${esc(f.n)}"></div>
    <div class="formrow"><label>Header</label><div class="row"><input id="cfG" list="cfGroups" value="${esc(f.g || '')}" placeholder="e.g. Totems (blank = Custom)" style="flex:1">
      <datalist id="cfGroups">${[...new Set((c.custom || []).map(x => x.g).filter(Boolean))].map(g => `<option value="${esc(g)}">`).join('')}</datalist>
      ${[...new Set((c.custom || []).map(x => x.g).filter(Boolean))].map(g => `<button class="small" data-act="cfgroup" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div></div>
    <div class="formrow"><label>Uses</label><div class="row">${['action', 'bonus', 'reaction', 'trigger'].map(a => `<label class="row small"><input type="checkbox" data-cfa="${a}" ${f.a.includes(a) ? 'checked' : ''}> ${ECON[a][0].split(' (')[0]}</label>`).join('')}</div></div>
    <div class="formrow"><label>Limited uses</label><div class="row"><input type="number" id="cfMax" min="0" value="${f.u?.[0] ?? ''}" placeholder="none"> per <select id="cfPer"><option value="sr" ${f.u?.[1] === 'sr' ? 'selected' : ''}>short rest</option><option value="lr" ${f.u?.[1] === 'lr' ? 'selected' : ''}>long rest</option></select></div></div>
    <div class="formrow"><label>Description</label><textarea id="cfD" style="min-height:120px">${esc(stripTags(f.d))}</textarea></div>
    <h3 class="muted small" style="margin:12px 0 6px">ADVANTAGES & DISADVANTAGES</h3><div id="cfAdv"></div>
    <h3 class="muted small" style="margin:12px 0 6px">FORMULAS <span style="text-transform:none;letter-spacing:0">(numbers or rolls built from your stats; they update as you level)</span></h3><div id="cfFx"></div>
    <div class="row" style="margin-top:12px"><button class="primary" data-act="savecustomfeat" data-id="${f.id}">Save</button><button data-close>Cancel</button></div>`);
  drawFx(); drawCfAdv();
}

/* ---------------- LIBRARY ---------------- */
const yes = v => v ? 'Yes' : '';
const actTxt = p => p.at === 'bonus' ? 'Bonus action' : p.at === 'reaction' ? 'Reaction' : p.at === 'action' ? 'Action' : (p.ac ? p.ac + ' ' : '') + (p.at || '');
const featActs = f => (f.a || []).filter(t => ECON[t]).map(t => ECON[t][0].split(' (')[0]).join(', ');
const invClass = it => { const m = /^(\w+?)Invocation$/.exec(it || ''); return m ? (D.classes[m[1]]?.n || m[1]) : ''; };
const featList = cat => Object.entries(D.features).filter(([, f]) => f.c === cat).map(([id, f]) => ({ id, ...f }));
const LIB = {
  species: { n: 'Species', wt: 's', rows: () => Object.entries(D.species).map(([id, s]) => ({ id, ...s })),
    cols: [['Name', x => x.n], ['Ability scores', x => (x.tr || []).filter(t => t.asi).map(t => Object.entries(t.asi).map(([a, n]) => `${a.toUpperCase()} ${sgn(n)}`).join(', ')).join('') || 'Choice'], ['Speed', x => x.mv?.walk ?? 30, 1], ['Droid', x => yes(x.droid), 0, 1], ['Source', x => x.src, 0, 1]],
    detail: x => `${(x.f || []).map(id => D.features[id]).filter(Boolean).map(f => `<p><b>${esc(f.n)}.</b> ${esc(stripTags(f.d))}</p>`).join('')}<details><summary class="muted">Lore</summary>${x.d}</details>`,
    use: x => `<button class="small primary" data-act="libset" data-f="species" data-id="${x.id}">Use for my character</button>` },
  classes: { n: 'Classes', rows: () => Object.entries(D.classes).map(([id, s]) => ({ id, ...s })),
    cols: [['Name', x => x.n], ['Hit die', x => x.hd], ['Saves', x => x.saves.join(', ').toUpperCase()], ['Casting', x => [x.pc.force !== 'none' ? `Force (${x.pc.force})` : '', x.pc.tech !== 'none' ? `Tech (${x.pc.tech})` : '', x.sup ? 'Superiority' : ''].filter(Boolean).join(', ') || '—'], ['Source', x => x.src, 0, 1]],
    detail: x => { let h = ''; for (let l = 1; l <= 20; l++) { const ids = (x.f[l] || []).filter(id => D.features[id]); const asi = (x.tr || []).some(t => t.pts && t.lv === l); const chs = (x.ch || []).filter(ch => ch.lv[l]).map(ch => ch.t); if (ids.length || asi || chs.length) h += `<tr><td>${ord(l)}</td><td>${ids.map(id => `<a href="#" data-act="featinfo" data-id="${id}">${esc(D.features[id].n)}</a>`).join(', ')}${asi ? ' · ASI/feat' : ''}${chs.length ? ' · ' + esc(chs.join(', ')) : ''}${l === 3 ? ' · Archetype' : ''}</td></tr>`; }
      return `<table>${h}</table>${(x.sc || []).length ? `<p class="small muted">${x.sc.map(s => esc(s.t)).join(' · ')} scale with level.</p>` : ''}<details><summary class="muted">About the class</summary>${x.d}</details>`; } },
  archetypes: { n: 'Archetypes', wt: 'a', rows: () => Object.entries(D.archetypes).map(([id, s]) => ({ id, ...s })),
    cols: [['Name', x => x.n], ['Class', x => D.classes[x.cls]?.n || x.cls, 0, 1], ['Casting', x => [x.pc.force !== 'none' ? `Force (${x.pc.force})` : '', x.pc.tech !== 'none' ? `Tech (${x.pc.tech})` : '', x.sup ? 'Superiority' : ''].filter(Boolean).join(', ')], ['Source', x => x.src, 0, 1]],
    detail: x => `${x.d}${Object.keys(x.f).sort((a, b) => a - b).map(l => (x.f[l] || []).filter(id => D.features[id]).map(id => `<details class="card"><summary><span class="t">${esc(D.features[id].n)}</span><span class="tag">Level ${l}</span>${tags(D.features[id].a)}</summary><div class="body">${D.features[id].d}</div></details>`).join('')).join('')}` },
  backgrounds: { n: 'Backgrounds', wt: 'b', rows: () => Object.entries(D.backgrounds).map(([id, s]) => ({ id, ...s })),
    cols: [['Name', x => x.n], ['Skills', x => x.sk], ['Feature', x => x.fn], ['Source', x => x.src, 0, 1]],
    detail: x => `<p><b>Tools:</b> ${esc(x.tool)}</p><p><b>Languages:</b> ${esc(x.lang)}</p><p><b>Equipment:</b> ${esc(x.eq)}</p><p><b>${esc(x.fn)}.</b></p>${x.ft}`,
    use: x => `<button class="small primary" data-act="libset" data-f="background" data-id="${x.id}">Use for my character</button>` },
  feats: { n: 'Feats', wt: 'f', rows: () => featList('feat'),
    cols: [['Name', x => x.n], ['Prerequisite', x => x.r || '—'], ['Uses', x => featActs(x), 0, 1], ['Source', x => x.s, 0, 1]], detail: x => x.d,
    use: x => `<button class="small primary" data-act="libfeat" data-id="${x.id}">Add to my character</button>` },
  force: { n: 'Force Powers', wt: 'p', rows: () => Object.entries(D.powers).filter(([, p]) => p.k === 'force').map(([id, p]) => ({ id, ...p })),
    cols: [['Name', x => x.n], ['Level', x => x.l || 'At-will', 1, 1], ['Alignment', x => SCHOOL[x.sch] || x.sch, 0, 1], ['Casting time', x => actTxt(x), 0, 1], ['Range', x => x.rg], ['Duration', x => x.du], ['Concentration', x => yes(x.conc), 0, 1], ['Source', x => x.src, 0, 1]],
    detail: x => `${x.req ? `<p class="small muted">Prerequisite: ${esc(x.req)}</p>` : ''}${x.d}`, use: x => `<button class="small primary" data-act="liblearn" data-id="${x.id}">Learn</button>` },
  tech: { n: 'Tech Powers', wt: 'p', rows: () => Object.entries(D.powers).filter(([, p]) => p.k === 'tech').map(([id, p]) => ({ id, ...p })),
    cols: [['Name', x => x.n], ['Level', x => x.l || 'At-will', 1, 1], ['Casting time', x => actTxt(x), 0, 1], ['Range', x => x.rg], ['Duration', x => x.du], ['Concentration', x => yes(x.conc), 0, 1], ['Source', x => x.src, 0, 1]],
    detail: x => `${x.req ? `<p class="small muted">Prerequisite: ${esc(x.req)}</p>` : ''}${x.d}`, use: x => `<button class="small primary" data-act="liblearn" data-id="${x.id}">Learn</button>` },
  maneuvers: { n: 'Maneuvers', wt: 'f', rows: () => featList('maneuver'),
    cols: [['Name', x => x.n], ['Type', x => x.mt ? x.mt[0].toUpperCase() + x.mt.slice(1) : '', 0, 1], ['Uses', x => featActs(x), 0, 1], ['Source', x => x.s, 0, 1]], detail: x => x.d,
    use: x => `<button class="small primary" data-act="libfeat" data-id="${x.id}">Learn</button>` },
  options: { n: 'Class Options', wt: 'f', rows: () => featList('invocation'),
    cols: [['Name', x => x.n], ['Class', x => invClass(x.it), 0, 1], ['Prerequisite', x => x.r || '—'], ['Uses', x => featActs(x), 0, 1]], detail: x => x.d,
    use: x => `<button class="small primary" data-act="libfeat" data-id="${x.id}">Add to my character</button>` },
  styles: { n: 'Fighting Styles & Forms', wt: 'f', rows: () => [...featList('fightingstyle'), ...featList('fightingmastery'), ...featList('lightsaberform')],
    cols: [['Name', x => x.n], ['Kind', x => CAT_LABEL[x.c], 0, 1], ['Uses', x => featActs(x), 0, 1], ['Source', x => x.s, 0, 1]], detail: x => x.d,
    use: x => `<button class="small primary" data-act="libfeat" data-id="${x.id}">Add to my character</button>` },
  equipment: { n: 'Equipment', wt: 'i', rows: () => Object.entries(D.items).map(([id, s]) => ({ id, ...s })),
    cols: [['Name', x => x.n], ['Category', x => x.aty ? x.aty + ' armor' : x.c, 0, 1], ['Damage / AC', x => x.dmg?.length ? x.dmg.map(p => p[0].replace(/\s*\+\s*@mod/, '') + ' ' + p[1]).join(' + ') : x.ac ? 'AC ' + x.ac : ''], ['Cost', x => x.cost ?? '', 1], ['Weight', x => x.wt ?? '', 1]],
    detail: x => `${x.pr ? `<p class="small">${Object.keys(x.pr).map(p => D.props[p]?.n).filter(Boolean).map(esc).join(', ')}</p>` : ''}${x.d}`,
    use: x => `<button class="small primary" data-act="libitem" data-id="${x.id}">Add to inventory</button>` },
};
function renderLibrary(c) {
  const key = LIB[store.lib] ? store.lib : 'species'; const L = LIB[key];
  const st = (store.libState ||= {})[key] ||= { q: '', sort: 0, dir: 1, f: {} };
  let rows = L.rows();
  const val = (x, i) => { const v = L.cols[i][1](x); return v == null ? '' : v; };
  const filters = L.cols.map((col, i) => col[3] ? [i, [...new Set(rows.map(x => String(val(x, i))))].filter(v => v !== '').sort((a, b) => (col[2] ? (parseFloat(a) || 0) - (parseFloat(b) || 0) : 0) || a.localeCompare(b))] : null).filter(Boolean);
  const q = st.q.toLowerCase();
  rows = rows.filter(x => (!q || x.n.toLowerCase().includes(q)) && Object.entries(st.f).every(([i, v]) => !v || String(val(x, +i)) === v));
  const si = st.sort, num = L.cols[si][2];
  rows.sort((a, b) => { const va = val(a, si), vb = val(b, si); const r = num ? (parseFloat(va) || 0) - (parseFloat(vb) || 0) : String(va).localeCompare(String(vb)); return (r || a.n.localeCompare(b.n)) * st.dir; });
  const shown = rows.slice(0, 400);
  return `<h2>Library</h2>
  <div class="chips">${Object.entries(LIB).map(([k2, v]) => `<span class="chip ${k2 === key ? 'on' : ''}" data-lib="${k2}">${v.n}</span>`).join('')}</div>
  <div class="row" style="margin-bottom:8px"><input id="libq" placeholder="Search ${esc(L.n.toLowerCase())}…" value="${esc(st.q)}" style="flex:1;min-width:180px">
    ${filters.map(([i, vals]) => `<select data-libf="${i}"><option value="">${esc(L.cols[i][0])}: all</option>${vals.map(v => `<option ${st.f[i] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>`).join('')}
    <span class="muted small">${rows.length} found</span></div>
  <div class="panel scroll" style="padding:0"><table class="lib"><thead><tr>${L.cols.map((col, i) => `<th data-libsort="${i}" class="${i > 1 ? 'opt' : ''}">${esc(col[0])}${i === si ? (st.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead><tbody>
  ${shown.map(x => `<tr class="lr ${store.libOpen === x.id ? 'open' : ''}" data-libopen="${x.id}">${L.cols.map((col, i) => `<td class="${i > 1 ? 'opt' : ''}">${i === 0 ? `<b>${esc(val(x, i))}</b>` : esc(val(x, i))}</td>`).join('')}</tr>
    ${store.libOpen === x.id ? `<tr class="ld"><td colspan="${L.cols.length}"><div class="body">${c && (L.use || L.wt) ? `<div class="row" style="margin-bottom:6px">${L.use ? L.use(x) : ''}${L.wt ? wantBtn(c, L.wt, x.id) : ''}</div>` : ''}${L.detail(x)}</div></td></tr>` : ''}`).join('')}
  </tbody></table></div>${rows.length > shown.length ? `<p class="muted small">Showing the first ${shown.length}. Search or filter to narrow it down.</p>` : ''}`;
}

/* ---------------- NOTES ---------------- */
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function renderNotesTab(c, k) {
  const v = store.notesView || 'notes';
  return `<div class="notesplit"><nav class="notenav">${[['notes', 'Notes', c.notes2.length], ['npcs', 'NPCs', c.npcs.length], ['players', 'Players', c.players.length]].map(([id, l, n]) => `<button class="${v === id ? 'on' : ''}" data-notesview="${id}">${l} <span class="muted small">${n}</span></button>`).join('')}</nav>
  <div>${v === 'npcs' ? renderNpcs(c) : v === 'players' ? renderPlayers(c) : renderNotes2(c)}</div></div>`;
}
function renderNotes2(c) {
  const ns = store.noteSort || 'date-desc', nf = store.noteFilter || 'all', q = (store.noteQ || '').toLowerCase();
  let list = c.notes2.filter(n => (nf === 'all' || n.kind === nf) && (!q || (n.title + ' ' + n.body).toLowerCase().includes(q)));
  const cmp = { 'date-desc': (a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created, 'date-asc': (a, b) => (a.date || '').localeCompare(b.date || '') || a.created - b.created,
    name: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }), edited: (a, b) => b.updated - a.updated, manual: (a, b) => (a.order ?? 0) - (b.order ?? 0) }[ns];
  list.sort(cmp);
  const sessions = c.notes2.filter(n => n.kind === 'session').length;
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Notes</h2><span class="spacer"></span>
    <button class="primary" data-act="addsession">+ Session note</button><button data-act="addsection">+ Section</button></div>
  <div class="row" style="margin-bottom:10px"><input id="noteq" placeholder="Search notes…" value="${esc(store.noteQ || '')}" style="flex:1;min-width:160px">
    <select id="noteFilter"><option value="all" ${nf === 'all' ? 'selected' : ''}>All notes</option><option value="session" ${nf === 'session' ? 'selected' : ''}>Sessions (${sessions})</option><option value="section" ${nf === 'section' ? 'selected' : ''}>Sections</option></select>
    <select id="noteSort"><option value="date-desc" ${ns === 'date-desc' ? 'selected' : ''}>Newest first</option><option value="date-asc" ${ns === 'date-asc' ? 'selected' : ''}>Oldest first</option><option value="name" ${ns === 'name' ? 'selected' : ''}>Name A–Z</option><option value="edited" ${ns === 'edited' ? 'selected' : ''}>Recently edited</option></select></div>
  ${list.map(n => `<details class="card" ${store.noteOpen === n.id ? 'open' : ''} data-noteid="${n.id}"><summary><span class="tag ${n.kind === 'session' ? 'bonus' : ''}">${n.kind === 'session' ? 'Session' : 'Section'}</span><span class="t">${esc(n.title || 'Untitled')}</span>${n.date ? `<span class="muted small">${esc(n.date)}</span>` : ''}<span class="spacer"></span><span class="muted small">${esc(stripTags(n.body).slice(0, 60))}</span></summary>
    <div class="body"><div class="row"><input data-note="${n.id}" data-nf="title" value="${esc(n.title)}" placeholder="Title" style="flex:1"><input type="date" data-note="${n.id}" data-nf="date" value="${esc(n.date || '')}"><button class="small danger" data-act="rmnote" data-id="${n.id}">Delete</button></div>
    <textarea data-note="${n.id}" data-nf="body" style="margin-top:8px;min-height:200px">${esc(n.body)}</textarea></div></details>`).join('') || '<div class="empty">No notes match.</div>'}`;
}

/* ---------------- DICE ---------------- */
const rnd = s => 1 + Math.floor(Math.random() * s);
function resolveFormula(f, k, mod = 0) {
  return String(f).replace(/@mod/g, mod).replace(/@prof|@attributes\.prof/g, k.prof)
    .replace(/@abilities\.(\w+)\.mod/g, (m, a) => k.mod[a] ?? 0)
    .replace(/@scale\.superiority\.die/g, '1' + (k.sup.die || 'd4'))
    .replace(/@scale\.([\w-]+)\.([\w-]+)/g, (m, cl, id) => k.scaleT(cl, id) ?? 0)
    .replace(/@classes\.([\w-]+)\.levels/g, (m, cl) => k.clsLevel[cl] || 0).replace(/@details\.level/g, k.lvl);
}
function parseFormula(str) {
  const s = String(str).replace(/\s+/g, '').toLowerCase(); if (!s || s.includes('@')) return null;
  const terms = []; let depth = 0, cur = '', sign = 1;
  for (const ch of s) {
    if (ch === '(') depth++; if (ch === ')') depth--;
    if ((ch === '+' || ch === '-') && depth === 0 && cur) { terms.push([sign, cur]); cur = ''; sign = ch === '-' ? -1 : 1; }
    else if ((ch === '+' || ch === '-') && depth === 0 && !cur) sign = ch === '-' ? -sign : sign;
    else cur += ch;
  }
  if (cur) terms.push([sign, cur]);
  const out = { dice: [], mod: 0 };
  for (const [sg, t] of terms) {
    const m = /^(\d*)d(\d+)$/.exec(t);
    if (m) { const n = +(m[1] || 1); if (n > 100) return null; for (let i = 0; i < n; i++) out.dice.push({ s: +m[2], sign: sg }); continue; }
    if (!/^[\d\s+\-*/().]+$/.test(t)) return null;
    try { out.mod += sg * Math.floor(Function('"use strict";return (' + t + ')')()); } catch (e) { return null; }
  }
  return out;
}
const fmtSpec = sp => { const g = {}; sp.dice.forEach(d => { const key = (d.sign < 0 ? '-' : '+') + 'd' + d.s; g[key] = (g[key] || 0) + 1; });
  let t = Object.entries(g).map(([key, n]) => `${key[0] === '-' ? '- ' : '+ '}${n}${key.slice(1)}`).join(' ').replace(/^\+ /, '');
  if (sp.mod) t += (t ? (sp.mod > 0 ? ' + ' : ' - ') : (sp.mod < 0 ? '-' : '')) + Math.abs(sp.mod); return t || '0'; };

let rollTimer = null;
function rollDice(label, spec, opts = {}) {
  if (!spec || (!spec.dice.length && !spec.mod && spec.mod !== 0)) return toast('Nothing to roll');
  const res = spec.dice.map(d => ({ ...d, v: rnd(d.s) }));
  let advPair = null;
  const d20i = res.findIndex(r => r.s === 20);
  if (opts.adv && d20i >= 0) { const o = rnd(20); const keepNew = opts.adv === 'adv' ? o > res[d20i].v : o < res[d20i].v; advPair = { other: o, keptOther: keepNew, orig: res[d20i].v }; if (keepNew) res[d20i].v = o; }
  const total = res.reduce((a, r) => a + r.sign * r.v, 0) + (spec.mod || 0);
  const nat = d20i >= 0 && spec.dice.filter(d => d.s === 20).length === 1 ? res[d20i].v : null;
  const entry = { label, formula: fmtSpec(spec) + (opts.adv ? (opts.adv === 'adv' ? ' (adv)' : ' (dis)') : ''), total, rolls: res.map(r => r.v), nat, at: Date.now() };
  (store.rollLog ||= []).unshift(entry); store.rollLog = store.rollLog.slice(0, 40); if (typeof liveRoll === 'function') liveRoll(entry); save();
  const pop = $('#rollpop');
  const dieHtml = (r, i, dim) => `<div class="die d${r.s} ${dim ? 'dim' : ''}" data-ri="${dim ? 'x' : i}"><span class="dv">${r.v}</span><span class="ds">d${r.s}</span></div>`;
  const dice = res.map((r, i) => dieHtml(r, i)).join('') + (advPair ? dieHtml({ s: 20, v: advPair.keptOther ? advPair.orig : advPair.other }, 0, true) : '');
  pop.innerHTML = `<button class="modal-x" data-act="closeroll">✕</button><div class="rl">${esc(label)}</div><div class="rf muted small">${esc(entry.formula)}</div>
    <div class="rrow"><div class="dice">${dice || '<span class="muted">no dice</span>'}</div><div class="rtot">?</div></div><div class="rnote"></div><div class="rfollow row"></div>`;
  pop.classList.remove('hidden');
  const els = [...pop.querySelectorAll('.die')];
  clearInterval(rollTimer);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = Date.now(), dur = reduce ? 150 : 1000;
  rollTimer = setInterval(() => {
    const done = Date.now() - start >= dur;
    els.forEach((el, i) => { const s = +el.className.match(/d(\d+)/)[1]; el.querySelector('.dv').textContent = done ? el.dataset.final : rnd(s); el.classList.toggle('spin', !done); });
    if (done) {
      clearInterval(rollTimer);
      pop.querySelector('.rtot').textContent = total;
      const note = nat === 20 ? '<b class="crit">Natural 20!</b>' : nat === 1 ? '<b class="fumble">Natural 1</b>' : '';
      pop.querySelector('.rnote').innerHTML = note + (opts.note ? ' ' + esc(opts.note) : '');
      if (nat === 20) pop.querySelector('.rtot').classList.add('crit'); else pop.querySelector('.rtot').classList.remove('crit');
      const f = (opts.follow || []).map((fw, i) => `<button class="primary small" data-act="follow" data-i="${i}">${esc(typeof fw.label === 'function' ? fw.label(nat) : fw.label)}</button>`).join('');
      pop.querySelector('.rfollow').innerHTML = f; pop._follow = (opts.follow || []).map(fw => () => fw.go(nat === 20));
      if (store.tab === 'dice') render();
    }
  }, 60);
  els.forEach((el, i) => { el.dataset.final = el.dataset.ri === 'x' ? (advPair.keptOther ? advPair.orig : advPair.other) : res[+el.dataset.ri].v; });
}
function critSpec(sp) { return { dice: [...sp.dice, ...sp.dice.filter(d => d.sign > 0)], mod: sp.mod }; }
function rollDamage(label, formula, crit) { const sp = parseFormula(formula); if (!sp) return toast('Can\'t roll ' + formula); rollDice(label + (crit ? ' (critical)' : ''), crit ? critSpec(sp) : sp); }
function rollAttack(label, bonus, dmgFormula) {
  const adv = store.rollAdv || null;
  rollDice(label + ' attack', { dice: [{ s: 20, sign: 1 }], mod: bonus }, { adv, follow: dmgFormula ? [{ label: nat => nat === 20 ? 'Roll critical damage' : 'Roll damage', go: crit => rollDamage(label + ' damage', dmgFormula, crit) }] : [] });
}
function rollD20(label, mod) { rollDice(label, { dice: [{ s: 20, sign: 1 }], mod }, { adv: store.rollAdv || null }); }
const rbtn = (act, attrs, txt, cls = '') => `<button class="small roll ${cls}" data-act="${act}" ${Object.entries(attrs).map(([a, v]) => `data-${a}="${esc(v)}"`).join(' ')}>🎲 ${esc(txt)}</button>`;

function powerDamage(p, k, lvl) {
  if (!p.dm?.length) return null;
  const sch = p.sch; const mod = p.k === 'tech' ? k.mod.int : sch === 'lgt' ? k.mod.wis : sch === 'drk' ? k.mod.cha : Math.max(k.mod.wis, k.mod.cha);
  let f = p.dm.map(x => resolveFormula(x[0], k, mod)).join(' + ');
  if (p.up?.[0] === 'level' && p.up[1] && lvl > p.l) f += (' + ' + resolveFormula(p.up[1], k, mod)).repeat(lvl - p.l);
  if (p.up?.[0] === 'atwill' || (!p.l && p.up?.[0] !== 'none')) {
    const tier = 1 + (k.lvl >= 5) + (k.lvl >= 11) + (k.lvl >= 17);
    if (tier > 1 && !p.l) f = f.replace(/(\d+)d(\d+)/, (m, n, s) => `${n * tier}d${s}`);
  }
  return f;
}

function renderDice(c, k) {
  const pool = store.pool ||= {}; const mod = +store.poolMod || 0;
  const sides = [4, 6, 8, 10, 12, 20, 100];
  const spec = { dice: sides.flatMap(s => Array.from({ length: pool[s] || 0 }, () => ({ s, sign: 1 }))), mod };
  const adv = store.rollAdv || '';
  return `<h2>Dice</h2>
  <div class="grid g2">
  <div class="panel"><h3>Build a pool</h3>
    <div class="dpool">${sides.map(s => `<div class="dpick"><button class="die d${s} big" data-act="pooladd" data-s="${s}" title="Add a d${s}"><span class="dv">${pool[s] || ''}</span><span class="ds">d${s}</span></button>
      <div class="row" style="justify-content:center"><button class="small" data-act="poolsub" data-s="${s}" ${pool[s] ? '' : 'disabled'}>−</button><button class="small" data-act="pooladd" data-s="${s}">+</button></div></div>`).join('')}</div>
    <div class="row" style="margin-top:12px">Modifier <button class="small" data-act="modsub">−</button><input type="number" id="poolMod" value="${mod}" style="width:70px"><button class="small" data-act="modadd">+</button></div>
    <div class="row" style="margin-top:10px">d20 rolls: ${[['', 'Normal'], ['adv', 'Advantage'], ['dis', 'Disadvantage']].map(([v, l]) => `<button class="small ${adv === v ? 'primary' : ''}" data-act="setadv" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:14px"><b style="font-size:20px">${esc(fmtSpec(spec))}</b><span class="spacer"></span><button data-act="poolclear">Clear</button><button class="primary" data-act="poolroll" ${spec.dice.length ? '' : 'disabled'}>Roll</button></div>
    <div class="row" style="margin-top:14px"><input id="dformula" placeholder="Or type a formula, like 2d6 + 3" style="flex:1"><button data-act="formularoll">Roll</button></div>
    <div class="chips" style="margin-top:10px">${['1d20', '1d20 + ' + k.prof, '2d6', '4d6', '1d8', '1d100'].map(f => `<span class="chip" data-act="quickroll" data-f="${f}">${f}</span>`).join('')}</div>
  </div>
  <div class="panel"><div class="row"><h3 style="margin:0">History</h3><span class="spacer"></span><button class="small" data-act="clearlog">Clear</button></div>
    <div class="list" style="margin-top:8px">${(store.rollLog || []).map(r => `<div class="li"><div><b>${esc(r.label)}</b><div class="small muted">${esc(r.formula)} · [${r.rolls.join(', ')}]</div></div><span class="spacer"></span><b style="font-size:22px" class="${r.nat === 20 ? 'crit' : r.nat === 1 ? 'fumble' : ''}">${r.total}</b></div>`).join('') || '<p class="muted small">No rolls yet.</p>'}</div></div>
  </div>
  <p class="small muted">Tip: the Actions tab and the Sheet have 🎲 buttons that roll with your bonuses filled in. The advantage setting here applies to those d20 rolls too.</p>`;
}

/* ---------------- NPCs ---------------- */
const DISP = { ally: ['Ally', '--green'], neutral: ['Neutral', '--blue'], enemy: ['Enemy', '--red'] };
const NPC_FIELDS = [['name', 'Name'], ['species', 'Species'], ['alignment', 'Alignment'], ['role', 'Role / occupation'], ['faction', 'Faction / affiliation'], ['location', 'Location'], ['met', 'First met'], ['status', 'Status', ['Alive', 'Dead', 'Missing', 'Unknown']]];
function renderNpcs(c) {
  const tab = store.npcTab || 'all', q = (store.npcQ || '').toLowerCase();
  const list = c.npcs.filter(n => (tab === 'all' || n.disp === tab) && (!q || JSON.stringify(n).toLowerCase().includes(q))).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  const cnt = d => c.npcs.filter(n => d === 'all' || n.disp === d).length;
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">NPCs</h2><span class="spacer"></span><button class="primary" data-act="addnpc">+ NPC</button></div>
  <div class="chips">${[['all', 'All'], ...Object.entries(DISP).map(([k2, v]) => [k2, v[0]])].map(([k2, l]) => `<span class="chip ${tab === k2 ? 'on' : ''}" data-npctab="${k2}">${l} (${cnt(k2)})</span>`).join('')}</div>
  <input id="npcq" placeholder="Search NPCs…" value="${esc(store.npcQ || '')}" style="width:100%;margin-bottom:10px">
  ${list.map(n => `<details class="card npc" ${store.npcOpen === n.id ? 'open' : ''} data-npcid="${n.id}"><summary><span class="sw" style="background:var(${DISP[n.disp][1]})"></span><span class="t">${esc(n.name || 'Unnamed')}</span>
      ${n.species ? `<span class="tag">${esc(n.species)}</span>` : ''}${n.role ? `<span class="tag">${esc(n.role)}</span>` : ''}${n.status && n.status !== 'Alive' ? `<span class="tag">${esc(n.status)}</span>` : ''}<span class="tag" style="color:var(${DISP[n.disp][1]})">${DISP[n.disp][0]}</span></summary>
    <div class="body"><div class="npcgrid">${NPC_FIELDS.map(([f, l, opts]) => `<label><span class="small muted">${l}</span>${opts ? `<select data-npc="${n.id}" data-nf="${f}">${opts.map(o => `<option ${n[f] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input data-npc="${n.id}" data-nf="${f}" value="${esc(n[f] || '')}">`}</label>`).join('')}</div>
      <label><span class="small muted">Appearance</span><textarea data-npc="${n.id}" data-nf="desc" style="min-height:60px">${esc(n.desc || '')}</textarea></label>
      <label><span class="small muted">Notes (what they want, what they know, how you left things)</span><textarea data-npc="${n.id}" data-nf="notes" style="min-height:120px">${esc(n.notes || '')}</textarea></label>
      <div class="row" style="margin-top:8px">Move to ${Object.entries(DISP).filter(([k2]) => k2 !== n.disp).map(([k2, v]) => `<button class="small" data-act="npcmove" data-id="${n.id}" data-to="${k2}">${v[0]}</button>`).join('')}<span class="spacer"></span><button class="small danger" data-act="rmnpc" data-id="${n.id}">Delete</button></div>
    </div></details>`).join('') || `<div class="empty">No NPCs here yet.</div>`}`;
}

/* ---------------- CUSTOM FORMULAS ---------------- */
const TERM_KINDS = { num: 'Number', dice: 'Dice', prof: 'Proficiency bonus', mod: 'Ability modifier', best: 'Best of abilities', level: 'Character level', cls: 'Class level', sup: 'Superiority die' };
function termText(t, k) {
  switch (t.k) {
    case 'num': return String(+t.v || 0);
    case 'dice': return `${Math.max(1, +t.n || 1)}d${+t.s || 6}`;
    case 'prof': return String(Math.floor(k.prof * (+t.m || 1)));
    case 'mod': return String(k.mod[t.a] ?? 0);
    case 'best': return String(Math.max(...(t.a?.length ? t.a : ['str']).map(a => k.mod[a] ?? 0)));
    case 'level': return String(Math.floor(k.lvl * (+t.m || 1)));
    case 'cls': return String(Math.floor((k.clsLevel[t.id] || 0) * (+t.m || 1)));
    case 'sup': return '1' + (k.sup.die || 'd4');
  }
  return '0';
}
function termLabel(t) {
  const half = +t.m === 0.5 ? 'half ' : +t.m === 2 ? 'double ' : '';
  switch (t.k) { case 'num': return String(+t.v || 0); case 'dice': return `${t.n || 1}d${t.s || 6}`; case 'prof': return half + 'proficiency';
    case 'mod': return (t.a || 'str').toUpperCase() + ' mod'; case 'best': return (t.a || []).map(a => a.toUpperCase()).join(' or ') + ' mod';
    case 'level': return half + 'level'; case 'cls': return half + (D.classes[t.id]?.n || '?') + ' level'; case 'sup': return 'superiority die'; }
  return '';
}
function fxFormula(fx, k) {
  return (fx.terms || []).map((t, i) => { const v = termText(t, k); const neg = t.sign === '-'; return (i === 0 ? (neg ? '-' : '') : neg ? ' - ' : ' + ') + v; }).join('').replace(/\+ -/g, '- ').replace(/- -/g, '+ ') || '0';
}
function fxDisplay(fx, k) { const sp = parseFormula(fxFormula(fx, k)); if (!sp) return '?'; return sp.dice.length ? fmtSpec(sp) : String(sp.mod); }
function fxChips(f) {
  if (!K || !f.fx?.length) return '';
  return f.fx.map(fx => fx.kind === 'roll'
    ? rbtn('rollfx', { f: fxFormula(fx, K), n: `${f.n}: ${fx.label || 'Roll'}`, d20: (fx.terms || []).some(t => t.k === 'dice' && +t.s === 20) ? 1 : 0 }, `${fx.label || 'Roll'} ${fxDisplay(fx, K)}`)
    : `<span class="tag stat-tag" title="${esc((fx.terms || []).map(termLabel).join(' + '))}">${esc(fx.label || 'Value')} <b>${esc(fxDisplay(fx, K))}</b></span>`).join('');
}
let CFW = null;
function drawFx() {
  const box = $('#cfFx'); if (!box || !CFW) return;
  box.innerHTML = (CFW.fx || []).map((fx, i) => `<div class="panel fxbox">
    <div class="row"><input data-fx="${i}" data-ff="label" value="${esc(fx.label || '')}" placeholder="Label, e.g. Save DC" style="flex:1">
      <select data-fx="${i}" data-ff="kind"><option value="value" ${fx.kind !== 'roll' ? 'selected' : ''}>Show as a number</option><option value="roll" ${fx.kind === 'roll' ? 'selected' : ''}>Roll button</option></select>
      <button class="small danger" data-act="fxrm" data-i="${i}">✕</button></div>
    <div class="fxterms">${(fx.terms || []).map((t, j) => `<div class="fxterm">
      ${j ? `<select data-fx="${i}" data-ti="${j}" data-tf="sign"><option ${t.sign !== '-' ? 'selected' : ''}>+</option><option ${t.sign === '-' ? 'selected' : ''}>-</option></select>` : `<select data-fx="${i}" data-ti="${j}" data-tf="sign"><option value="+" ${t.sign !== '-' ? 'selected' : ''}> </option><option ${t.sign === '-' ? 'selected' : ''}>-</option></select>`}
      ${termEditor(t, i, j)}<span class="muted small">= ${esc(termText(t, K))}</span><button class="small" data-act="fxtrm" data-i="${i}" data-j="${j}">✕</button></div>`).join('')}</div>
    <div class="row small" style="margin-top:6px">Add: ${Object.entries(TERM_KINDS).map(([kk, l]) => `<button class="small" data-act="fxadd" data-i="${i}" data-k="${kk}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:6px"><span class="muted small">Right now:</span> <b>${esc(fx.label || 'Value')}: ${esc(fxDisplay(fx, K))}</b> <span class="muted small">(${esc((fx.terms || []).map(termLabel).join(' + ') || 'empty')})</span></div></div>`).join('')
    + `<div class="row"><button class="small" data-act="fxnew" data-p="dc">+ Save DC (8 + prof + ability)</button><button class="small" data-act="fxnew" data-p="atk">+ Attack roll (d20 + prof + ability)</button><button class="small" data-act="fxnew" data-p="dmg">+ Damage roll</button><button class="small" data-act="fxnew" data-p="">+ Blank formula</button></div>`;
}
function termEditor(t, i, j) {
  const at = (f, v) => `data-fx="${i}" data-ti="${j}" data-tf="${f}"`;
  const ab = cur => ABIL.map(a => `<option value="${a}" ${cur === a ? 'selected' : ''}>${ABN[a]}</option>`).join('');
  const mult = () => `<select ${at('m')}>${[[1, 'full'], [0.5, 'half'], [2, 'double']].map(([v, l]) => `<option value="${v}" ${(+t.m || 1) === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  switch (t.k) {
    case 'num': return `<input type="number" ${at('v')} value="${+t.v || 0}" style="width:70px">`;
    case 'dice': return `<input type="number" min="1" ${at('n')} value="${t.n || 1}" style="width:56px">d<select ${at('s')}>${[4, 6, 8, 10, 12, 20, 100].map(s => `<option ${+t.s === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
    case 'prof': return `${mult()} proficiency bonus`;
    case 'mod': return `<select ${at('a')}>${ab(t.a)}</select> modifier`;
    case 'best': return `${ABIL.map(a => `<label class="small"><input type="checkbox" data-fx="${i}" data-ti="${j}" data-tfa="${a}" ${(t.a || []).includes(a) ? 'checked' : ''}>${a.toUpperCase()}</label>`).join(' ')} <span class="small muted">(uses the higher)</span>`;
    case 'level': return `${mult()} character level`;
    case 'cls': return `${mult()} <select ${at('id')}>${Object.entries(D.classes).map(([id, v]) => `<option value="${id}" ${t.id === id ? 'selected' : ''}>${v.n}</option>`).join('')}</select> level`;
    case 'sup': return 'superiority die';
  }
  return '';
}

function drawCfAdv() {
  const box = $('#cfAdv'); if (!box || !CFW) return;
  box.innerHTML = CFW.adv.map((a, i) => `<div class="row" style="margin-bottom:6px"><select data-cfadv="${i}" data-af="kind"><option value="adv" ${a.kind === 'adv' ? 'selected' : ''}>Advantage</option><option value="dis" ${a.kind === 'dis' ? 'selected' : ''}>Disadvantage</option></select>
    <input data-cfadv="${i}" data-af="text" value="${esc(a.text)}" placeholder="On what? e.g. Strength checks" style="flex:1;min-width:140px">
    <select data-cfadv="${i}" data-af="when"><option value="always" ${a.when !== 'use' ? 'selected' : ''}>Always on</option><option value="use" ${a.when === 'use' ? 'selected' : ''}>Only when used</option></select>
    <button class="small danger" data-act="cfadvrm" data-i="${i}">✕</button></div>`).join('') + `<button class="small" data-act="cfadvadd">+ Add advantage or disadvantage</button>
    <p class="small muted">"Always on" shows on your Sheet all the time. "Only when used" is added when you tick a use or press Apply, and clears on a long rest.</p>`;
}
function applyCustomAdv(c, id, mode) {
  const f = (c.custom || []).find(x => x.id === id); if (!f) return 0;
  const list = (f.adv || []).filter(a => a.when === 'use'); let n = 0;
  list.forEach(a => { if (!c.advs.some(x => x.src === f.n && x.text === a.text)) { c.advs.push({ id: uid(), kind: a.kind, text: a.text, src: f.n, keep: false }); n++; } });
  if (n && mode === 'use') toast(`${f.n}: added ${n} to your advantages`); return n;
}

/* ---------------- DESCRIPTION ---------------- */
const DESC_FIELDS = [['gender', 'Gender'], ['birthplace', 'Place of birth'], ['age', 'Age'], ['height', 'Height'], ['weight', 'Weight'], ['hair', 'Hair'], ['eyes', 'Eyes'], ['skin', 'Skin']];
const DESC_LONG = [['traits', 'Personality traits'], ['ideal', 'Ideal'], ['bond', 'Bond'], ['flaw', 'Flaw']];
function renderDescription(c) {
  const bg = D.backgrounds[c.background]; const de = c.desc;
  const ta = (f, l, h = 70) => `<label class="fld"><span>${l}</span><textarea data-f="desc.${f}" style="min-height:${h}px">${esc(de[f] || '')}</textarea></label>`;
  return `<h2>Description</h2>
  <div class="grid g2">
    <div class="panel"><h3>Who they are</h3>
      <div class="formrow"><label>Background</label><span>${esc(bg?.n || '—')} <span class="muted small">(change it on Build)</span></span></div>
      <div class="formrow"><label>Alignment</label><input data-f="alignment" value="${esc(c.alignment)}" placeholder="e.g. Lawful Light"></div>
      ${DESC_LONG.map(([f, l]) => ta(f, l)).join('')}</div>
    <div class="panel"><h3>Looks</h3><div class="npcgrid">${DESC_FIELDS.map(([f, l]) => `<label class="fld"><span>${l}</span><input data-f="desc.${f}" value="${esc(de[f] || '')}"></label>`).join('')}</div>
      ${ta('appearance', 'Appearance', 90)}</div>
    <div class="panel"><h3>Languages & proficiencies</h3>${ta('languages', 'Languages')}${ta('armor', 'Armor & weapon proficiencies')}${ta('tools', 'Tool proficiencies')}${ta('otherProfs', 'Other')}</div>
    <div class="panel"><h3>Backstory</h3>${ta('backstory', 'Backstory', 300)}</div>
  </div>`;
}

/* ---------------- PLAYERS ---------------- */
function renderPlayers(c) {
  const q = (store.plQ || '').toLowerCase();
  const list = c.players.filter(p => !q || JSON.stringify(p).toLowerCase().includes(q)).sort((a, b) => (a.character || a.player || '').localeCompare(b.character || b.player || ''));
  const F = [['player', 'Player'], ['character', 'Character'], ['species', 'Species'], ['cls', 'Class'], ['relationship', 'Relationship (friend, rival, mentor…)']];
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Players</h2><span class="spacer"></span><button class="primary" data-act="addplayer">+ Player</button></div>
  <input id="plq" placeholder="Search players…" value="${esc(store.plQ || '')}" style="width:100%;margin-bottom:10px">
  ${list.map(p => `<details class="card npc" ${store.plOpen === p.id ? 'open' : ''} data-plid="${p.id}"><summary><span class="t">${esc(p.character || 'New character')}</span>${p.player ? `<span class="muted small">played by ${esc(p.player)}</span>` : ''}${p.species || p.cls ? `<span class="tag">${esc([p.species, p.cls].filter(Boolean).join(' '))}</span>` : ''}${p.relationship ? `<span class="tag">${esc(p.relationship)}</span>` : ''}</summary>
    <div class="body"><div class="npcgrid">${F.map(([f, l]) => `<label><span class="small muted">${l}</span><input data-pl="${p.id}" data-nf="${f}" value="${esc(p[f] || '')}"></label>`).join('')}</div>
    <label><span class="small muted">Impressions of them</span><textarea data-pl="${p.id}" data-nf="impressions" style="min-height:70px">${esc(p.impressions || '')}</textarea></label>
    <label><span class="small muted">Other notes (secrets, debts, shared history)</span><textarea data-pl="${p.id}" data-nf="notes" style="min-height:100px">${esc(p.notes || '')}</textarea></label>
    <div class="row"><span class="spacer"></span><button class="small danger" data-act="rmplayer" data-id="${p.id}">Delete</button></div></div></details>`).join('') || '<div class="empty">Add the other players at your table.</div>'}`;
}

/* ---------------- CALCULATOR ---------------- */
function calcEval(expr) {
  const s = String(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[\d\s+\-*/().%]*$/.test(s) || !s.trim()) return null;
  try { const v = Function('"use strict";return (' + s.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)') + ')')(); return Number.isFinite(v) ? Math.round(v * 1e8) / 1e8 : null; } catch (e) { return null; }
}
function renderCalc() {
  const e = store.calcExpr || ''; const v = calcEval(e);
  const keys = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '⌫', '='];
  return `<h2>Calculator</h2><div class="calcwrap"><div class="panel calc">
    <div class="cdisp"><div class="cexpr">${esc(e) || '&nbsp;'}</div><div class="cres">${v ?? (e ? '…' : '0')}</div></div>
    <div class="ckeys">${keys.map(kk => `<button class="${'÷×−+='.includes(kk) ? 'op' : kk === 'C' ? 'danger' : ''}" data-calc="${kk}">${kk}</button>`).join('')}</div>
    <p class="small muted">You can type on your keyboard too.</p></div>
    <div class="panel"><div class="row"><h3 style="margin:0">History</h3><span class="spacer"></span><button class="small" data-act="calcclear">Clear</button></div>${(store.calcLog || []).map(h => `<div class="li" data-calcuse="${esc(String(h.r))}" style="cursor:pointer"><span class="muted">${esc(h.e)} =</span><span class="spacer"></span><b>${esc(String(h.r))}</b></div>`).join('') || '<p class="muted small">Nothing yet.</p>'}</div></div>`;
}
function calcPress(kk) {
  let e = store.calcExpr || '';
  if (kk === 'C') e = ''; else if (kk === '⌫' || kk === 'Backspace') e = e.slice(0, -1);
  else if (kk === '=' || kk === 'Enter') { const v = calcEval(e); if (v != null) { (store.calcLog ||= []).unshift({ e, r: v }); store.calcLog = store.calcLog.slice(0, 20); e = String(v); } }
  else e += kk;
  store.calcExpr = e; save(); render();
}

/* ---------------- ADVANTAGES ---------------- */
const COND_FX = {
  Blinded: [['dis', 'Your attack rolls'], ['adv', 'Attacks against you have advantage (for the attacker)'], ['info', 'You fail checks that need sight']],
  Charmed: [['info', 'The charmer has advantage on social checks against you; you can\'t attack them']],
  Deafened: [['info', 'You fail checks that need hearing']],
  Frightened: [['dis', 'Ability checks and attack rolls while the source is in sight']],
  Grappled: [['info', 'Speed is 0']],
  Incapacitated: [['info', 'No actions or reactions']],
  Invisible: [['adv', 'Your attack rolls'], ['dis', 'Attacks against you have disadvantage (for the attacker)']],
  Paralyzed: [['info', 'Auto-fail STR and DEX saves; no actions or reactions'], ['adv', 'Attacks against you have advantage; hits within 5 ft are crits']],
  Petrified: [['info', 'Auto-fail STR and DEX saves; resistance to all damage'], ['adv', 'Attacks against you have advantage']],
  Poisoned: [['dis', 'Attack rolls and ability checks']],
  Prone: [['dis', 'Your attack rolls'], ['adv', 'Attackers within 5 ft have advantage; farther attackers have disadvantage']],
  Restrained: [['dis', 'Your attack rolls and DEX saves'], ['adv', 'Attacks against you have advantage']],
  Shocked: [['info', 'Speed halved; no reactions']],
  Stunned: [['info', 'Auto-fail STR and DEX saves; no actions or reactions'], ['adv', 'Attacks against you have advantage']],
  Unconscious: [['info', 'Auto-fail STR and DEX saves; you drop prone'], ['adv', 'Attacks against you have advantage; hits within 5 ft are crits']] };
const EXH_FX = [null, [['dis', 'Ability checks (exhaustion 1+)']], [['info', 'Speed halved (exhaustion 2+)']], [['dis', 'Attack rolls and saving throws (exhaustion 3+)']], [['info', 'HP maximum halved (exhaustion 4+)']], [['info', 'Speed 0 (exhaustion 5+)']], [['info', 'Death (exhaustion 6)']]];
function advSentence(name, html) {
  const sents = stripTags(html).split(/(?<=[.!?])\s+/).filter(x => /\b(dis)?advantage\b/i.test(x));
  if (!sents.length) return null;
  const t = sents[0].length > 220 ? sents[0].slice(0, 217) + '…' : sents[0];
  return { id: uid(), kind: /\bdisadvantage\b/i.test(t) && !/\badvantage\b/i.test(t.replace(/disadvantage/gi, '')) ? 'dis' : 'adv', text: t, src: name };
}
function suggestAdv(c, name, html) { const s2 = advSentence(name, html); if (!s2) return; c.advSuggest = (c.advSuggest || []).filter(x => x.src !== name); c.advSuggest.unshift(s2); c.advSuggest = c.advSuggest.slice(0, 5); }
function advPanel(c) {
  const fromFeat = (c.custom || []).flatMap(f => (f.adv || []).filter(a => a.when !== 'use').map(a => ({ kind: a.kind, text: a.text, src: f.n })));
  const fromCond = [...fromFeat, ...c.conds.flatMap(n => (COND_FX[n] || []).map(([kd, t]) => ({ kind: kd, text: t, src: n }))), ...(EXH_FX.slice(1, (+c.exh || 0) + 1).flat().filter(Boolean).map(([kd, t]) => ({ kind: kd, text: t, src: 'Exhaustion' })))];
  const pill = kd => kd === 'adv' ? '<span class="tag advt">ADV</span>' : kd === 'dis' ? '<span class="tag dist">DIS</span>' : '<span class="tag">NOTE</span>';
  return `<h3 style="margin-top:14px">Advantages & disadvantages</h3>
    <div class="list">${(c.advs || []).map(a => `<div class="li small advrow">${pill(a.kind)}<span>${esc(a.text)}${a.src ? ` <span class="muted">· ${esc(a.src)}</span>` : ''}</span><span class="spacer"></span><label class="small muted"><input type="checkbox" data-act="advkeep" data-id="${a.id}" ${a.keep ? 'checked' : ''}> keep</label><button class="small" data-act="rmadv" data-id="${a.id}">✕</button></div>`).join('')}
    ${fromCond.map(a => `<div class="li small advrow">${pill(a.kind)}<span>${esc(a.text)} <span class="muted">· ${esc(a.src)}</span></span></div>`).join('')}
    ${!(c.advs || []).length && !fromCond.length ? '<span class="muted small">None right now</span>' : ''}</div>
    ${(c.advSuggest || []).map(s2 => `<div class="suggest small"><b>${esc(s2.src)}</b> mentions ${s2.kind === 'dis' ? 'disadvantage' : 'advantage'}: “${esc(s2.text)}” <div class="row" style="margin-top:4px"><button class="small primary" data-act="advaccept" data-id="${s2.id}">Add it</button><button class="small" data-act="advdismiss" data-id="${s2.id}">Dismiss</button></div></div>`).join('')}
    <div class="row" style="margin-top:8px"><select id="advKind"><option value="adv">Advantage</option><option value="dis">Disadvantage</option></select><input id="advText" placeholder="On what? e.g. Perception checks" style="flex:1;min-width:120px"><button class="small" data-act="addadv">Add</button></div>
    <p class="small muted">Ones you add stay until you remove them or take a long rest (tick "keep" to make one permanent).</p>`;
}

/* ---------------- WANT LIST ---------------- */
function wantGroup(w) {
  if (w.t === 'p') { const p = D.powers[w.id]; return p ? (p.k === 'force' ? 'Force powers' : 'Tech powers') : null; }
  if (w.t === 'i') return D.items[w.id] ? 'Items' : null;
  if (w.t === 's') return 'Species'; if (w.t === 'b') return 'Backgrounds'; if (w.t === 'a') return 'Archetypes';
  const f = D.features[w.id]; if (!f) return null;
  return f.c === 'invocation' ? `${invClass(f.it)} options` : plural(CAT_LABEL[f.c] || 'Other');
}
const wantObj = w => ({ f: D.features, p: D.powers, i: D.items, s: D.species, b: D.backgrounds, a: D.archetypes })[w.t]?.[w.id];
const isWanted = (c, t, id) => (c.want || []).some(w => w.t === t && w.id === id);
function hasIt(c, w) { return w.t === 'f' ? c.extra.includes(w.id) || (K?.features || []).some(o => o.id === w.id) : w.t === 'p' ? c.powers.includes(w.id) : w.t === 'i' ? c.inv.some(i => i.id === w.id) : w.t === 's' ? c.species === w.id : w.t === 'b' ? c.background === w.id : w.t === 'a' ? c.classes.some(x => x.arch === w.id) : false; }
const wantBtn = (c, t, id) => c ? `<button class="small want ${isWanted(c, t, id) ? 'on' : ''}" data-act="wanttog" data-t="${t}" data-id="${id}" title="Add to your Want list">${isWanted(c, t, id) ? '★ Wanted' : '☆ Want'}</button>` : '';
function renderWant(c, k) {
  const groups = {};
  (c.want || []).forEach(w => { const g = wantGroup(w); if (g && wantObj(w)) (groups[g] ||= []).push(w); });
  const body = w => { const o = wantObj(w); if (w.t === 'p') return `<p class="small muted">${o.l ? 'Level ' + o.l : 'At-will'} · ${SCHOOL[o.sch] || ''} · ${esc(actTxt(o))}${o.req ? ' · Prerequisite: ' + esc(o.req) : ''}</p>${o.d}`;
    if (w.t === 'f') return `${o.r ? `<p class="small muted">Requires: ${esc(o.r)}</p>` : ''}${o.d}`; if (w.t === 'b') return `<p>${esc(o.sk)}</p>${o.ft}`; if (w.t === 's') return (o.f || []).map(id => D.features[id]).filter(Boolean).map(f => `<p><b>${esc(f.n)}.</b> ${esc(stripTags(f.d))}</p>`).join(''); return o.d || ''; };
  const sub = w => { const o = wantObj(w); if (w.t === 'p') return `<span class="tag">${o.l ? 'Lv ' + o.l : 'At-will'}</span>${['action', 'bonus', 'reaction'].includes(o.at) ? `<span class="tag ${o.at}">${ECON[o.at][0]}</span>` : ''}`;
    if (w.t === 'f') return `${tags(o.a)}${o.r ? `<span class="tag">Req: ${esc(o.r)}</span>` : ''}`; if (w.t === 'i') return `<span class="tag">${esc(o.aty ? o.aty + ' armor' : o.c)}</span>${o.cost ? `<span class="tag">${o.cost} cr</span>` : ''}`;
    if (w.t === 'a') return `<span class="tag">${esc(D.classes[o.cls]?.n || '')}</span>`; return ''; };
  return `<div class="row" style="margin-bottom:6px"><h2 style="margin:0">Want</h2><span class="spacer"></span><span class="muted small">${(c.want || []).length} things you're considering</span></div>
  <p class="small muted">Tap ☆ Want in the Library or any add-from-list pop-up to save something here.</p>
  ${Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0])).map(([g, list]) => colH('want:' + g, esc(g), 'div', 'section-h', ` <span class="colcount">${list.length}</span>`) + (isCol('want:' + g) ? '' : list.map(w => { const o = wantObj(w); const have = hasIt(c, w);
    return `<details class="card"><summary><span class="t">${esc(o.n)}</span>${sub(w)}${have ? '<span class="tag">On your character</span>' : ''}<span class="spacer"></span>
      ${have ? '' : `<button class="small primary" data-act="wantadd" data-t="${w.t}" data-id="${w.id}">${w.t === 'p' ? 'Learn' : w.t === 's' || w.t === 'b' || w.t === 'a' ? 'Use' : 'Add'}</button>`}<button class="small danger" data-act="wantrm" data-t="${w.t}" data-id="${w.id}">Remove</button></summary><div class="body">${body(w)}</div></details>`; }).join(''))).join('')
  || '<div class="empty">Nothing on your list yet.</div>'}`;
}

/* ---------------- pickers ---------------- */
const ECON_ORDER = { action: 1, bonus: 2, reaction: 3, trigger: 4 };
const econOf = x => (x.a || []).filter(t => ECON_ORDER[t]).sort((a, b) => ECON_ORDER[a] - ECON_ORDER[b])[0] || '';
const econName = e => e ? ECON[e][0].split(' (')[0] : 'Passive / other';
const powerEcon = p => ['action', 'bonus', 'reaction'].includes(p.at) ? p.at : 'other';
function pickerMeta(items) {
  const x = items[0] || {};
  if ('l' in x && 'sch' in x) return {
    sorts: [['Name', p => p.n], ['Level', p => p.l, 1], ['Casting time', p => ({ action: 1, bonus: 2, reaction: 3 }[p.at] || 4) * 100 + p.l, 1], ['Alignment', p => SCHOOL[p.sch] || '']],
    filters: [['Level', p => p.l ? 'Level ' + p.l : 'At-will', (a, b) => (a === 'At-will' ? 0 : +a.slice(6)) - (b === 'At-will' ? 0 : +b.slice(6))], ['Casting time', p => actTxt(p)], ['Alignment', p => SCHOOL[p.sch] || ''], ['Concentration', p => p.conc ? 'Concentration' : 'No concentration'], ['Prerequisite', p => p.req ? 'Has a prerequisite' : 'No prerequisite']] };
  if (Array.isArray(x.a)) return {
    sorts: [['Name', f => f.n], ['Action type', f => (ECON_ORDER[econOf(f)] || 9), 1], ['Requirement', f => f.r || '~']],
    filters: [['Action type', f => econName(econOf(f)), (a, b) => a.localeCompare(b)], ['Requirement', f => f.r || 'No requirement'], ['Source', f => f.s || '']] };
  if ('c' in x && 'cost' in x) return {
    sorts: [['Name', i => i.n], ['Category', i => i.aty ? i.aty + ' armor' : i.c], ['Cost', i => +i.cost || 0, 1], ['Weight', i => +i.wt || 0, 1]],
    filters: [['Category', i => i.aty ? i.aty + ' armor' : i.c], ['Weapon type', i => wtype(i.wt_)]] };
  return { sorts: [['Name', i => i.n]], filters: [] };
}
function picker(title, items, onPick, sub = () => '', opt = null) {
  const meta = pickerMeta(items);
  const fsel = meta.filters.map(([l, fn, cmp], fi) => { const vals = [...new Set(items.map(fn).filter(v => v !== ''))].sort(cmp || ((a, b) => String(a).localeCompare(String(b))));
    return vals.length > 1 ? `<select data-pf="${fi}"><option value="">${esc(l)}: all</option>${vals.map(v => `<option>${esc(v)}</option>`).join('')}</select>` : ''; }).join('');
  modal(`<h2>${esc(title)}</h2><div class="row">${opt?.groups ? `<select id="pgroup">${opt.groups.map(([g, l]) => `<option value="${g}" ${g === opt.start ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : ''}<input id="pq" placeholder="Search…" style="flex:1;min-width:160px"></div>
    <div class="row" style="margin-top:6px"><select id="psort">${meta.sorts.map(([l], i) => `<option value="${i}">Sort: ${esc(l)}</option>`).join('')}</select><button class="small" id="pdir">▲</button>${fsel}<span class="muted small" id="pcount"></span></div>
    <div class="picker-list" id="plist"></div>`);
  let dir = 1;
  const draw = () => {
    const q = $('#pq').value.toLowerCase(); const g = opt?.groups ? $('#pgroup').value : null;
    const fv = [...document.querySelectorAll('[data-pf]')].map(s2 => [+s2.dataset.pf, s2.value]).filter(([, v]) => v);
    const [, key, num] = meta.sorts[+$('#psort').value];
    let list = items.filter(x => (!g || opt.inGroup(x, g)) && (!q || x.n.toLowerCase().includes(q)) && fv.every(([fi, v]) => String(meta.filters[fi][1](x)) === v));
    list.sort((a, b) => { const va = key(a), vb = key(b); const r = num ? va - vb : String(va).localeCompare(String(vb)); return (r || a.n.localeCompare(b.n)) * dir; });
    $('#pcount').textContent = `${list.length} found`;
    list = list.slice(0, 300);
    $('#plist').innerHTML = list.map(x => `<details class="card"><summary><span class="t">${esc(x.n)}</span>${sub(x)}<span class="spacer"></span>${opt?.want ? wantBtn(C(), opt.want, x.id) : ''}<button class="small primary" data-pick="${x.id}">Add</button></summary><div class="body">${x.d || ''}</div></details>`).join('') || '<p class="muted">No matches.</p>';
  };
  $('#pq').oninput = draw; $('#psort').onchange = draw; document.querySelectorAll('[data-pf]').forEach(s2 => { s2.onchange = draw; });
  $('#pdir').onclick = () => { dir *= -1; $('#pdir').textContent = dir > 0 ? '▲' : '▼'; draw(); };
  if (opt?.groups) $('#pgroup').onchange = draw; draw();
  $('#plist').onclick = e => { const wb = e.target.closest('[data-act=wanttog]'); if (wb) { e.preventDefault(); e.stopPropagation(); return act('wanttog', wb); } const b = e.target.closest('[data-pick]'); if (b) { e.preventDefault(); onPick(b.dataset.pick); b.textContent = 'Added ✓'; b.disabled = true; } };
}

/* ---------------- events ---------------- */
function setPath(obj, path, val) { const p = path.split('.'); let o = obj; while (p.length > 1) o = o[p.shift()]; o[p[0]] = val; }
function getPath(obj, path) { return path.split('.').reduce((o, k) => o?.[k], obj); }

document.addEventListener('change', e => {
  const t = e.target; const c = C();
  if (t.id === 'charSelect') { store.cur = t.value; return commit(); }
  if (t.id === 'fileImport') return importFile(t.files[0]);
  if (t.id === 'onlyAvail') { store.onlyAvail = t.checked; return commit(); }
  if (t.dataset.libf !== undefined) { store.libState[store.lib || 'species'].f[t.dataset.libf] = t.value; return commit(); }
  if (t.id === 'noteSort') { store.noteSort = t.value; return commit(); }
  if (t.id === 'noteFilter') { store.noteFilter = t.value; return commit(); }
  if (t.dataset.fx !== undefined && CFW) {
    const fx = CFW.fx[+t.dataset.fx];
    if (t.dataset.ff) fx[t.dataset.ff] = t.value;
    else if (t.dataset.tfa) { const tm = fx.terms[+t.dataset.ti]; const set = new Set(tm.a || []); t.checked ? set.add(t.dataset.tfa) : set.delete(t.dataset.tfa); tm.a = ABIL.filter(a => set.has(a)); }
    else if (t.dataset.tf) { const tm = fx.terms[+t.dataset.ti]; tm[t.dataset.tf] = ['v', 'n', 's', 'm'].includes(t.dataset.tf) ? +t.value : t.value; }
    return drawFx();
  }
  if (t.dataset.hp && c) { const before = K.hpMax; const v = parseInt(t.value); const hdN = +t.max; if (t.value === '' || isNaN(v)) delete c.hpRolls[t.dataset.hp]; else c.hpRolls[t.dataset.hp] = Math.max(1, Math.min(hdN, v));
    const after = calc(c).hpMax; if (c.hp.cur != null) c.hp.cur = Math.max(0, Math.min(after, c.hp.cur + after - before)); return commit(); }
  if (t.dataset.cfadv !== undefined && CFW) { CFW.adv[+t.dataset.cfadv][t.dataset.af] = t.value; return; }
  if (t.id === 'creditMode') return updCredit();
  if (t.dataset.pl && c) { const p = c.players.find(x => x.id === t.dataset.pl); if (p) { p[t.dataset.nf] = t.value; store.plOpen = p.id; } return commit(); }
  if (t.dataset.invsort) { (store.invSort ||= {})[t.dataset.invsort] = t.value; return commit(); }
  if (t.id === 'poolMod') { store.poolMod = +t.value || 0; return commit(); }
  if (t.dataset.npc && c) { const n = c.npcs.find(x => x.id === t.dataset.npc); if (n) { n[t.dataset.nf] = t.value; store.npcOpen = n.id; } return commit(); }
  if (t.dataset.note && c) { const n = c.notes2.find(x => x.id === t.dataset.note); if (n) { n[t.dataset.nf] = t.value; n.updated = Date.now(); store.noteOpen = n.id; } return commit(); }
  if (!c) return;
  if (t.dataset.f) {
    const old = getPath(c, t.dataset.f);
    let v = t.type === 'checkbox' ? t.checked : t.value;
    if (t.type === 'number') v = t.value === '' ? (t.dataset.f === 'hp.override' ? null : 0) : +t.value;
    setPath(c, t.dataset.f, v);
    if (t.dataset.f === 'name' && !v) c.name = old;
    return commit();
  }
  if (t.dataset.cls !== undefined) {
    const x = c.classes[+t.dataset.cls]; const key = t.dataset.k;
    if (key === 'level') x.level = Math.max(1, Math.min(20, +t.value || 1));
    else if (key === 'id') { x.id = t.value; x.arch = ''; x.choices = {}; x.archChoices = {}; }
    else if (key === 'arch') { x.arch = t.value; x.archChoices = {}; }
    return commit();
  }
  if (t.dataset.act === 'advkeep') { const a = c.advs.find(x => x.id === t.dataset.id); if (a) a.keep = t.checked; return commit(); }
  if (t.dataset.act === 'equip') { c.inv[+t.dataset.n].eq = t.checked; return commit(); }
  if (t.dataset.act === 'np') { c.inv[+t.dataset.n].np = t.checked; return commit(); }
  if (t.dataset.act === 'qty') { c.inv[+t.dataset.n].qty = +t.value; return commit(); }
});
document.addEventListener('input', e => {
  const c = C();
  if (e.target.id === 'creditAmt') return updCredit();
  if (e.target.dataset.pl && c && e.target.tagName === 'TEXTAREA') { const p = c.players.find(x => x.id === e.target.dataset.pl); if (p) { p[e.target.dataset.nf] = e.target.value; save(); } return; }
  if (e.target.dataset.npc && c && e.target.tagName === 'TEXTAREA') { const n = c.npcs.find(x => x.id === e.target.dataset.npc); if (n) { n[e.target.dataset.nf] = e.target.value; save(); } return; }
  if (e.target.dataset.note && c && e.target.dataset.nf === 'body') { const n = c.notes2.find(x => x.id === e.target.dataset.note); if (n) { n.body = e.target.value; n.updated = Date.now(); save(); } return; }
  for (const [id, setter] of [['libq', v => { store.libState[store.lib || 'species'].q = v; }], ['noteq', v => { store.noteQ = v; }], ['npcq', v => { store.npcQ = v; }], ['plq', v => { store.plQ = v; }]]) if (e.target.id === id) { setter(e.target.value); const pos = e.target.selectionStart; save(); render(); const i = $('#' + id); i.focus(); i.setSelectionRange(pos, pos); return; }
  if (e.target.id === 'aq') { store.aq = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#aq'); i.focus(); i.setSelectionRange(pos, pos); }
});
document.addEventListener('click', e => {
  const tab = e.target.closest('#tabs button');
  if (tab) { store.tab = tab.dataset.tab; save(); window.scrollTo(0, 0); return render(); }
  if (e.target.closest('[data-close]') || e.target.id === 'modal') return closeModal();
  const cl = e.target.closest('[data-collapse]'); if (cl && !e.target.closest('button,input,select,a')) { const key = cl.dataset.collapse; (store.col ||= {})[key] = !store.col[key]; save(); return render(); }
  const nv = e.target.closest('[data-notesview]'); if (nv) { store.notesView = nv.dataset.notesview; save(); return render(); }
  const ck = e.target.closest('[data-calc]'); if (ck) return calcPress(ck.dataset.calc);
  const cu = e.target.closest('[data-calcuse]'); if (cu) { store.calcExpr = (store.calcExpr || '') + cu.dataset.calcuse; save(); return render(); }
  const plS = e.target.closest('[data-plid] > summary'); if (plS) { const id = plS.parentElement.dataset.plid; store.plOpen = plS.parentElement.open ? null : id; save(); }
  const nt = e.target.closest('[data-npctab]'); if (nt) { store.npcTab = nt.dataset.npctab; save(); return render(); }
  const npcS = e.target.closest('[data-npcid] > summary'); if (npcS) { const id = npcS.parentElement.dataset.npcid; store.npcOpen = npcS.parentElement.open ? null : id; save(); }
  if (e.target.closest('[data-act=closeroll]')) { $('#rollpop').classList.add('hidden'); return; }
  const fw = e.target.closest('[data-act=follow]'); if (fw) { $('#rollpop')._follow?.[+fw.dataset.i]?.(); return; }
  const tg = e.target.closest('[data-tabgo]'); if (tg) { closeModal(); store.tab = tg.dataset.tabgo; save(); return render(); }
  const lb = e.target.closest('[data-lib]'); if (lb) { store.lib = lb.dataset.lib; store.libOpen = null; save(); return render(); }
  const ls = e.target.closest('[data-libsort]'); if (ls) { const st = store.libState[store.lib || 'species']; const i = +ls.dataset.libsort; if (st.sort === i) st.dir *= -1; else { st.sort = i; st.dir = 1; } save(); return render(); }
  const lo = e.target.closest('[data-libopen]'); if (lo && !e.target.closest('[data-act]')) { store.libOpen = store.libOpen === lo.dataset.libopen ? null : lo.dataset.libopen; save(); return render(); }
  const ns = e.target.closest('[data-noteid] > summary'); if (ns) { const id = ns.parentElement.dataset.noteid; store.noteOpen = ns.parentElement.open ? null : id; save(); }
  if (e.target.id === 'btnNew') return act('new');
  if (e.target.id === 'btnExport') return act('export');
  if (e.target.id === 'btnImport') return act('import');
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'INPUT' && el.type !== 'button') return;
  if (el.closest('summary') && el.tagName !== 'SUMMARY') e.preventDefault();
  if (el.tagName === 'A') e.preventDefault();
  act(el.dataset.act, el);
});

function act(a, el) {
  const c = C(); const k = K; const d = el?.dataset || {};
  switch (a) {
    case 'new': { const n = migrate(newChar()); store.chars.push(n); store.cur = n.id; store.tab = 'build'; return commit(); }
    case 'export': {
      if (!c) return;
      const json = JSON.stringify({ sw5eTracker: 1, character: c });
      modal(`<h2>Share ${esc(c.name)}</h2><p class="small muted">Download a file, or copy the text and paste it to a friend (Discord works fine). They load it with Import.</p>
        <div class="row"><button class="primary" data-act="download">Download file</button><button data-act="copyjson">Copy text</button></div>
        <textarea id="jsonOut" readonly style="margin-top:10px;min-height:120px">${esc(json)}</textarea>
        <h3 style="margin-top:16px">Export all characters</h3><p class="small muted">Back up every character in this browser at once (${store.chars.length}), or move them all to another device or browser.</p>
        <div class="row"><button class="primary" data-act="downloadall">Download all</button><button data-act="copyall">Copy all as text</button></div>`);
      return;
    }
    case 'download': {
      const blob = new Blob([JSON.stringify({ sw5eTracker: 1, character: c }, null, 1)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url;
      link.download = (c.name || 'character').replace(/[^\w\- ]+/g, '') + '.sw5e.json'; document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000); return toast('Download started (if nothing happens, use Copy text)');
    }
    case 'downloadall': case 'copyall': {
      const all = JSON.stringify({ sw5eTracker: 1, characters: store.chars }, null, a === 'downloadall' ? 1 : 0);
      if (a === 'copyall') { (navigator.clipboard?.writeText(all) || Promise.reject()).then(() => toast('All characters copied'), () => { const ta = $('#jsonOut'); ta.value = all; ta.select(); try { document.execCommand('copy'); toast('All characters copied'); } catch (e) { toast('Select the text and copy it'); } }); return; }
      const blob = new Blob([all], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url;
      link.download = 'sw5e-all-characters.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); return toast('Download started (if nothing happens, use Copy all)');
    }
    case 'copyjson': {
      const ta = $('#jsonOut'); ta.select();
      (navigator.clipboard?.writeText(ta.value) || Promise.reject()).then(() => toast('Copied'), () => { try { document.execCommand('copy'); toast('Copied'); } catch (e) { toast('Select the text and copy it'); } });
      return;
    }
    case 'import':
      return modal(`<h2>Import a character</h2><label class="btn">Choose a file<input type="file" id="fileImport" accept=".json,application/json" hidden></label>
        <p class="small muted">Or paste character text:</p><textarea id="jsonIn" style="min-height:120px"></textarea><button class="primary" data-act="pastein">Import text</button>`);
    case 'pastein': return importText($('#jsonIn').value);
    case 'delete':
      return modal(`<h2>Delete ${esc(c.name)}?</h2><p>This removes the character from this browser. Export it first if you want a backup.</p><button class="danger" data-act="confirmdelete">Delete</button> <button data-close>Cancel</button>`);
    case 'confirmdelete':
      closeModal(); store.chars = store.chars.filter(x => x.id !== c.id); store.cur = store.chars[0]?.id || null; store.tab = 'sheet'; return commit();
  }
  if (!c) return;
  const hpCur = () => c.hp.cur ?? k.hpMax;
  switch (a) {
    case 'use': { const u = (c.uses[d.k] || 0) + +d.d; const o = k.features.find(f => f.id === d.k); c.uses[d.k] = Math.max(0, Math.min(o?.max ?? 99, u)); break; }
    case 'usebox': { const i = +d.i; const u = c.uses[d.k] || 0; c.uses[d.k] = i < u ? i : i + 1;
      if (c.uses[d.k] > u && d.econ) useEcon(c, d.econ, k);
      if (c.uses[d.k] > u) { const o = k.features.find(f => f.id === d.k); applyCustomAdv(c, d.k, 'use'); if (o) { suggestAdv(c, o.f.n, o.f.d); if ((c.advSuggest || [])[0]?.src === o.f.n) toast(`${o.f.n} mentions advantage, see your Sheet`); } } break; }
    case 'fp': case 'tp': case 'sup': {
      const key = a + 'Used'; const max = a === 'sup' ? k.sup.dice : k.cast[a === 'fp' ? 'force' : 'tech'].points;
      c[key] = Math.max(0, Math.min(max, c[key] + +d.d)); break;
    }
    case 'dmg': case 'heal': {
      let n = +($('#hpAmt').value || 0); if (!n) return;
      if (a === 'dmg') { const t = Math.min(c.hp.temp || 0, n); c.hp.temp -= t; n -= t; c.hp.cur = Math.max(0, hpCur() - n); }
      else { c.hp.cur = Math.min(k.hpMax, hpCur() + n); if (c.hp.cur > 0) c.death = { s: 0, f: 0 }; }
      break;
    }
    case 'hd': {
      const die = d.die; c.hdUsed[die] = (c.hdUsed[die] || 0) + 1;
      const roll = 1 + Math.floor(Math.random() * +die.slice(1)); const heal = Math.max(0, roll + k.mod.con);
      c.hp.cur = Math.min(k.hpMax, hpCur() + heal); toast(`Rolled ${roll} ${sgn(k.mod.con)} = ${heal} HP`); break;
    }
    case 'death': { const cur = c.death[d.t]; c.death[d.t] = +d.i < cur ? +d.i : +d.i + 1; break; }
    case 'short': {
      k.features.forEach(o => { if (o.per === 'sr') c.uses[o.id] = 0; });
      c.tpUsed = 0; c.supUsed = 0; c.turn = { action: false, bonus: false, reaction: false }; toast('Short rest: tech points, superiority dice and short-rest features restored'); break;
    }
    case 'long': {
      k.features.forEach(o => { if (['sr', 'lr', 'day'].includes(o.per)) c.uses[o.id] = 0; });
      c.tpUsed = 0; c.supUsed = 0; c.fpUsed = 0; c.highUsed = {}; c.hp.cur = k.hpMax; c.hp.temp = 0; c.death = { s: 0, f: 0 }; c.conc = ''; c.turn = { action: false, bonus: false, reaction: false };
      c.advs = (c.advs || []).filter(a => a.keep); c.advSuggest = [];
      // regain half your hit dice (minimum 1)
      let regain = Math.max(1, Math.floor(k.lvl / 2));
      for (const die of Object.keys(c.hdUsed).sort((x, y) => +y.slice(1) - +x.slice(1))) { const r = Math.min(regain, c.hdUsed[die]); c.hdUsed[die] -= r; regain -= r; }
      if (c.exh > 0) c.exh--;
      toast('Long rest: everything restored'); break;
    }
    case 'cast': {
      const p = D.powers[d.id]; const sel = document.querySelector(`[data-castlvl="${d.id}"]`); const lvl = sel ? +sel.value : p.l;
      const [ok, why] = canCast(c, k, p, lvl); if (!ok) return toast(why);
      if (lvl) c[p.k === 'force' ? 'fpUsed' : 'tpUsed'] += lvl + 1;
      if (lvl >= k.cast[p.k].limit) c.highUsed[p.k + lvl] = true;
      if (p.conc) { if (c.conc && c.conc !== p.n) toast(`Dropped concentration on ${c.conc}`); c.conc = p.n; }
      const econ = { action: 'action', bonus: 'bonus', reaction: 'reaction' }[p.at]; if (econ) useEcon(c, econ, k);
      castPop(p, lvl, k);
      suggestAdv(c, p.n, p.d);
      toast(`Cast ${p.n}${lvl ? ` at level ${lvl} (−${lvl + 1} points)` : ''}`); break;
    }
    case 'endconc': c.conc = ''; break;
    case 'turn': c.turn[d.e] = !c.turn[d.e]; (store.col ||= {})['act:' + d.e] = c.turn[d.e]; if (d.e === 'action' && !c.turn.action) c.turn.attacks = 0; break;
    case 'newturn': c.turn = { action: false, bonus: false, reaction: false, attacks: 0 }; ['action', 'bonus', 'reaction'].forEach(e => { (store.col ||= {})['act:' + e] = false; }); break;
    case 'stduse': { if (el.closest('.locked')) return; useEcon(c, d.e, k); toast(`${d.t}: ${d.d}`); break; }
    case 'togsave': { const s = new Set(c.extraSaves); s.has(d.a) ? s.delete(d.a) : s.add(d.a); c.extraSaves = [...s]; break; }
    case 'togskill': { const cyc = { 0: 1, 1: 2, 2: .5, .5: 0 }; c.skills[d.s] = cyc[c.skills[d.s] || 0]; break; }
    case 'addcond': { const v = $('#condSel').value; if (v && !c.conds.includes(v)) c.conds.push(v); break; }
    case 'rmcond': c.conds = c.conds.filter(x => x !== d.n); break;
    case 'condinfo': return modal(`<h2>Conditions</h2>${Object.values(D.conditions).map(x => `<details class="card"><summary><span class="t">${esc(x.n)}</span></summary><div class="body">${x.d}</div></details>`).join('')}`);
    case 'info': return modal(`<h2>${esc(d.t)}</h2><p>${esc(d.d)}</p>`);
    case 'speciesinfo': { const sp = D.species[c.species]; return modal(`<h2>${esc(sp.n)}</h2>${sp.d}`); }
    case 'iteminfo': { const i = c.inv[+d.n]; const it = D.items[i.id]; const w = it?.dmg ? weaponInfo(i, k) : null;
      return modal(`<h2>${esc(i.name || it?.n)}</h2>${w ? `<p><b>${sgn(w.hit)}</b> to hit · ${esc(w.dmg)} · ${esc(w.rng)}</p><p class="small">${Object.keys(it.pr || {}).map(p => D.props[p] ? `<b>${esc(D.props[p].n)}.</b> ${esc(D.props[p].d)}` : '').filter(Boolean).join('<br>')}</p>` : ''}${it ? `<p class="small muted">Cost ${it.cost ?? '—'} cr · Weight ${it.wt ?? '—'} lb</p>${it.d}` : `<p>${esc(i.note || '')}</p>`}
      <div class="formrow"><label>Notes</label><input id="itemNote" value="${esc(i.note || '')}"></div><button class="primary" data-act="savenote" data-n="${d.n}">Save note</button>`); }
    case 'savenote': c.inv[+d.n].note = $('#itemNote').value; closeModal(); break;
    case 'rmitem': c.inv.splice(+d.n, 1); break;
    case 'additem': {
      const items = Object.entries(D.items).map(([id, v]) => ({ id, ...v }));
      return picker('Add item', items.sort(byName), id => { c.inv.push({ id, qty: 1, eq: false }); save(); render(); },
        x => `<span class="tag">${esc(x.aty ? x.aty + ' armor' : x.c)}</span>${x.dmg?.length ? `<span class="tag">${esc(x.dmg.map(p => p[0].replace(/\s*\+\s*@mod/, '') + ' ' + p[1]).join(' + '))}</span>` : ''}${x.ac ? `<span class="tag">AC ${x.ac}</span>` : ''}${x.cost ? `<span class="tag">${x.cost} cr</span>` : ''}`, { want: 'i' });
    }
    case 'addcustom': return modal(`<h2>Custom item</h2><div class="formrow"><label>Name</label><input id="cName"></div><div class="formrow"><label>Weight (lb)</label><input id="cWt" type="number" value="0"></div><div class="formrow"><label>Notes</label><input id="cNote"></div><button class="primary" data-act="savecustom">Add</button>`);
    case 'savecustom': { const n = $('#cName').value.trim(); if (!n) return; c.inv.push({ id: '', name: n, wt: +$('#cWt').value || 0, note: $('#cNote').value, qty: 1, eq: false }); closeModal(); break; }
    case 'addpower': {
      const t = d.k; const cast = k.cast[t];
      const items = Object.entries(D.powers).filter(([id, p]) => p.k === t && !c.powers.includes(id)).map(([id, p]) => ({ id, ...p }))
        .sort((x, y) => x.l - y.l || x.n.localeCompare(y.n));
      return picker(`Learn a ${t} power (max level ${cast.maxPower})`, items, id => { if (!c.powers.includes(id)) c.powers.push(id); save(); render(); },
        x => `<span class="tag ${x.l > cast.maxPower ? 'conc' : ''}">${x.l ? 'Lv ' + x.l : 'At-will'}</span><span class="tag">${SCHOOL[x.sch] || ''}</span>${x.at && ECON[x.at] ? `<span class="tag ${x.at}">${ECON[x.at][0]}</span>` : ''}${x.req ? `<span class="tag">Req: ${esc(x.req)}</span>` : ''}`, { want: 'p' });
    }
    case 'rmpower': c.powers = c.powers.filter(x => x !== d.id); break;
    case 'addfeat': {
      const groups = [['feat', 'Feats'], ['fightingstyle', 'Fighting styles'], ['fightingmastery', 'Fighting masteries'], ['lightsaberform', 'Lightsaber forms'], ['maneuver', 'Maneuvers'],
        ...Object.entries(D.classes).map(([id, v]) => ['inv:' + id, `${v.n} options (${(v.ch[0]?.t || 'class options').replace(v.n + ' ', '')})`]),
        ['archetype', 'Archetype features'], ['class', 'Class features'], ['species', 'Species traits']];
      const inGroup = (f, g) => g.startsWith('inv:') ? f.c === 'invocation' && f.it === g.slice(4) + 'Invocation' : f.c === g;
      const all = Object.entries(D.features).filter(([id, f]) => !c.extra.includes(id)).map(([id, f]) => ({ id, ...f })).sort(byName);
      const start = d.cat || 'feat';
      picker(d.cat ? `Add ${CAT_LABEL[d.cat].toLowerCase()}` : 'Add from a list', all, id => { if (!c.extra.includes(id)) c.extra.push(id); save(); render(); },
        x => `${tags(x.a)}${x.c === 'invocation' ? `<span class="tag">${esc(invClass(x.it))}</span>` : ''}${x.r ? `<span class="tag">Req: ${esc(x.r)}</span>` : ''}`,
        { groups, start, inGroup, want: 'f' });
      return;
    }
    case 'rmextra': c.extra = c.extra.filter(x => x !== d.id); break;
    case 'levelup': return levelUpModal(c, k);
    case 'cfadvadd': CFW.adv.push({ kind: 'adv', text: '', when: 'always' }); return drawCfAdv();
    case 'cfadvrm': CFW.adv.splice(+d.i, 1); return drawCfAdv();
    case 'applyadv': { if (el.closest('.locked')) return; const n = applyCustomAdv(c, d.id, 'btn'); if (d.econ) useEcon(c, d.econ, k); toast(n ? `Added ${n} to your Sheet` : 'Already on your Sheet'); break; }
    case 'credits': case 'pcredits': { const f = a === 'credits' ? 'credits' : 'partyCredits'; const cur = +c[f] || 0;
      return modal(`<h2>Adjust ${f === 'credits' ? 'your' : 'party'} credits</h2><p class="muted">Current: ${cur.toLocaleString()} credits</p>
      <div class="row"><select id="creditMode" data-field="${f}"><option value="add">Add</option><option value="sub">Subtract</option><option value="set">Set to</option></select><input type="number" id="creditAmt" placeholder="0" min="0" style="width:140px"> credits</div>
      <p>Result: <b id="creditRes">${cur.toLocaleString()}</b> credits</p><div class="row"><button class="primary" data-act="creditapply" data-field="${f}">Apply</button><button data-close>Close</button></div>`); }
    case 'creditapply': { const f = d.field || 'credits'; c[f] = creditResult(c); closeModal(); toast(`${f === 'credits' ? 'Credits' : 'Party credits'}: ${c[f].toLocaleString()}`); break; }
    case 'hpset': { const key = d.key; const v = d.v === 'avg' ? null : d.v === 'roll' ? rnd(+d.hd) : null; const before = k.hpMax;
      if (v == null) delete c.hpRolls[key]; else c.hpRolls[key] = v; const after = calc(c).hpMax; if (c.hp.cur != null) c.hp.cur = Math.max(0, Math.min(after, c.hp.cur + after - before));
      if (d.v === 'roll') toast(`Rolled ${v} on a d${d.hd}`);
      if (el.closest('#hpChoice')) { save(); K = calc(c); render(); $('#hpChoice').innerHTML = hpChoiceHtml(c, key, +d.hd); return; } break; }
    case 'hpall': c.hpRolls = {}; break;
    case 'origin': return originModal(c, d.t, d.id);
    case 'condone': { const cd = Object.values(D.conditions).find(x => x.n === d.n); if (!cd) return; return modal(`<h2>${esc(cd.n)}</h2>${cd.d}${(COND_FX[cd.n] || []).length ? `<h3 class="muted small">ON YOUR SHEET</h3><ul>${COND_FX[cd.n].map(([, t]) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`); }
    case 'addadv': { const t = $('#advText').value.trim(); if (!t) return toast('Say what it applies to'); c.advs.push({ id: uid(), kind: $('#advKind').value, text: t, src: '', keep: false }); break; }
    case 'rmadv': c.advs = c.advs.filter(a => a.id !== d.id); break;
    case 'advaccept': { const s2 = c.advSuggest.find(x => x.id === d.id); if (s2) c.advs.push({ ...s2, keep: false }); c.advSuggest = c.advSuggest.filter(x => x.id !== d.id); break; }
    case 'advdismiss': c.advSuggest = c.advSuggest.filter(x => x.id !== d.id); break;
    case 'advkeep': { const a = c.advs.find(x => x.id === d.id); if (a) a.keep = !a.keep; break; }
    case 'wanttog': { const i = c.want.findIndex(w => w.t === d.t && w.id === d.id); if (i >= 0) c.want.splice(i, 1); else c.want.push({ t: d.t, id: d.id });
      if (el.closest('#modalBody')) { save(); el.outerHTML = wantBtn(c, d.t, d.id); return; } toast(i >= 0 ? 'Removed from Want' : 'Added to Want'); break; }
    case 'wantrm': c.want = c.want.filter(w => !(w.t === d.t && w.id === d.id)); break;
    case 'wantadd': { const t = d.t, id = d.id;
      if (t === 'f') { if (!c.extra.includes(id)) c.extra.push(id); } else if (t === 'p') { if (!c.powers.includes(id)) c.powers.push(id); }
      else if (t === 'i') c.inv.push({ id, qty: 1, eq: false }); else if (t === 's') c.species = id; else if (t === 'b') c.background = id;
      else if (t === 'a') { const x = c.classes.find(x2 => x2.id === D.archetypes[id].cls); if (!x) return toast(`You need a ${D.classes[D.archetypes[id].cls]?.n} level first`); x.arch = id; x.archChoices = {}; }
      toast('Added to your character'); break; }
    case 'cfgroup': $('#cfG').value = d.g; return;
    case 'colall': { store.col ||= {}; const keys = d.p === 'feat:' ? [...new Set(k.features.map(o => 'feat:' + (o.kind === 'extra' ? plural(CAT_LABEL[o.f.c] || 'Other') : o.src))), 'feat:bg'] : [];
      keys.forEach(kk => { store.col[kk] = d.v === '1'; }); break; }
    case 'invdir': { (store.invDir ||= {})[d.s] = -((store.invDir[d.s]) || 1); break; }
    case 'fxnew': { const P = { dc: { label: 'Save DC', kind: 'value', terms: [{ k: 'num', v: 8 }, { k: 'prof', m: 1 }, { k: 'best', a: ['wis', 'cha'] }] },
        atk: { label: 'Attack', kind: 'roll', terms: [{ k: 'dice', n: 1, s: 20 }, { k: 'prof', m: 1 }, { k: 'mod', a: 'str' }] },
        dmg: { label: 'Damage', kind: 'roll', terms: [{ k: 'dice', n: 1, s: 8 }, { k: 'mod', a: 'str' }] } };
      CFW.fx.push(JSON.parse(JSON.stringify(P[d.p] || { label: '', kind: 'value', terms: [] }))); return drawFx(); }
    case 'fxrm': CFW.fx.splice(+d.i, 1); return drawFx();
    case 'fxtrm': CFW.fx[+d.i].terms.splice(+d.j, 1); return drawFx();
    case 'fxadd': { const def = { num: { v: 1 }, dice: { n: 1, s: 6 }, prof: { m: 1 }, mod: { a: 'str' }, best: { a: ['wis', 'cha'] }, level: { m: 1 }, cls: { id: c.classes[0]?.id, m: 1 }, sup: {} }[d.k];
      CFW.fx[+d.i].terms.push({ k: d.k, sign: '+', ...def }); return drawFx(); }
    case 'rollfx': { const sp = parseFormula(d.f); if (!sp) return toast('Formula can\'t be rolled'); return rollDice(d.n, sp, { adv: +d.d20 ? store.rollAdv || null : null }); }
    case 'credits_old': return modal(`<h2>Adjust credits</h2><p class="muted">Current: ${(+c.credits || 0).toLocaleString()} credits</p>
      <div class="row"><select id="creditMode"><option value="add">Add</option><option value="sub">Subtract</option><option value="set">Set to</option></select><input type="number" id="creditAmt" placeholder="0" min="0" style="width:140px"> credits</div>
      <p>Result: <b id="creditRes">${(+c.credits || 0).toLocaleString()}</b> credits</p><div class="row"><button class="primary" data-act="creditapply">Apply</button><button data-close>Close</button></div>`);
    case 'addplayer': { const p = { id: uid(), player: '', character: '', species: '', cls: '', relationship: '', impressions: '', notes: '' }; c.players.push(p); store.plOpen = p.id; store.plQ = ''; break; }
    case 'rmplayer': return modal(`<h2>Delete this player?</h2><button class="danger" data-act="rmplayer2" data-id="${d.id}">Delete</button> <button data-close>Cancel</button>`);
    case 'rmplayer2': c.players = c.players.filter(p => p.id !== d.id); closeModal(); break;
    case 'calcclear': store.calcLog = []; break;
    case 'rollatk': { if (d.e === 'action' && store.tab === 'actions') { const apa = attacksPerAction(k); c.turn.attacks = (c.turn.attacks || 0) + 1; if (c.turn.attacks >= apa) useEcon(c, 'action', k); else toast(`Attack ${c.turn.attacks} of ${apa}. Your action stays open for the rest.`); save(); render(); } return rollAttack(d.n, +d.b, d.f); }
    case 'rolldmg': return rollDamage(d.n, d.f, false);
    case 'rollcheck': return rollD20(d.l, +d.m);
    case 'rollpatk': { const p = D.powers[d.id]; const sel = document.querySelector(`[data-castlvl="${d.id}"]`); const lvl = sel ? +sel.value : p.l; const f = powerDamage(p, k, lvl);
      return rollAttack(p.n, k.atkBonus[p.sch] ?? k.atkBonus.tec, f && parseFormula(f) ? f : null); }
    case 'rollpdmg': { const p = D.powers[d.id]; const sel = document.querySelector(`[data-castlvl="${d.id}"]`); const lvl = sel ? +sel.value : p.l;
      const note = p.sv ? `Targets make a ${p.sv.toUpperCase()} save against DC ${k.dc[p.sch] ?? k.dc.tec}` : '';
      return rollDice(p.n + (p.atk === 'heal' ? ' healing' : ' damage') + (lvl > p.l ? ` (level ${lvl})` : ''), parseFormula(powerDamage(p, k, lvl)), { note }); }
    case 'pooladd': case 'poolsub': { const pool = store.pool ||= {}; pool[d.s] = Math.max(0, (pool[d.s] || 0) + (a === 'pooladd' ? 1 : -1)); break; }
    case 'modadd': store.poolMod = (+store.poolMod || 0) + 1; break;
    case 'modsub': store.poolMod = (+store.poolMod || 0) - 1; break;
    case 'poolclear': store.pool = {}; store.poolMod = 0; break;
    case 'setadv': store.rollAdv = d.v || null; break;
    case 'poolroll': { const pool = store.pool || {}; const sp = { dice: [4, 6, 8, 10, 12, 20, 100].flatMap(s2 => Array.from({ length: pool[s2] || 0 }, () => ({ s: s2, sign: 1 }))), mod: +store.poolMod || 0 }; return rollDice('Dice pool', sp, { adv: store.rollAdv || null }); }
    case 'formularoll': case 'quickroll': { const f = a === 'quickroll' ? d.f : $('#dformula').value; const sp = parseFormula(resolveFormula(f, k)); if (!sp) return toast('Try something like 2d6 + 3'); return rollDice(f, sp, { adv: store.rollAdv || null }); }
    case 'clearlog': store.rollLog = []; break;
    case 'addnpc': { const n = { id: uid(), name: 'New NPC', species: '', alignment: '', role: '', faction: '', location: '', met: '', status: 'Alive', desc: '', notes: '', disp: store.npcTab && store.npcTab !== 'all' ? store.npcTab : 'neutral', created: Date.now() };
      c.npcs.push(n); store.npcOpen = n.id; store.npcQ = ''; break; }
    case 'npcmove': { const n = c.npcs.find(x => x.id === d.id); n.disp = d.to; toast(`${n.name} moved to ${DISP[d.to][0]}`); break; }
    case 'rmnpc': return modal(`<h2>Delete this NPC?</h2><button class="danger" data-act="rmnpc2" data-id="${d.id}">Delete</button> <button data-close>Cancel</button>`);
    case 'rmnpc2': c.npcs = c.npcs.filter(n => n.id !== d.id); closeModal(); break;
    case 'doLevel': return doLevel(c);
    case 'xpadd': case 'xpsub': case 'xpset': { const n = +($('#xpAmt').value || 0); if (!n && a !== 'xpset') return; const before = canLevel(c, k);
      c.xp = Math.max(0, a === 'xpadd' ? (+c.xp || 0) + n : a === 'xpsub' ? (+c.xp || 0) - n : n); save();
      if (!before && canLevel(c, k)) toast('You can level up!'); break; }
    case 'pickarch': { const x = c.classes[+d.ci];
      return modal(`<h2>Choose your ${esc(D.classes[x.id].n)} archetype</h2>${Object.entries(D.archetypes).filter(([, ar]) => ar.cls === x.id).sort((p, q) => p[1].n.localeCompare(q[1].n)).map(([id, ar]) => `<details class="card"><summary><span class="t">${esc(ar.n)}</span><span class="tag">${esc(ar.src || '')}</span><span class="spacer"></span><button class="small primary" data-act="setarch" data-ci="${d.ci}" data-id="${id}">Choose</button></summary><div class="body">${ar.d}${Object.keys(ar.f).sort((p, q) => p - q).map(l => ar.f[l].filter(fid => D.features[fid]).map(fid => `<p><b>${ord(+l)}: ${esc(D.features[fid].n)}.</b> ${esc(stripTags(D.features[fid].d).slice(0, 220))}…</p>`).join('')).join('')}</div></details>`).join('')}`); }
    case 'setarch': c.classes[+d.ci].arch = d.id; c.classes[+d.ci].archChoices = {}; closeModal(); toast(`${D.archetypes[d.id].n} chosen`); break;
    case 'asi': return asiModal(c, d.key);
    case 'asiapply': { const x = $('#asiA').value, y = $('#asiB').value; c.bonus[x] = (+c.bonus[x] || 0) + 1; c.bonus[y] = (+c.bonus[y] || 0) + 1; c.asiDone[d.key] = { type: 'asi', a: [x, y] }; closeModal(); break; }
    case 'asifeat': { const key = d.key; const items = featList('feat').filter(f => !c.extra.includes(f.id)).sort(byName);
      return picker('Take a feat', items, id => { c.extra.push(id); c.asiDone[key] = { type: 'feat', id }; save(); closeModal(); render(); }, x => `${tags(x.a)}${x.r ? `<span class="tag">Req: ${esc(x.r)}</span>` : ''}`, { want: 'f' }); }
    case 'asiundo': { const v = c.asiDone[d.key]; if (v?.type === 'asi') v.a.forEach(x => { c.bonus[x] = (+c.bonus[x] || 0) - 1; }); if (v?.type === 'feat') c.extra = c.extra.filter(x => x !== v.id); delete c.asiDone[d.key]; break; }
    case 'featinfo': { const f = D.features[d.id]; return modal(`<h2>${esc(f.n)}</h2>${tags(f.a)}${f.d}`); }
    case 'addcustomfeat': return customFeatModal(c);
    case 'editcustomfeat': return customFeatModal(c, c.custom.find(f => f.id === d.id));
    case 'rmcustomfeat': c.custom = c.custom.filter(f => f.id !== d.id); break;
    case 'savecustomfeat': { const n = $('#cfN').value.trim(); if (!n) return toast('Give it a name');
      const f = { id: d.id, n, g: $('#cfG').value.trim(), d: $('#cfD').value.split(/\n+/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join(''), a: [...document.querySelectorAll('[data-cfa]:checked')].map(x => x.dataset.cfa), fx: CFW?.fx || [], adv: (CFW?.adv || []).filter(a => a.text.trim()), u: +$('#cfMax').value ? [String(+$('#cfMax').value), $('#cfPer').value] : null };
      const i = c.custom.findIndex(x => x.id === d.id); if (i >= 0) c.custom[i] = f; else c.custom.push(f); closeModal(); break; }
    case 'libset': c[d.f] = d.id; toast('Saved to your character'); break;
    case 'libfeat': if (!c.extra.includes(d.id)) c.extra.push(d.id); toast(`Added ${D.features[d.id].n}`); break;
    case 'liblearn': if (!c.powers.includes(d.id)) c.powers.push(d.id); toast(`Learned ${D.powers[d.id].n}`); break;
    case 'libitem': c.inv.push({ id: d.id, qty: 1, eq: false }); toast(`Added ${D.items[d.id].n}`); break;
    case 'addsession': case 'addsection': { const now = Date.now(); const sess = a === 'addsession';
      const n = { id: uid(), kind: sess ? 'session' : 'section', title: sess ? `Session ${c.notes2.filter(x => x.kind === 'session').length + 1}` : 'New section', body: '', date: sess ? today() : '', created: now, updated: now };
      c.notes2.push(n); store.noteOpen = n.id; if (store.noteFilter && store.noteFilter !== 'all' && store.noteFilter !== n.kind) store.noteFilter = 'all'; break; }
    case 'rmnote': return modal(`<h2>Delete this note?</h2><button class="danger" data-act="rmnote2" data-id="${d.id}">Delete</button> <button data-close>Cancel</button>`);
    case 'rmnote2': c.notes2 = c.notes2.filter(n => n.id !== d.id); closeModal(); break;
    case 'choose': {
      const x = c.classes[+d.ci]; const src = d.store === 'choices' ? D.classes[x.id] : D.archetypes[x.arch]; const ch = src.ch[+d.i];
      const cur = new Set(x[d.store][d.i] || []);
      const allowed = Object.entries(ch.lv).reduce((a, [l, n]) => a + (+l <= x.level ? n : 0), 0);
      modal(`<h2>${esc(ch.t)}</h2><p class="muted">Pick ${allowed}. <span id="chCount"></span></p><div class="picker-list">${ch.p.map(id => { const f = D.features[id]; return `<details class="card"><summary><label class="row"><input type="checkbox" data-chid="${id}" ${cur.has(id) ? 'checked' : ''}> <span class="t">${esc(f.n)}</span></label>${tags(f.a)}${f.r ? `<span class="tag">Req: ${esc(f.r)}</span>` : ''}</summary><div class="body">${f.d}</div></details>`; }).join('')}</div>`);
      const upd = () => { $('#chCount').textContent = `${document.querySelectorAll('[data-chid]:checked').length} selected.`; };
      upd();
      $('#modalBody').onchange = ev => { const cb = ev.target.closest('[data-chid]'); if (!cb) return; cb.checked ? cur.add(cb.dataset.chid) : cur.delete(cb.dataset.chid); x[d.store][d.i] = [...cur]; save(); upd(); render(); };
      return;
    }
    case 'addclass': { const used = new Set(c.classes.map(x => x.id)); const id = Object.keys(D.classes).find(x => !used.has(x)); if (id) c.classes.push({ id, level: 1, arch: '', choices: {}, archChoices: {} }); break; }
    case 'rmclass': c.classes.splice(+d.i, 1); break;
    default: return;
  }
  commit();
}
function creditResult(c) { const m = $('#creditMode').value, n = Math.max(0, +$('#creditAmt').value || 0), cur = +c[$('#creditMode').dataset.field || 'credits'] || 0; return m === 'add' ? cur + n : m === 'sub' ? Math.max(0, cur - n) : n; }
function updCredit() { const c = C(); const el = $('#creditRes'); if (c && el) { const r = creditResult(c); el.textContent = r.toLocaleString(); el.className = (+$('#creditAmt').value || 0) > (+c[$('#creditMode').dataset.field || 'credits'] || 0) && $('#creditMode').value === 'sub' ? 'warn' : ''; } }
function importFile(file) {
  if (!file) return;
  const r = new FileReader();
  r.onload = () => importText(r.result);
  r.readAsText(file);
}
function importText(txt) {
  {
    try {
      const j = JSON.parse(txt);
      if (Array.isArray(j.characters)) {
        let n = 0; j.characters.forEach(ch => { if (!ch || !ch.classes || !ch.base) return; const ex = store.chars.findIndex(x => x.id === ch.id);
          if (ex >= 0) store.chars[ex] = migrate(ch); else { ch.id = ch.id || uid(); store.chars.push(migrate(ch)); } n++; });
        if (!n) throw new Error('none'); store.cur = store.chars[store.chars.length - 1].id; store.tab = 'sheet'; commit(); closeModal(); return toast(`Imported ${n} character${n === 1 ? '' : 's'}`);
      }
      const ch = j.character || j;
      if (!ch.classes || !ch.base) throw new Error('not a character');
      ch.id = store.chars.some(x => x.id === ch.id) ? uid() : (ch.id || uid());
      store.chars.push(migrate(ch)); store.cur = ch.id; store.tab = 'sheet'; commit(); toast(`Imported ${ch.name}`);
      closeModal();
    } catch (e) { toast('That is not an SW5e Tracker character'); }
  }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); $('#rollpop').classList.add('hidden'); }
  if (store.tab === 'calc' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && $('#modal').classList.contains('hidden')) {
    const map = { '*': '×', '/': '÷', '-': '−', 'Escape': 'C', 'Delete': 'C' };
    if (/^[\d.+()%]$/.test(e.key) || map[e.key] || e.key === 'Enter' || e.key === 'Backspace' || e.key === '=') { e.preventDefault(); calcPress(map[e.key] || e.key); }
  }
});
if (!store.cur && store.chars[0]) store.cur = store.chars[0].id;
render();

/* ---------------- LIVE GAME (join the GM's game) ---------------- */
store.live ||= { code: '', on: false, charId: '' };
store.tableLog ||= [];
const LIVE = { status: 'off', detail: '', state: null, lastSent: '', timer: null, myTurn: false };
const liveChar = () => store.chars.find(x => x.id === store.live.charId);
const liveJoined = () => !!window.Net && Net.role === 'guest';
function liveCharMsg() {
  const c = liveChar(); if (!c) return null; const k = calc(c);
  const main = [...c.classes].sort((a, b) => b.level - a.level)[0] || {};
  return { id: c.id, name: c.name, player: c.player || '', species: c.species || '', cls: main.id || '', arch: main.arch || '', level: k.lvl, xp: +c.xp || 0,
    ac: k.ac, hpMax: k.hpMax, hp: c.hp.cur ?? k.hpMax, temp: +c.hp.temp || 0, pp: k.passive, initB: k.init, credits: +c.credits || 0 };
}
function liveSendStats(force) {
  if (!liveJoined() || Net.status !== 'on') return; const m = liveCharMsg(); if (!m) return;
  const j = JSON.stringify(m); if (!force && j === LIVE.lastSent) return; LIVE.lastSent = j; Net.send({ t: 'stat', char: m });
}
function liveAfterSave() { if (!liveJoined()) return; clearTimeout(LIVE.timer); LIVE.timer = setTimeout(() => liveSendStats(), 300); }
function liveRoll(entry) { if (!liveJoined() || Net.status !== 'on') return; Net.send({ t: 'roll', e: { label: entry.label, formula: entry.formula, total: entry.total, rolls: entry.rolls.slice(0, 40), nat: entry.nat } }); store.tableLog.unshift({ ...entry, who: liveChar()?.name || 'You', at: Date.now() }); store.tableLog = store.tableLog.slice(0, 100); drawGamebar(); }
function liveJoin(code, charId) {
  if (!window.Net || !Net.supported()) return toast('This browser can’t join a live game');
  store.live = { code: String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''), on: true, charId }; LIVE.lastSent = ''; save();
  Net.join(store.live.code, {
    onStatus: (s, d) => { LIVE.status = s; LIVE.detail = d || ''; drawGamebar(); liveRefreshModal(); },
    onOpen: () => { const m = liveCharMsg(); if (m) { LIVE.lastSent = JSON.stringify(m); Net.send({ t: 'hello', char: m }); } toast('Joined the game'); drawGamebar(); liveRefreshModal(); },
    onData: liveData,
  });
  drawGamebar();
}
function liveLeave() { store.live.on = false; save(); window.Net && Net.close(); LIVE.state = null; LIVE.status = 'off'; drawGamebar(); }
function liveData(m) {
  if (m.t === 'welcome') { store.tableLog = (m.log || []).slice(0, 100); LIVE.campaign = m.campaign; save(); drawGamebar(); }
  else if (m.t === 'state') {
    const prev = LIVE.state; LIVE.state = m; const me = m.list.find(x => x.src === store.live.charId);
    const mine = !!(m.active && me && m.cur === me.id);
    if (mine && !(LIVE.myTurn && prev?.cur === m.cur && prev?.round === m.round)) { toast('It’s your turn!'); try { navigator.vibrate?.(200); } catch (e) { } }
    LIVE.myTurn = mine; drawGamebar(); liveRefreshModal();
  }
  else if (m.t === 'sethp') { const c = liveChar(); if (!c) return; const k = calc(c); const before = c.hp.cur ?? k.hpMax; c.hp.cur = Math.max(0, Math.min(k.hpMax, +m.hp)); c.hp.temp = +m.temp || 0; LIVE.lastSent = JSON.stringify(liveCharMsg()); if (c.hp.cur !== before) toast(`GM: HP ${before} → ${c.hp.cur}`); commit(); }
  else if (m.t === 'roll' && m.e) { store.tableLog.unshift(m.e); store.tableLog = store.tableLog.slice(0, 100); save(); toast(`${m.e.who}: ${m.e.label} = ${m.e.total}`); drawGamebar(); liveRefreshModal(); }
  else if (m.t === 'askinit') liveInitPrompt();
  else if (m.t === 'give') liveReceiveGive(m);
  else if (m.t === 'share' && m.s) { const isNew = !store.share || store.share.at !== m.s.at; store.share = { ...m.s, html: cleanHtml(m.s.html), seen: isNew ? store.tab === 'share' : store.share.seen }; save(); if (isNew) toast(`GM shared: ${m.s.title}`); drawGamebar(); if (store.tab === 'share') render(); }
}
function liveReceiveGive(m) {
  const c = liveChar(); if (!c) return; const parts = [];
  if (m.xp) { c.xp = Math.max(0, (+c.xp || 0) + m.xp); parts.push(`${m.xp > 0 ? '+' : ''}${m.xp.toLocaleString()} XP`); }
  if (m.credits) { c.credits = Math.max(0, (+c.credits || 0) + m.credits); parts.push(`+${m.credits.toLocaleString()} credits`); }
  (m.items || []).forEach(it => { if (it.id && D.items[it.id]) c.inv.push({ id: it.id, qty: +it.qty || 1, eq: false }); else c.inv.push({ id: '', name: it.name || 'Loot', wt: 0, note: 'From the GM', qty: +it.qty || 1, eq: false }); parts.push(it.name || D.items[it.id]?.n || 'an item'); });
  if (!parts.length) return;
  LIVE.lastSent = JSON.stringify(liveCharMsg()); commit();
  const open = $('#giftList'); if (open && !$('#modal').classList.contains('hidden')) { open.insertAdjacentHTML('beforeend', '<br>' + parts.map(esc).join('<br>')); return; }
  modal(`<h2>From the GM${m.from ? ': ' + esc(m.from) : ''}</h2><p id="giftList" style="font-size:18px">${parts.map(esc).join('<br>')}</p><p class="small muted">Added to ${esc(c.name)}.${m.xp > 0 && canLevel(c, calc(c)) ? ' You can level up! Open the Level Up tab.' : ''}</p><button class="primary" data-close>Nice</button>`);
}
function cleanHtml(h) {
  const d = new DOMParser().parseFromString(String(h || ''), 'text/html');
  d.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,select,textarea,base,svg,math').forEach(e => e.remove());
  d.body.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => { const n = a.name.toLowerCase(); if (n.startsWith('on') || n.startsWith('data-') || (['href', 'src', 'xlink:href', 'action', 'formaction', 'srcset'].includes(n)) || (n === 'style' && /url\(|expression/i.test(a.value))) e.removeAttribute(a.name); }));
  return d.body.innerHTML;
}
function renderShare() {
  const s = store.share; if (s && !s.seen) { s.seen = true; save(); setTimeout(drawGamebar); }
  if (!s) return `<h2>GM Share</h2><div class="empty">When your GM shares a shop, an NPC or anything from their library, it shows up here.</div>`;
  const when = new Date(s.at); return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">${esc(s.title)}</h2><span class="tag">${esc(s.kind)}</span><span class="spacer"></span><span class="muted small">Shared by the GM ${when.toLocaleDateString()} ${when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div>
    <div class="panel shared">${s.html}</div><p class="small muted">This shows whatever the GM shared last.</p>`;
}
function liveInitPrompt() {
  const c = liveChar(); if (!c) return; const k = calc(c);
  modal(`<div id="initAsk"><h2>Roll initiative</h2><p>The GM is asking <b>${esc(c.name)}</b> for initiative. Your bonus is <b>${sgn(k.init)}</b>.</p>
    <div class="row"><button class="primary big roll" data-act="liveinitroll">🎲 Roll d20 ${sgn(k.init)}</button></div>
    <p class="small muted" style="margin-top:14px">Rolled real dice? Type your total (with your bonus added):</p>
    <div class="row"><input type="number" id="initTotal" style="width:100px;font-size:20px"><button data-act="liveinitsend">Send total</button></div></div>`);
}
function liveTurnList(st, compact) {
  if (!st || !st.list.length) return compact ? '' : '<p class="muted small">The GM has no battle running.</p>';
  return st.list.map(x => { const now = st.active && x.id === st.cur; const me = x.src && x.src === store.live.charId;
    const hp = x.max ? (compact ? '' : `<span class="small">${x.hp}/${x.max}${x.temp ? ' +' + x.temp : ''}</span>`) : x.st ? `<span class="small muted">${esc(x.st)}</span>` : '';
    return compact ? `<span class="gchip side-${x.side} ${now ? 'now' : ''} ${me ? 'me' : ''} ${x.down ? 'down' : ''}" title="${esc(x.name)}"><i>${x.init ?? '–'}</i>${esc(x.name)}</span>`
      : `<div class="li gturn side-${x.side} ${now ? 'now' : ''} ${me ? 'me' : ''} ${x.down ? 'down' : ''}"><b class="gi">${x.init ?? '–'}</b><span style="flex:1"><b>${esc(x.name)}</b>${me ? ' <span class="tag">You</span>' : ''}${now ? ' <span class="tag action">Now</span>' : ''}${x.conds?.length ? `<br><span class="small muted">${esc(x.conds.join(', '))}</span>` : ''}</span>${hp}</div>`; }).join('');
}
function liveLogHtml(list) {
  return list.length ? `<div class="tlog">${list.slice(0, 60).map(e => `<div class="tl"><span class="who ${e.who === 'GM' ? 'gm' : ''}">${esc(e.who)}</span><span class="lab">${esc(e.label)}<small>${esc(e.formula || '')} · [${(e.rolls || []).join(', ')}]</small></span><b class="${e.nat === 20 ? 'crit' : e.nat === 1 ? 'fumble' : ''}">${e.total}</b></div>`).join('')}</div>` : '<p class="muted small">No rolls yet.</p>';
}
function drawGamebar() {
  let g = $('#gamebar'); if (!g) { g = document.createElement('div'); g.id = 'gamebar'; $('#tabs').after(g); }
  const b = $('#btnLive'); const on = store.live.on && LIVE.status !== 'off';
  if (b) { b.className = 'live-btn ' + (LIVE.status === 'on' ? 'on' : on ? 'wait' : ''); b.innerHTML = !on ? 'Join game' : `<span class="dot"></span>${LIVE.status === 'on' ? 'Live ' + esc(store.live.code) : 'Reconnecting…'}`; }
  const tsb = $('#tabs [data-tab=share]'); if (tsb) { tsb.classList.toggle('hidden', !on && !store.share); tsb.innerHTML = 'GM Share' + (store.share && !store.share.seen ? ' <span class="badge">!</span>' : ''); }
  if (!on) { g.className = 'hidden'; g.innerHTML = ''; return; }
  const st = LIVE.state; const last = store.tableLog[0];
  g.className = 'gamebar' + (LIVE.myTurn ? ' myturn' : '');
  g.innerHTML = `<button class="small" data-act="liveopen">${LIVE.status === 'on' ? '● Live' : '○ Reconnecting'} ${st?.active ? `· Round ${st.round}` : ''}</button>
    ${LIVE.myTurn ? '<b class="yt">Your turn!</b>' : ''}<div class="gchips">${liveTurnList(st, true)}</div>
    ${last ? `<span class="glast small" data-act="liveopen"><b>${esc(last.who)}</b> ${esc(last.label)} <b>${last.total}</b></span>` : ''}`;
}
function liveModal() {
  const on = store.live.on && LIVE.status !== 'off'; const c = C();
  modal(`<div id="liveModal"><h2>${on ? 'Live game' : 'Join a game'}</h2>
    ${!on ? `<p>Ask your GM for the room code from their GM Tracker (Host game). Your HP goes to the GM live, and you’ll see the turn order and everyone’s rolls.</p>
      <div class="formrow"><span>Room code</span><input id="joinCode" value="${esc(store.live.code || '')}" placeholder="e.g. KX7QP" style="text-transform:uppercase;font-size:20px;letter-spacing:.15em"></div>
      <div class="formrow"><span>Play as</span><select id="joinChar">${store.chars.map(x => `<option value="${x.id}" ${x.id === (c?.id) ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="row"><span class="spacer"></span><button class="primary" data-act="livejoin" ${store.chars.length ? '' : 'disabled'}>Join</button></div>`
    : `<div class="row"><span class="tag ${LIVE.status === 'on' ? 'action' : ''}">${LIVE.status === 'on' ? 'Connected' : esc(LIVE.detail || 'Reconnecting…')}</span><span>Room <b>${esc(store.live.code)}</b> as <b>${esc(liveChar()?.name || '?')}</b></span><span class="spacer"></span><button class="danger small" data-act="liveleave">Leave game</button></div>
      <h3 style="margin-top:14px">Turn order${LIVE.state?.active ? ` · Round ${LIVE.state.round}` : ''}</h3><div class="list">${liveTurnList(LIVE.state, false)}</div>
      <h3 style="margin-top:14px">Table rolls</h3>${liveLogHtml(store.tableLog)}`}</div>`);
}
function liveRefreshModal() { if ($('#liveModal') && !$('#modal').classList.contains('hidden')) liveModal(); }
document.addEventListener('click', e => {
  if (e.target.closest('#btnLive')) return liveModal();
  const a = e.target.closest('[data-act]'); if (!a) return; const k = a.dataset.act;
  if (k === 'liveopen') liveModal();
  else if (k === 'livejoin') { const code = $('#joinCode').value.trim(); if (!code) return toast('Type the room code'); liveJoin(code, $('#joinChar').value); liveModal(); }
  else if (k === 'liveleave') { liveLeave(); closeModal(); }
  else if (k === 'liveinitroll') { const c = liveChar(); const kk = calc(c); const v = rollDice(`${c.name} initiative`, { dice: [{ s: 20, sign: 1 }], mod: kk.init }, { adv: store.rollAdv || null }); const tot = v ?? store.rollLog[0]?.total; Net.send({ t: 'init', total: tot }); closeModal(); toast(`Sent initiative ${tot}`); }
  else if (k === 'liveinitsend') { const v = $('#initTotal').value; if (v === '') return toast('Type your total'); Net.send({ t: 'init', total: +v }); closeModal(); toast(`Sent initiative ${v}`); }
});
(function liveBoot() {
  const tb = $('#topbar .topbtns'); if (tb && !$('#btnLive')) { const b = document.createElement('button'); b.id = 'btnLive'; b.title = 'Join your GM’s live game'; tb.insertBefore(b, tb.firstChild); }
  drawGamebar();
  if (store.live.on && store.live.code && liveChar()) liveJoin(store.live.code, store.live.charId);
})();

})();
