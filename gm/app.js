/* SW5e GM Tracker — vanilla JS, data from the SW5e Foundry VTT packs (window.GMDATA). */
'use strict';
const D = window.GMDATA;
const KEY = 'sw5e-gm-tracker-v1';
const ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABN = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
const XP_TABLE = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];
// Encounter XP thresholds per character level (easy, medium, hard, deadly), 5e rules that SW5e uses.
const THRESH = [null, [25, 50, 75, 100], [50, 100, 150, 200], [75, 150, 225, 400], [125, 250, 375, 500], [250, 500, 750, 1100], [300, 600, 900, 1400], [350, 750, 1100, 1700], [450, 900, 1400, 2100], [550, 1100, 1600, 2400], [600, 1200, 1900, 2800],
  [800, 1600, 2400, 3600], [1000, 2000, 3000, 4500], [1100, 2200, 3400, 5100], [1250, 2500, 3800, 5700], [1400, 2800, 4300, 6400], [1600, 3200, 4800, 7200], [2000, 3900, 5900, 8800], [2100, 4200, 6300, 9500], [2400, 4900, 7300, 10900], [2800, 5700, 8500, 12700]];
const CR_XP = { 0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000, 21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000 };
const RARITY = ['standard', 'premium', 'prototype', 'advanced', 'legendary', 'artifact'];
const RAR_COLOR = { standard: '#9aa5b5', premium: '#43d17a', prototype: '#4fb3ff', advanced: '#b48cff', legendary: '#ff9f43', artifact: '#ff5d5d' };
const DEF_RAR_PRICE = { standard: [50, 500], premium: [500, 2000], prototype: [2000, 10000], advanced: [10000, 50000], legendary: [50000, 150000], artifact: [150000, 500000] };
const DEF_CREDIT_DROP = [[4, '3d6*20'], [10, '4d6*100'], [16, '4d6*500'], [99, '6d6*1000']];
const ITEM_CAT = { blaster: 'Blaster', lightweapon: 'Lightweapon', vibroweapon: 'Vibroweapon', armor: 'Armor', gear: 'Adventuring gear', consumable: 'Consumable', explosive: 'Explosive', ammo: 'Ammunition', kit: 'Kit', implement: 'Implement', enhanced: 'Enhanced item', gamingset: 'Gaming set', instrument: 'Instrument', modification: 'Modification' };
const SIDE = { pc: ['Player', '--blue'], ally: ['Ally', '--green'], enemy: ['Enemy', '--red'], neutral: ['Neutral', '--muted'] };
const ECON = { action: ['Action', '--green'], bonus: ['Bonus Action', '--orange'], reaction: ['Reaction', '--purple'] };
const SECTION = [['action', 'Actions'], ['bonus', 'Bonus Actions'], ['reaction', 'Reactions'], ['legendary', 'Legendary Actions'], ['special', 'Other (longer than an action)'], ['power', 'Powers'], ['trait', 'Traits'], ['gear', 'Gear']];
const COND_NAMES = Object.values(D.conditions).map(c => c.n).sort();

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sgn = n => (n >= 0 ? '+' : '') + n;
const modOf = s => Math.floor((s - 10) / 2);
const uid = () => Math.random().toString(36).slice(2, 10);
const stripTags = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const fmtCR = cr => cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr);
const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const num = (v, d = 0) => { const n = +v; return Number.isFinite(n) ? n : d; };
const fmtN = n => Number(n || 0).toLocaleString();
function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const xpLevel = xp => { let l = 1; XP_TABLE.forEach((t, i) => { if (xp >= t) l = i + 1; }); return l; };
const initials = n => String(n || '?').replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

/* ---------------- store ---------------- */
let store;
try { store = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { store = null; }
function fresh() {
  return { v: 1, campaign: 'My Campaign', tab: 'players', players: [], npcs: [], shops: [], notes: [], encounters: [], history: [], lootTables: {},
    battle: newBattle(), reward: null, settings: { rollHp: false, skipDead: true, groupInit: false, hideEnemyHp: true, autoRecharge: true },
    rarPrice: JSON.parse(JSON.stringify(DEF_RAR_PRICE)), creditDrop: DEF_CREDIT_DROP.map(x => [...x]), rollLog: [], col: {}, live: { code: '', on: false, secret: false, showHp: false }, tableLog: [] };
}
function newBattle() { return { name: 'Battle', list: [], active: false, round: 1, cur: null, log: [] }; }
if (!store || !Array.isArray(store.players)) store = fresh();
(function migrate() { const f = fresh(); for (const k in f) if (store[k] === undefined) store[k] = f[k]; for (const k in f.settings) if (store.settings[k] === undefined) store.settings[k] = f.settings[k]; })();
const IS_VIEW = /[?&]view=players/.test(location.search);
let storageOk = true;
const save = () => { if (IS_VIEW) return; if (typeof liveAfterSave === 'function') liveAfterSave(); try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { if (storageOk) { storageOk = false; toast('This browser is not saving. Use Export to keep your campaign.'); } } };
const B = () => store.battle;
const P = id => store.players.find(p => p.id === id);
const M = id => D.monsters[id];
const cmb = id => B().list.find(x => x.id === id);

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add('hidden'), 2200); }
function modal(html, wide) { $('#modalBody').innerHTML = html; $('#modal').classList.remove('hidden'); $('.modal-box').classList.toggle('wide', !!wide); const i = $('#modalBody input:not([type=checkbox])'); if (i) i.focus(); }
function closeModal() { $('#modal').classList.add('hidden'); }
const isCol = key => !!(store.col || {})[key];
const colH = (key, title, tag = 'div', cls = 'section-h', extra = '') => `<${tag} class="${cls} colh ${isCol(key) ? 'closed' : ''}" data-collapse="${esc(key)}"><span class="car">▾</span>${title}${extra}</${tag}>`;
function opts(list, cur, blank = '—') { return (blank !== null ? `<option value="">${blank}</option>` : '') + list.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join(''); }
const sortedObj = obj => Object.entries(obj).map(([id, x]) => [id, x.n]).sort((a, b) => a[1].localeCompare(b[1]));

/* ---------------- dice ---------------- */
const rnd = s => 1 + Math.floor(Math.random() * s);
function parseFormula(str) {
  const s = String(str).replace(/\s+/g, '').toLowerCase().replace(/×/g, '*'); if (!s) return null;
  // support "NdX*M" (multiplier applied to dice total) by returning mult
  let mult = 1; let body = s; const mm = /^(.*?)\*(\d+)$/.exec(s); if (mm && /d/.test(mm[1])) { mult = +mm[2]; body = mm[1]; }
  const terms = []; let cur = '', sign = 1;
  for (const ch of body) {
    if ((ch === '+' || ch === '-') && cur) { terms.push([sign, cur]); cur = ''; sign = ch === '-' ? -1 : 1; }
    else if ((ch === '+' || ch === '-') && !cur) sign = ch === '-' ? -sign : sign;
    else cur += ch;
  }
  if (cur) terms.push([sign, cur]);
  const out = { dice: [], mod: 0, mult };
  for (const [sg, t] of terms) {
    const m = /^(\d*)d(\d+)$/.exec(t);
    if (m) { const n = +(m[1] || 1); if (n > 100) return null; for (let i = 0; i < n; i++) out.dice.push({ s: +m[2], sign: sg }); continue; }
    if (!/^[\d*/().]+$/.test(t)) return null;
    try { out.mod += sg * Math.floor(Function('"use strict";return (' + t + ')')()); } catch (e) { return null; }
  }
  return out;
}
const fmtSpec = sp => { const g = {}; sp.dice.forEach(d => { const key = (d.sign < 0 ? '-' : '+') + 'd' + d.s; g[key] = (g[key] || 0) + 1; });
  let t = Object.entries(g).map(([key, n]) => `${key[0] === '-' ? '- ' : '+ '}${n}${key.slice(1)}`).join(' ').replace(/^\+ /, '');
  if (sp.mod) t += (t ? (sp.mod > 0 ? ' + ' : ' - ') : (sp.mod < 0 ? '-' : '')) + Math.abs(sp.mod); if (sp.mult > 1) t = `(${t}) × ${sp.mult}`; return t || '0'; };
function quietRoll(formula) { const sp = typeof formula === 'string' ? parseFormula(formula) : formula; if (!sp) return null; return (sp.dice.reduce((a, d) => a + d.sign * rnd(d.s), 0) + sp.mod) * (sp.mult || 1); }
let rollTimer = null;
function rollDice(label, spec, o = {}) {
  if (!spec) { toast('Nothing to roll'); return null; }
  const res = spec.dice.map(d => ({ ...d, v: rnd(d.s) }));
  let advPair = null;
  const d20i = res.findIndex(r => r.s === 20);
  if (o.adv && d20i >= 0) { const x = rnd(20); const keepNew = o.adv === 'adv' ? x > res[d20i].v : x < res[d20i].v; advPair = { other: x, keptOther: keepNew, orig: res[d20i].v }; if (keepNew) res[d20i].v = x; }
  const total = (res.reduce((a, r) => a + r.sign * r.v, 0) + (spec.mod || 0)) * (spec.mult || 1);
  const nat = d20i >= 0 && spec.dice.filter(d => d.s === 20).length === 1 ? res[d20i].v : null;
  const entry = { label, formula: fmtSpec(spec) + (o.adv ? (o.adv === 'adv' ? ' (adv)' : ' (dis)') : ''), total, rolls: res.map(r => r.v), nat, at: Date.now() };
  store.rollLog.unshift(entry); store.rollLog = store.rollLog.slice(0, 50); if (typeof liveRoll === 'function') liveRoll(entry); save();
  if (IS_VIEW) return total;
  const pop = $('#rollpop');
  const dieHtml = (r, i, dim) => `<div class="die d${r.s} ${dim ? 'dim' : ''}" data-ri="${dim ? 'x' : i}"><span class="dv">${r.v}</span><span class="ds">d${r.s}</span></div>`;
  const dice = res.slice(0, 40).map((r, i) => dieHtml(r, i)).join('') + (advPair ? dieHtml({ s: 20, v: 0 }, 0, true) : '');
  pop.innerHTML = `<button class="modal-x" data-act="closeroll">✕</button><div class="rl">${esc(label)}</div><div class="rf muted small">${esc(entry.formula)}</div>
    <div class="rrow"><div class="dice">${dice || '<span class="muted">no dice</span>'}</div><div class="rtot">?</div></div><div class="rnote"></div><div class="rfollow row"></div>`;
  pop.classList.remove('hidden');
  const els = $$('.die', pop);
  els.forEach(el => { el.dataset.final = el.dataset.ri === 'x' ? (advPair.keptOther ? advPair.orig : advPair.other) : res[+el.dataset.ri].v; });
  clearInterval(rollTimer);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = Date.now(), dur = reduce ? 150 : 900;
  rollTimer = setInterval(() => {
    const done = Date.now() - start >= dur;
    els.forEach(el => { const s = +el.className.match(/d(\d+)/)[1]; el.querySelector('.dv').textContent = done ? el.dataset.final : rnd(s); el.classList.toggle('spin', !done); });
    if (done) {
      clearInterval(rollTimer);
      const tot = pop.querySelector('.rtot'); tot.textContent = total; tot.classList.toggle('crit', nat === 20);
      const note = nat === 20 ? '<b class="crit">Natural 20!</b>' : nat === 1 ? '<b class="fumble">Natural 1</b>' : '';
      pop.querySelector('.rnote').innerHTML = note + (o.note ? ' ' + (typeof o.note === 'function' ? o.note(total) : esc(o.note)) : '');
      pop.querySelector('.rfollow').innerHTML = (o.follow || []).map((fw, i) => `<button class="primary small" data-act="follow" data-i="${i}">${esc(typeof fw.label === 'function' ? fw.label(nat) : fw.label)}</button>`).join('');
      pop._follow = (o.follow || []).map(fw => () => fw.go(nat === 20));
      if (store.tab === 'dice') render();
    }
  }, 60);
  return total;
}
function critSpec(sp) { return { dice: [...sp.dice, ...sp.dice.filter(d => d.sign > 0)], mod: sp.mod, mult: sp.mult }; }
function rollDamage(label, formula, crit) { const sp = parseFormula(formula); if (!sp) return toast('Can\'t roll ' + formula); rollDice(label + (crit ? ' (critical)' : ''), crit ? critSpec(sp) : sp); }
function rollAttack(label, bonus, dmg) {
  rollDice(label + ' attack', { dice: [{ s: 20, sign: 1 }], mod: bonus }, { adv: store.rollAdv || null, follow: dmg ? [{ label: nat => nat === 20 ? 'Roll critical damage' : 'Roll damage', go: crit => rollDamage(label + ' damage', dmg, crit) }] : [] });
}
const rollD20 = (label, mod) => rollDice(label, { dice: [{ s: 20, sign: 1 }], mod }, { adv: store.rollAdv || null });
const rbtn = (act, attrs, txt, cls = '') => `<button class="small roll ${cls}" data-act="${act}" ${Object.entries(attrs).map(([a, v]) => `data-${a}="${esc(v)}"`).join(' ')}>🎲 ${esc(txt)}</button>`;

/* ---------------- PLAYERS ---------------- */
function newPlayer() { return { id: uid(), name: 'New character', player: '', species: '', cls: '', arch: '', level: 1, xp: 0, ac: 10, hpMax: 10, hp: 10, temp: 0, pp: 10, initB: 0, speed: 30, conds: [], notes: '', loot: [], credits: 0, inParty: true }; }
const party = () => store.players.filter(p => p.inParty !== false);
function partyThresholds(list = party()) { const t = [0, 0, 0, 0]; list.forEach(p => { const th = THRESH[Math.min(20, Math.max(1, +p.level || 1))]; th.forEach((v, i) => t[i] += v); }); return t; }
const speciesName = id => D.species[id]?.n || id || '';
const classLine = p => [D.classes[p.cls]?.n || '', D.archetypes[p.arch]?.n ? `(${D.archetypes[p.arch].n})` : '', p.level ? 'level ' + p.level : ''].filter(Boolean).join(' ');
function hpBar(cur, max, temp = 0) {
  const pct = max ? Math.max(0, Math.min(100, cur / max * 100)) : 0;
  const col = pct > 50 ? 'var(--green)' : pct > 25 ? 'var(--orange)' : 'var(--red)';
  return `<div class="hpbar"><div style="width:${pct}%;background:${col}"></div>${temp ? `<i style="width:${Math.min(100, temp / (max || 1) * 100)}%"></i>` : ''}</div>`;
}
function renderPlayers() {
  const ps = store.players; const pt = party(); const th = partyThresholds();
  const avg = pt.length ? (pt.reduce((a, p) => a + (+p.level || 1), 0) / pt.length) : 0;
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Players</h2><span class="spacer"></span>
    <button data-act="importpc">Import from player tracker</button><button class="primary" data-act="addplayer">+ Add player</button></div>
  <div class="pills" style="margin-bottom:12px">
    <div class="pill"><div class="v">${pt.length}</div><div class="l">In party</div></div>
    <div class="pill"><div class="v">${avg ? avg.toFixed(1) : '—'}</div><div class="l">Average level</div></div>
    <div class="pill"><div class="v diff-easy">${fmtN(th[0])}</div><div class="l">Easy XP</div></div>
    <div class="pill"><div class="v diff-med">${fmtN(th[1])}</div><div class="l">Medium XP</div></div>
    <div class="pill"><div class="v diff-hard">${fmtN(th[2])}</div><div class="l">Hard XP</div></div>
    <div class="pill"><div class="v diff-deadly">${fmtN(th[3])}</div><div class="l">Deadly XP</div></div>
  </div>
  ${ps.length ? '' : '<div class="empty">No players yet. Add each character at your table, or import a character file exported from the SW5e Character Tracker.</div>'}
  <div class="grid g2">${ps.map(playerCard).join('')}</div>`;
}
function playerCard(p) {
  const nextXp = XP_TABLE[Math.min(19, +p.level || 1)]; const canLv = (+p.level || 1) < 20 && (+p.xp || 0) >= nextXp;
  const archs = Object.entries(D.archetypes).filter(([, a]) => !p.cls || a.cls === p.cls).map(([id, a]) => [id, a.n]).sort((a, b) => a[1].localeCompare(b[1]));
  const f = (field, label, type = 'text', extra = '') => `<label class="fld"><span>${label}</span><input ${type === 'number' ? 'type="number"' : ''} data-bind="players|${p.id}|${field}" value="${esc(p[field] ?? '')}" ${extra}></label>`;
  return `<div class="panel pcard ${p.inParty === false ? 'benched' : ''}">
    <div class="row"><div class="avatar pc">${esc(initials(p.name))}</div><div style="flex:1;min-width:0"><div class="pname">${esc(p.name || 'Unnamed')}</div><div class="muted small">${esc([speciesName(p.species), classLine(p)].filter(Boolean).join(' · '))}${p.player ? ' — played by ' + esc(p.player) : ''}</div></div>
      ${canLv ? `<span class="tag lvlup" title="Has enough XP for level ${(+p.level || 1) + 1}">Level up!</span>` : ''}</div>
    <div class="fgrid">
      ${f('name', 'Character name')}${f('player', 'Player')}
      <label class="fld"><span>Species</span><select data-bind="players|${p.id}|species">${opts(sortedObj(D.species), p.species)}</select></label>
      <label class="fld"><span>Class</span><select data-bind="players|${p.id}|cls">${opts(sortedObj(D.classes), p.cls)}</select></label>
      <label class="fld"><span>Archetype</span><select data-bind="players|${p.id}|arch">${opts(archs, p.arch)}</select></label>
      ${f('level', 'Level', 'number', 'min="1" max="20"')}
    </div>
    ${colH('pcstats:' + p.id, 'Combat stats & XP', 'h3')}
    <div class="${isCol('pcstats:' + p.id) ? 'hidden' : ''}">
    <div class="fgrid six">${f('ac', 'AC', 'number')}${f('hpMax', 'Max HP', 'number')}${f('hp', 'Current HP', 'number')}${f('pp', 'Passive Perception', 'number')}${f('initB', 'Initiative bonus', 'number')}${f('speed', 'Speed', 'number')}</div>
    <div class="row"><label class="fld" style="flex:1"><span>XP (${fmtN(nextXp)} for level ${Math.min(20, (+p.level || 1) + 1)})</span><input type="number" style="width:100%" data-bind="players|${p.id}|xp" value="${esc(p.xp || 0)}"></label>
      <label class="fld" style="flex:1"><span>Credits held</span><input type="number" style="width:100%" data-bind="players|${p.id}|credits" value="${esc(p.credits || 0)}"></label></div>
    <div class="xptrack"><div style="width:${Math.min(100, ((+p.xp || 0) - XP_TABLE[(+p.level || 1) - 1]) / Math.max(1, nextXp - XP_TABLE[(+p.level || 1) - 1]) * 100)}%"></div><span>${fmtN(p.xp || 0)} XP</span></div>
    ${(p.loot || []).length ? `<div class="small" style="margin-top:8px"><b>Loot received:</b> ${p.loot.map((l, i) => `<span class="chip">${esc(l)} <a href="#" data-act="rmpcloot" data-id="${p.id}" data-i="${i}" title="Remove">✕</a></span>`).join(' ')}</div>` : ''}
    <label class="fld" style="margin-top:8px"><span>GM notes</span><textarea style="min-height:60px" data-bind="players|${p.id}|notes">${esc(p.notes || '')}</textarea></label>
    </div>
    <div class="row"><label class="small"><input type="checkbox" data-bind="players|${p.id}|inParty" ${p.inParty !== false ? 'checked' : ''}> In the active party</label><span class="spacer"></span>
      <button class="small" data-act="pcview" data-id="${p.id}">View</button><button class="small" data-act="addpcbattle" data-id="${p.id}">+ Battle</button><button class="small danger" data-act="rmplayer" data-id="${p.id}">Remove</button></div>
  </div>`;
}
function playerStatsHtml(p) {
  return `<div class="row"><div class="avatar pc big">${esc(initials(p.name))}</div><div><h2 style="margin:0">${esc(p.name)}</h2><div class="muted">${esc([speciesName(p.species), classLine(p)].filter(Boolean).join(' · '))}${p.player ? ' — played by ' + esc(p.player) : ''}</div></div></div>
  <div class="pills" style="margin:12px 0">
    <div class="pill"><div class="v">${esc(p.ac)}</div><div class="l">AC</div></div>
    <div class="pill"><div class="v">${esc(p.hp)}${p.temp ? `<span class="small" style="color:var(--blue)"> +${p.temp}</span>` : ''} / ${esc(p.hpMax)}</div><div class="l">HP</div></div>
    <div class="pill"><div class="v">${esc(p.pp)}</div><div class="l">Passive Perception</div></div>
    <div class="pill"><div class="v">${sgn(+p.initB || 0)}</div><div class="l">Initiative</div></div>
    <div class="pill"><div class="v">${esc(p.speed)} ft</div><div class="l">Speed</div></div>
    <div class="pill"><div class="v">${fmtN(p.xp)}</div><div class="l">XP</div></div>
  </div>
  ${hpBar(+p.hp, +p.hpMax, +p.temp)}
  <div class="row" style="margin-top:10px"><input type="number" id="pcHpAmt" placeholder="Amount" style="width:90px"><button class="danger" data-act="pchp" data-id="${p.id}" data-m="dmg">Damage</button><button data-act="pchp" data-id="${p.id}" data-m="heal">Heal</button><button data-act="pchp" data-id="${p.id}" data-m="temp">Temp HP</button></div>
  ${(p.conds || []).length ? `<p>${p.conds.map(c => `<span class="cond">${esc(c.n || c)}</span>`).join('')}</p>` : ''}
  ${p.notes ? `<div class="panel" style="margin-top:10px"><h3>GM notes</h3><div style="white-space:pre-wrap">${esc(p.notes)}</div></div>` : ''}
  ${D.species[p.species] ? `<details class="card" style="margin-top:10px"><summary><span class="t">${esc(D.species[p.species].n)} species traits</span></summary><div class="body">${D.species[p.species].d}</div></details>` : ''}`;
}
function importPlayerText(txt) {
  try {
    const j = JSON.parse(txt);
    if (Array.isArray(j.characters)) { const n = j.characters.length; j.characters.forEach(ch => importPlayerText(JSON.stringify(ch))); return toast(`Imported ${n} characters. Check AC and HP, they are estimates.`); }
    const ch = j.character || j;
    if (!ch.classes || !ch.base) throw new Error('x');
    const lvl = ch.classes.reduce((a, x) => a + (+x.level || 0), 0) || 1;
    const main = [...ch.classes].sort((a, b) => b.level - a.level)[0] || {};
    const con = modOf((+ch.base.con || 10) + (+ch.bonus?.con || 0)), dex = modOf((+ch.base.dex || 10) + (+ch.bonus?.dex || 0)), wis = modOf((+ch.base.wis || 10) + (+ch.bonus?.wis || 0));
    const prof = 2 + Math.floor((lvl - 1) / 4);
    const hd = +(D.classes[main.id]?.hd || 'd8').slice(1);
    const hpEst = ch.hp?.override || (hd + con + (lvl - 1) * (Math.floor(hd / 2) + 1 + con) + (+ch.hp?.maxBonus || 0));
    const ex = store.players.find(p => p.srcId && p.srcId === ch.id);
    const p = ex || newPlayer();
    Object.assign(p, { srcId: ch.id, name: ch.name || 'Imported', player: ch.player || p.player, species: ch.species || '', cls: main.id || '', arch: main.arch || '', level: lvl, xp: +ch.xp || XP_TABLE[lvl - 1],
      hpMax: hpEst, hp: ch.hp?.cur ?? hpEst, initB: dex + (+ch.initBonus || 0), pp: 10 + wis + ((ch.skills || {}).prc ? prof * (+ch.skills.prc || 1) : 0), credits: +ch.credits || 0 });
    if (!ex) store.players.push(p);
    closeModal(); commit(); toast(`${ex ? 'Updated' : 'Imported'} ${p.name}. Check AC and HP, they are estimates.`);
  } catch (e) { toast('That is not an SW5e Character Tracker export'); }
}

/* ---------------- BATTLE ---------------- */
function addMonster(mid, qty = 1, o = {}) {
  const m = M(mid); if (!m) return;
  const base = o.name || m.n;
  for (let i = 0; i < qty; i++) {
    const hp = store.settings.rollHp && m.hpf ? Math.max(1, quietRoll(m.hpf) || m.hp) : m.hp;
    B().list.push({ id: uid(), kind: 'mon', ref: mid, npc: o.npc || '', name: base, side: o.side || 'enemy', init: null, hp, max: hp, temp: 0, ac: m.ac, conds: [], econ: {}, laUsed: 0, lrUsed: 0, rc: {}, uses: {}, fpUsed: 0, tpUsed: 0, conc: '', dead: false });
  }
  renumber(); addLairIfNeeded(m);
  if (B().active) sortKeepCur();
}
function addLairIfNeeded(m) { if (m.lair && !B().list.some(c => c.kind === 'lair')) B().list.push({ id: uid(), kind: 'lair', name: 'Lair actions', side: 'neutral', init: m.lair, conds: [], econ: {} }); }
function addPc(pid) { const p = P(pid); if (!p || B().list.some(c => c.kind === 'pc' && c.ref === pid)) return false; B().list.push({ id: uid(), kind: 'pc', ref: pid, name: p.name, side: 'pc', init: null, conds: [], econ: {} }); if (B().active) sortKeepCur(); return true; }
function addCustom(name, ac, hp, initB, side) { B().list.push({ id: uid(), kind: 'custom', name: name || 'Creature', side: side || 'enemy', init: null, initB: +initB || 0, hp: +hp || 1, max: +hp || 1, temp: 0, ac: +ac || 10, conds: [], econ: {}, dead: false }); }
function renumber() {
  const groups = {};
  B().list.filter(c => c.kind === 'mon').forEach(c => { const k = c.baseName || c.name.replace(/ \d+$/, ''); c.baseName = k; (groups[k] ||= []).push(c); });
  Object.values(groups).forEach(g => g.forEach((c, i) => { c.name = g.length > 1 ? `${c.baseName} ${i + 1}` : c.baseName; }));
}
function sortList() { const L = B().list; const idx = new Map(L.map((c, i) => [c.id, i])); L.sort((a, b) => ((b.init ?? -99) - (a.init ?? -99)) || (initBonus(b) - initBonus(a)) || (idx.get(a.id) - idx.get(b.id))); }
function sortKeepCur() { sortList(); }
function initBonus(c) { return c.kind === 'pc' ? (+P(c.ref)?.initB || 0) : c.kind === 'mon' ? (M(c.ref)?.init || 0) : c.kind === 'lair' ? -50 : (+c.initB || 0); }
function cHp(c) { if (c.kind === 'pc') { const p = P(c.ref) || {}; return { hp: +p.hp || 0, max: +p.hpMax || 0, temp: +p.temp || 0, ac: p.ac }; } return { hp: +c.hp || 0, max: +c.max || 0, temp: +c.temp || 0, ac: c.ac }; }
function cName(c) { return c.kind === 'pc' ? (P(c.ref)?.name || c.name) : c.name; }
function isDown(c) { if (c.kind === 'lair') return false; if (c.dead) return true; return c.kind !== 'pc' && cHp(c).hp <= 0; }
function rollInitFor(c, quiet = true) { const v = quietRoll('1d20') + initBonus(c); c.init = v; return v; }
function rollEnemyInit() {
  const shared = {};
  B().list.filter(c => c.kind !== 'pc' && c.kind !== 'lair').forEach(c => {
    if (store.settings.groupInit && c.kind === 'mon') { const k = c.baseName || c.name; if (shared[k] === undefined) shared[k] = quietRoll('1d20') + initBonus(c); c.init = shared[k]; }
    else rollInitFor(c);
  });
  sortList(); blog('Rolled initiative for all enemies.');
}
function blog(t) { const b = B(); b.log.unshift({ t, r: b.round, at: Date.now() }); b.log = b.log.slice(0, 200); }
function eligible(c) { return !(store.settings.skipDead && isDown(c) && c.kind !== 'pc'); }
function startCombat() {
  const b = B(); if (!b.list.length) return toast('Add creatures first');
  const missing = b.list.filter(c => c.init == null);
  missing.filter(c => c.kind !== 'pc').forEach(c => rollInitFor(c));
  sortList(); b.active = true; b.round = 1; b.started = Date.now();
  b.cur = (b.list.find(eligible) || b.list[0]).id; blog('Combat started.');
  onTurnStart(cmb(b.cur));
  if (missing.some(c => c.kind === 'pc')) toast('Some players have no initiative yet. Type it in, the order updates.');
}
function onTurnStart(c) {
  if (!c) return;
  c.econ = {}; c.laUsed = 0; c.reactionUsed = false;
  const m = c.kind === 'mon' ? M(c.ref) : null; const notes = [];
  if (m && store.settings.autoRecharge) m.it.forEach((it, i) => { if (it.rc && c.rc[i]) { const r = rnd(6); if (r >= it.rc) { c.rc[i] = false; notes.push(`${it.n} recharged (rolled ${r})`); } else notes.push(`${it.n} still spent (rolled ${r}, needs ${it.rc}+)`); } });
  blog(`Round ${B().round}: ${cName(c)}${/s$/.test(cName(c)) ? '’' : '’s'} turn.` + (notes.length ? ' ' + notes.join('; ') + '.' : ''));
  if (notes.length) toast(notes.join(' · '));
}
function onTurnEnd(c) {
  if (!c) return;
  const ended = [];
  c.conds = (c.conds || []).filter(x => { if (x.r == null || x.r === '') return true; x.r = +x.r - 1; if (x.r <= 0) { ended.push(x.n); return false; } return true; });
  if (c.kind === 'pc') { const p = P(c.ref); if (p) p.conds = c.conds; }
  if (ended.length) { blog(`${cName(c)} is no longer ${ended.join(', ')}.`); toast(`${cName(c)}: ${ended.join(', ')} ended`); }
}
function nextTurn() {
  const b = B(); if (!b.active) return startCombat();
  const L = b.list; let i = L.findIndex(c => c.id === b.cur); onTurnEnd(L[i]);
  for (let n = 0; n < L.length; n++) { i++; if (i >= L.length) { i = 0; b.round++; blog(`Round ${b.round} begins.`); } if (eligible(L[i])) break; }
  b.cur = L[i].id; store.peek = null; onTurnStart(L[i]);
}
function prevTurn() {
  const b = B(); if (!b.active) return; const L = b.list; let i = L.findIndex(c => c.id === b.cur);
  for (let n = 0; n < L.length; n++) { i--; if (i < 0) { if (b.round <= 1) { i = 0; break; } i = L.length - 1; b.round--; } if (eligible(L[i])) break; }
  b.cur = L[i].id; store.peek = null;
}
function applyHp(c, mode, amt) {
  amt = Math.max(0, Math.floor(+amt || 0)); if (!amt) return toast('Type an amount first');
  const tgt = c.kind === 'pc' ? P(c.ref) : c; if (!tgt) return;
  const maxK = c.kind === 'pc' ? 'hpMax' : 'max';
  if (mode === 'dmg') {
    let a = amt; const t = +tgt.temp || 0; if (t) { const u = Math.min(t, a); tgt.temp = t - u; a -= u; }
    tgt.hp = Math.max(0, (+tgt.hp || 0) - a);
    blog(`${cName(c)} takes ${amt} damage (${tgt.hp}/${tgt[maxK]}).`);
    const conc = c.conc || (c.kind === 'pc' && tgt.conc);
    if (conc) toast(`${cName(c)} is concentrating on ${conc}: Constitution save DC ${Math.max(10, Math.floor(amt / 2))}`);
    if (c.kind !== 'pc' && tgt.hp <= 0) { c.dead = true; blog(`${cName(c)} is defeated.`); toast(`${cName(c)} is defeated`); }
    if (c.kind === 'pc' && tgt.hp <= 0) toast(`${cName(c)} drops to 0 HP: death saving throws`);
  } else if (mode === 'heal') { tgt.hp = Math.min(+tgt[maxK] || 0, (+tgt.hp || 0) + amt); if (c.kind !== 'pc' && tgt.hp > 0) c.dead = false; blog(`${cName(c)} heals ${amt}.`); }
  else if (mode === 'temp') { tgt.temp = Math.max(+tgt.temp || 0, amt); blog(`${cName(c)} gains ${amt} temporary HP.`); }
  if (c.kind === 'pc' && typeof livePushHp === 'function') livePushHp(tgt);
}
function encounterXp(list) {
  const mons = list.filter(c => c.kind === 'mon' && c.side === 'enemy');
  const xp = mons.reduce((a, c) => a + (M(c.ref)?.xp || CR_XP[M(c.ref)?.cr] || 0), 0);
  const n = mons.length; const steps = [1, 1.5, 2, 2.5, 3, 4]; let si = n <= 1 ? 0 : n === 2 ? 1 : n <= 6 ? 2 : n <= 10 ? 3 : n <= 14 ? 4 : 5;
  const ps = party().length; if (ps && ps < 3) si = Math.min(5, si + 1); if (ps >= 6) si = Math.max(0, si - 1);
  const adj = Math.round(xp * (n ? (ps < 3 && n <= 1 ? 1.5 : steps[si]) : 0));
  const th = partyThresholds(); const lab = !n ? '' : adj >= th[3] ? 'Deadly' : adj >= th[2] ? 'Hard' : adj >= th[1] ? 'Medium' : adj >= th[0] ? 'Easy' : 'Trivial';
  return { xp, adj, n, lab, th };
}
function difficultyMeter(list) {
  const e = encounterXp(list); if (!e.n) return '<p class="muted small">Add enemies to see how hard the fight is for your party.</p>';
  const max = (e.th[3] * 1.4) || Math.max(1, e.adj); const pos = v => Math.min(100, v / max * 100);
  return `<div class="row"><b class="diff-${e.lab.toLowerCase()}" style="font-size:20px">${e.lab}</b><span class="muted small">${fmtN(e.xp)} XP from ${e.n} ${e.n === 1 ? 'enemy' : 'enemies'} · adjusted ${fmtN(e.adj)} for a party of ${party().length}</span></div>
    <div class="diffbar"><div class="fill" style="width:${pos(e.adj)}%"></div>${['Easy', 'Medium', 'Hard', 'Deadly'].map((l, i) => `<span class="mark" style="left:${pos(e.th[i])}%" title="${l}: ${fmtN(e.th[i])}"><i>${l}</i></span>`).join('')}</div>`;
}

function ribbon(forView) {
  const b = B(); if (!b.list.length) return '';
  const L = b.list; const ci = L.findIndex(c => c.id === b.cur);
  let next = null; if (b.active && ci >= 0) { for (let n = 1; n <= L.length; n++) { const c = L[(ci + n) % L.length]; if (eligible(c)) { next = c; break; } } }
  return `<div class="ribbon ${forView ? 'view' : ''}">${L.map(c => {
    const h = cHp(c); const now = b.active && c.id === b.cur; const deck = next && c.id === next.id && !now; const down = isDown(c);
    const hideHp = forView && store.settings.hideEnemyHp && c.side !== 'pc';
    const st = h.max ? (h.hp <= 0 ? 'Down' : h.hp <= h.max / 2 ? 'Bloodied' : 'Healthy') : '';
    return `<div class="rcard side-${c.side} ${now ? 'now' : ''} ${deck ? 'deck' : ''} ${down ? 'down' : ''}" ${forView ? '' : `data-act="focus" data-id="${c.id}"`} title="${esc(cName(c))}">
      ${now ? '<span class="flag">NOW</span>' : deck ? '<span class="flag deck">ON DECK</span>' : ''}
      <div class="rinit">${c.init ?? '–'}</div>
      <div class="avatar ${c.side}">${c.kind === 'lair' ? '⟁' : esc(initials(cName(c)))}</div>
      <div class="rname">${esc(cName(c))}</div>
      ${c.kind === 'lair' ? '<div class="rsub">Lair</div>' : hideHp ? `<div class="rsub">${st}</div>` : h.max ? `${hpBar(h.hp, h.max, h.temp)}<div class="rsub">${h.hp}/${h.max}${h.temp ? ' +' + h.temp : ''} · AC ${h.ac ?? '?'}</div>` : ''}
      ${(c.conds || []).length ? `<div class="rconds">${c.conds.map(x => `<span title="${esc(x.n)}${x.r ? ' (' + x.r + ' rounds)' : ''}">${esc(x.n.slice(0, 3))}${x.r ? '<sup>' + x.r + '</sup>' : ''}</span>`).join('')}</div>` : ''}
      ${c.conc ? '<div class="rconc" title="Concentrating">◎</div>' : ''}
    </div>`;
  }).join('')}</div>`;
}
function turnHeader() {
  const b = B(); const c = cmb(b.cur);
  return `<div class="turnhead">
    <div class="round"><span>Round</span><b>${b.active ? b.round : '–'}</b></div>
    <div class="who">${b.active && c ? `<span class="muted small">Current turn</span><div class="cur side-t-${c.side}">${esc(cName(c))}</div>` : `<span class="muted">${b.list.length ? 'Set initiative, then start the combat.' : 'Add players and enemies to start a battle.'}</span>`}</div>
    <div class="row">${b.active ? `<button data-act="prevturn" title="Go back one turn">◀ Previous</button><button class="primary big" data-act="nextturn">End turn ▶</button><button class="danger" data-act="endcombat">End combat</button>` : `<button class="primary big" data-act="startcombat" ${b.list.length ? '' : 'disabled'}>Start combat</button>`}</div>
  </div>`;
}
function renderBattle() {
  const b = B(); const notIn = store.players.filter(p => !b.list.some(c => c.kind === 'pc' && c.ref === p.id));
  return `<div class="row" style="margin-bottom:8px"><input class="bname" data-bind="battle||name" value="${esc(b.name)}" aria-label="Battle name"><span class="spacer"></span>
    <button data-act="savebattle">Save as encounter</button><button class="danger" data-act="clearbattle" ${b.list.length ? '' : 'disabled'}>Clear battle</button></div>
  ${turnHeader()}
  ${ribbon()}
  <div class="battlegrid">
    <div>
      <div class="panel"><div class="row"><h3 style="margin:0">Turn order</h3><span class="spacer"></span>
        <button class="small roll" data-act="rollenemyinit" ${b.list.some(c => c.kind !== 'pc') ? '' : 'disabled'}>🎲 Roll initiative for all enemies</button><button class="small primary" data-act="pcinit" ${b.list.some(c => c.kind === 'pc') ? '' : 'disabled'}>✎ Write initiative for players</button>${typeof liveOn === 'function' && liveOn() ? '<button class="small" data-act="liveaskinit">📡 Ask players for initiative</button>' : ''}<button class="small" data-act="sortinit">Sort</button><button class="small" data-act="clearinit">Clear initiative</button></div>
        <div class="olist">${b.list.map((c, i) => orderRow(c, i)).join('') || '<div class="empty">Nobody here yet. Use the panel on the right to add players and enemies.</div>'}</div>
      </div>
      ${b.log.length ? `<div class="panel" style="margin-top:12px">${colH('battlelog', 'Combat log', 'h3', 'section-h', `<span class="colcount">${b.log.length}</span>`)}<div class="log ${isCol('battlelog') ? 'hidden' : ''}">${b.log.slice(0, 60).map(l => `<div><span class="muted small">R${l.r}</span> ${esc(l.t)}</div>`).join('')}</div></div>` : ''}
    </div>
    <div>
      <div class="panel"><h3>Add to battle</h3>
        <div class="row"><button class="primary" data-act="addallpcs" ${notIn.length ? '' : 'disabled'}>+ All players</button><button data-act="addmon">+ Enemy from library</button><button data-act="addnpcb" ${store.npcs.length ? '' : 'disabled'}>+ NPC</button><button data-act="addcustom">+ Custom</button></div>
        ${notIn.length ? `<div class="chips" style="margin-top:8px">${notIn.map(p => `<span class="chip" data-act="addpcbattle" data-id="${p.id}">+ ${esc(p.name)}</span>`).join('')}</div>` : ''}
      </div>
      ${typeof liveOn === 'function' && liveOn() ? `<div class="panel" style="margin-top:12px">${colH('tablelog', 'Table rolls (live)', 'h3', 'section-h', `<span class="colcount">${store.tableLog.length}</span>`)}<div class="${isCol('tablelog') ? 'hidden' : ''}">${liveLogHtml(store.tableLog.slice(0, 15))}</div></div>` : ''}
      <div class="panel" style="margin-top:12px"><h3>Difficulty</h3>${difficultyMeter(b.list)}</div>
      <div class="panel" style="margin-top:12px">${colH('savedenc', 'Saved encounters', 'h3', 'section-h', `<span class="colcount">${store.encounters.length}</span>`)}
        <div class="${isCol('savedenc') ? 'hidden' : ''}">${store.encounters.map(e => `<div class="li"><div style="flex:1"><b>${esc(e.name)}</b><div class="small muted">${esc(e.mons.map(x => `${x.qty}× ${M(x.mid)?.n || '?'}`).join(', '))}</div></div><button class="small" data-act="loadenc" data-id="${e.id}">Load</button><button class="small danger" data-act="rmenc" data-id="${e.id}">✕</button></div>`).join('') || '<p class="muted small">Plan fights ahead of time: build the enemies here, then press Save as encounter.</p>'}</div></div>
      <div class="panel" style="margin-top:12px"><h3>Settings</h3>
        ${[['rollHp', 'Roll enemy HP (instead of average)'], ['groupInit', 'Same initiative for enemies of the same kind'], ['skipDead', 'Skip defeated enemies in the turn order'], ['autoRecharge', 'Roll recharge abilities at the start of each turn'], ['hideEnemyHp', 'Hide enemy HP in the player view']].map(([k, l]) => `<label class="li small"><input type="checkbox" data-setting="${k}" ${store.settings[k] ? 'checked' : ''}> ${l}</label>`).join('')}
      </div>
    </div>
  </div>`;
}
function orderRow(c, i) {
  const b = B(); const h = cHp(c); const now = b.active && c.id === b.cur; const m = c.kind === 'mon' ? M(c.ref) : null;
  const typ = c.kind === 'pc' ? (P(c.ref)?.player ? 'Player: ' + P(c.ref).player : 'Player') : m ? `CR ${fmtCR(m.cr)} ${cap(m.ty)}` : c.kind === 'lair' ? 'Acts on initiative ' + (c.init ?? 20) + ', loses ties' : 'Custom';
  return `<div class="orow side-${c.side} ${now ? 'now' : ''} ${isDown(c) ? 'down' : ''}">
    <div class="mv"><button class="small ghost" data-act="mvup" data-id="${c.id}" ${i ? '' : 'disabled'} title="Move up">▲</button><button class="small ghost" data-act="mvdn" data-id="${c.id}" ${i < b.list.length - 1 ? '' : 'disabled'} title="Move down">▼</button></div>
    <div class="initbox"><input type="number" data-cinit="${c.id}" value="${c.init ?? ''}" placeholder="—" aria-label="Initiative">${c.kind !== 'pc' ? `<button class="small ghost" data-act="rollinit1" data-id="${c.id}" title="Roll initiative (${sgn(initBonus(c))})">🎲</button>` : `<span class="small muted">${sgn(initBonus(c))}</span>`}</div>
    <div class="avatar ${c.side}">${c.kind === 'lair' ? '⟁' : esc(initials(cName(c)))}</div>
    <div class="oname"><div><a href="#" data-act="focus" data-id="${c.id}"><b>${esc(cName(c))}</b></a> ${c.kind !== 'pc' && c.kind !== 'lair' ? `<select class="sidesel" data-cside="${c.id}">${opts([['enemy', 'Enemy'], ['ally', 'Ally'], ['neutral', 'Neutral']], c.side, null)}</select>` : ''}</div>
      <div class="small muted">${esc(typ)}</div>
      ${(c.conds || []).length || c.conc ? `<div>${(c.conds || []).map((x, j) => `<span class="cond">${esc(x.n)}${x.r ? ` <small>${x.r}r</small>` : ''} <a href="#" data-act="rmcond" data-id="${c.id}" data-i="${j}">✕</a></span>`).join('')}${c.conc ? `<span class="cond conc">◎ ${esc(c.conc)} <a href="#" data-act="rmconc" data-id="${c.id}">✕</a></span>` : ''}</div>` : ''}
    </div>
    ${c.kind === 'lair' ? '<div></div>' : `<div class="ohp">${h.max ? hpBar(h.hp, h.max, h.temp) : ''}<div class="small"><b>${h.hp}</b>/${h.max}${h.temp ? ` <span style="color:var(--blue)">+${h.temp}</span>` : ''} HP · AC ${h.ac ?? '?'}</div>
      <div class="row hpq"><input type="number" data-hpamt="${c.id}" placeholder="±" aria-label="HP amount"><button class="small danger" data-act="hp" data-m="dmg" data-id="${c.id}" title="Damage">−</button><button class="small" data-act="hp" data-m="heal" data-id="${c.id}" title="Heal">+</button></div></div>`}
    <div class="oact"><button class="small" data-act="addcond" data-id="${c.id}" title="Add a condition">+ Cond</button>
      ${c.kind !== 'pc' && c.kind !== 'lair' ? `<button class="small" data-act="toggledead" data-id="${c.id}">${c.dead ? 'Revive' : 'Defeat'}</button>` : ''}
      <button class="small danger" data-act="rmcmb" data-id="${c.id}" title="Remove from battle">✕</button></div>
  </div>`;
}

function pcInitModal() {
  const pcs = B().list.filter(c => c.kind === 'pc');
  modal(`<h2>Player initiative</h2><p class="muted small">Type what each player tells you. Pick <b>Total</b> if they already added their bonus, or <b>Die roll</b> if they only read the d20 and the app should add their bonus.</p>
    <div class="list">${pcs.map(c => { const p = P(c.ref) || {}; const mode = p.initMode || 'total';
      return `<div class="li pcinit" data-pc="${c.id}"><div class="avatar pc">${esc(initials(cName(c)))}</div><div style="flex:1;min-width:120px"><b>${esc(cName(c))}</b><div class="small muted">${p.player ? esc(p.player) + ' · ' : ''}bonus ${sgn(+p.initB || 0)}</div></div>
        <select data-pimode="${c.id}" aria-label="What they told you">${opts([['total', 'Total'], ['roll', 'Die roll']], mode, null)}</select>
        <input type="number" class="pin" data-pin="${c.id}" value="${mode === 'total' && c.init != null ? c.init : ''}" placeholder="—" aria-label="Initiative for ${esc(cName(c))}">
        <span class="pinres" data-pres="${c.id}"></span></div>`; }).join('')}</div>
    <div class="row" style="margin-top:12px"><span class="muted small">Leave a box blank to keep what's there. Enter jumps to the next player.</span><span class="spacer"></span><button class="primary" data-act="savepcinit">Save initiative</button></div>`);
  const upd = () => pcs.forEach(c => { const v = $(`[data-pin="${c.id}"]`).value; const m = $(`[data-pimode="${c.id}"]`).value; const bo = +P(c.ref)?.initB || 0;
    $(`[data-pres="${c.id}"]`).textContent = v === '' ? (c.init != null ? `now ${c.init}` : '') : m === 'roll' ? `= ${+v + bo}` : ''; });
  $$('[data-pin],[data-pimode]').forEach(el => { el.oninput = upd; el.onchange = upd; });
  $$('[data-pin]').forEach((el, i, all) => { el.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (all[i + 1]) all[i + 1].focus(); else act('savepcinit', el); } }; });
  upd(); const first = $('[data-pin]'); if (first) first.focus();
}
function savePcInit() {
  let n = 0;
  B().list.filter(c => c.kind === 'pc').forEach(c => { const v = $(`[data-pin="${c.id}"]`)?.value; const m = $(`[data-pimode="${c.id}"]`)?.value; const p = P(c.ref);
    if (p) p.initMode = m; if (v === '' || v == null) return; c.init = m === 'roll' ? +v + (+p?.initB || 0) : +v; n++; });
  sortList(); if (n) blog(`Initiative set for ${n} player${n === 1 ? '' : 's'}.`); closeModal(); commit(); toast(n ? 'Initiative saved, order updated' : 'Nothing changed');
}

/* ---------------- STAT BLOCKS & ACTIVE ---------------- */
const castCache = {};
function castInfo(m) {
  if (castCache[m.n]) return castCache[m.n];
  const out = {};
  m.it.filter(i => i.t !== 'power').forEach(i => { const t = stripTags(i.d); if (!/cast/i.test(t)) return;
    const f = /force/i.test(t) ? 'force' : /tech/i.test(t) ? 'tech' : null; if (!f) return;
    const dc = /DC\s*(\d+)/i.exec(t), hit = /([+-]\d+) to hit/i.exec(t);
    if (!dc && !hit) return; const o = out[f] ||= { dc: null, hit: null }; if (dc && o.dc == null) o.dc = +dc[1]; if (hit && o.hit == null) o.hit = +hit[1];
  });
  return (castCache[m.n] = out);
}
function abilBlock(m, roll) {
  return `<div class="stats">${ABIL.map(a => { const md = modOf(m.ab[a]); const sv = m.sv?.[a] ?? md;
    return `<div class="stat ${roll ? 'roll' : ''}" ${roll ? `data-act="rollabil" data-n="${esc(m.n)}" data-a="${a}" data-mod="${md}" data-sv="${sv}"` : ''}><div class="lbl">${a}</div><div class="mod">${sgn(md)}</div><div class="score">${m.ab[a]} · save ${sgn(sv)}</div></div>`; }).join('')}</div>`;
}
function statLines(m) {
  const L = [['Armor Class', m.ac + (m.acn ? ` (${m.acn})` : '')], ['Hit Points', m.hp + (m.hpf ? ` (${m.hpf})` : '')], ['Speed', m.sp],
    ['Saving Throws', m.sv ? Object.entries(m.sv).map(([a, v]) => `${cap(a)} ${sgn(v)}`).join(', ') : ''], ['Skills', m.sk ? Object.entries(m.sk).map(([a, v]) => `${a} ${sgn(v)}`).join(', ') : ''],
    ['Damage Vulnerabilities', m.dv], ['Damage Resistances', m.dr], ['Damage Immunities', m.di], ['Condition Immunities', m.ci],
    ['Senses', [m.se, 'passive Perception ' + m.pp].filter(Boolean).join(', ')], ['Languages', m.lg], ['Challenge', `${fmtCR(m.cr)} (${fmtN(m.xp)} XP) · Proficiency ${sgn(m.pb)}`]];
  return `<div class="slines">${L.filter(x => x[1]).map(([k, v]) => `<div><b>${k}</b> ${esc(v)}</div>`).join('')}</div>`;
}
const monSub = m => `${m.sz} ${m.ty}${m.st ? ` (${m.st})` : ''}${m.sw ? ' swarm' : ''}, ${m.al || 'unaligned'}`;
function itemSecs(m) { const g = {}; m.it.forEach((it, i) => (g[it.t] ||= []).push([it, i])); return g; }
function hitStr(it) { return it.hit != null ? sgn(it.hit) : ''; }
function dmgStr(it) { return (it.dm || []).map(d => d[0] + (d[1] ? ' ' + d[1] : '')).join(' + '); }
function plainItemCard(m, it) {
  const pw = it.t === 'power' && it.id ? D.powers[it.id] : null;
  return `<details class="card"><summary><span class="t">${esc(it.n)}</span>${it.t === 'power' ? `<span class="tag">${it.l ? 'Level ' + it.l : 'At-will'}</span>` : ''}${it.hit != null ? `<span class="tag atkt">${hitStr(it)} to hit</span>` : ''}${it.dm ? `<span class="tag">${esc(dmgStr(it))}</span>` : ''}${it.sv ? `<span class="tag">DC ${it.sv[1] ?? '?'} ${cap(it.sv[0])}</span>` : ''}${it.u ? `<span class="tag">${it.u[0]}/${esc(it.u[1])}</span>` : ''}</summary><div class="body">${pw ? pw.d : it.d || ''}</div></details>`;
}
function statBlock(m, o = {}) {
  const g = itemSecs(m);
  return `<div class="statblock"><div class="sbhead"><div><div class="sbname">${esc(m.n)}</div><div class="muted"><i>${esc(monSub(m))}</i></div></div>${o.actions || ''}</div>
    ${statLines(m)}${abilBlock(m, o.roll)}
    ${SECTION.filter(([k]) => g[k]).map(([k, l]) => `<div class="sbsec">${l}${k === 'legendary' && m.la ? ` <span class="muted small">(${m.la} per round)</span>` : ''}</div>${g[k].map(([it]) => plainItemCard(m, it)).join('')}`).join('')}
    ${m.lair ? `<p class="small muted">Has lair actions on initiative ${m.lair}.</p>` : ''}
    ${m.bio ? `<details class="card"><summary><span class="t">Lore</span><span class="muted small">${esc(m.src)}</span></summary><div class="body">${m.bio}</div></details>` : ''}</div>`;
}

function econChips(c) {
  return `<div class="econrow">${Object.entries(ECON).map(([k, [l]]) => `<button class="econ ${k} ${c.econ?.[k] ? 'used' : ''}" data-act="econ" data-id="${c.id}" data-k="${k}">${l}</button>`).join('')}</div>`;
}
function boxes(n, used, act, attrs) { let h = ''; for (let i = 0; i < n; i++) h += `<span class="box ${i < used ? 'used' : ''}" data-act="${act}" ${Object.entries(attrs).map(([a, v]) => `data-${a}="${esc(v)}"`).join(' ')} data-n="${i < used ? i : i + 1}"></span>`; return `<span class="uses">${h}</span>`; }
function activeItemCard(c, m, it, i) {
  const spent = it.rc && c.rc[i]; const umax = it.u ? (+it.u[0] || 0) : 0; const uu = (c.uses || {})[i] || 0;
  const econ = ECON[it.t] ? it.t : null; const ecUsed = econ && c.econ?.[econ];
  const laLeft = (m.la || 0) - (c.laUsed || 0);
  const pw = it.t === 'power' && it.id ? D.powers[it.id] : null;
  const ci = castInfo(m)[it.k || 'force'] || {};
  let btns = '';
  if (it.hit != null) btns += rbtn('atk', { n: `${cName(c)}: ${it.n}`, b: it.hit, d: (it.dm || []).map(d => d[0]).join('+') }, `Attack ${sgn(it.hit)}`);
  if (it.dm && it.hit == null) btns += rbtn('dmg', { n: `${cName(c)}: ${it.n}`, d: it.dm.map(d => d[0]).join('+') }, `Damage ${it.dm.map(d => d[0]).join('+')}`);
  if (pw) {
    if (/^r|^m/.test(pw.atk || '') && pw.atk !== 'save' && ci.hit != null && /pak|sak/.test(pw.atk)) btns += rbtn('atk', { n: `${cName(c)}: ${it.n}`, b: ci.hit, d: (pw.dm || []).map(d => d[0]).join('+') }, `Attack ${sgn(ci.hit)}`);
    else if (pw.dm?.length && !/@/.test(pw.dm[0][0])) btns += rbtn('dmg', { n: `${cName(c)}: ${it.n}`, d: pw.dm.map(d => d[0]).join('+') }, pw.dm.map(d => d[0]).join('+'));
  }
  const svTag = it.sv ? `<span class="tag svt">DC ${it.sv[1] ?? '?'} ${cap(it.sv[0])} save</span>` : pw?.sv && ci.dc ? `<span class="tag svt">DC ${ci.dc} ${cap(pw.sv)} save</span>` : '';
  const useLbl = it.t === 'legendary' ? `Use (${it.lc || 1})` : it.t === 'power' ? (it.l ? `Cast (${it.l + 1} pts)` : 'Cast') : 'Use';
  const useDis = (it.t === 'legendary' && laLeft < (it.lc || 1)) || spent || (umax && uu >= umax) || ecUsed;
  return `<details class="card acard ${spent || (umax && uu >= umax) ? 'spent' : ''}" ${store.openCards?.[c.id + ':' + i] ? 'open' : ''} data-cardkey="${c.id}:${i}"><summary>
    <span class="t">${esc(it.n)}</span>${econ ? `<span class="tag ${econ}">${ECON[econ][0]}</span>` : ''}
    ${pw ? `<span class="tag">${pw.l ? 'Level ' + pw.l : 'At-will'}</span>${pw.conc ? '<span class="tag conc">Concentration</span>' : ''}${pw.at && pw.at !== 'action' ? (ECON[pw.at] ? `<span class="tag ${pw.at}">${ECON[pw.at][0]}</span>` : `<span class="tag">${esc((pw.ac ? pw.ac + ' ' : '') + pw.at)}</span>`) : ''}` : ''}
    ${it.rc ? `<span class="tag ${spent ? 'dist' : 'advt'}">Recharge ${it.rc}${it.rc < 6 ? '–6' : ''}: ${spent ? 'spent' : 'ready'}</span>${spent ? rbtn('recharge', { id: c.id, i }, 'Recharge') : ''}` : ''}
    ${umax ? `${boxes(umax, uu, 'useitem', { id: c.id, i })}<span class="small muted">${esc(it.u[1])}</span>` : ''}
    ${svTag}<span class="spacer"></span>${btns}
    ${it.t !== 'trait' && it.t !== 'gear' ? `<button class="small primary" data-act="useact" data-id="${c.id}" data-i="${i}" ${useDis ? 'disabled' : ''}>${useLbl}</button>` : ''}
    </summary><div class="body">${pw ? `<p class="small muted">${esc([pw.rg && 'Range ' + pw.rg, pw.du && 'Duration ' + pw.du].filter(Boolean).join(' · '))}</p>` + pw.d : it.d || ''}</div></details>`;
}
function renderActive() {
  const b = B();
  if (!b.list.length) return `<div class="empty"><h2>No battle yet</h2><p>Add players and enemies on the Battle tab, set initiative and press Start combat. This tab then shows whoever's turn it is.</p><button class="primary" data-tab-go="battle">Go to Battle</button></div>`;
  const peek = store.peek && cmb(store.peek); const c = peek || cmb(b.cur) || b.list[0];
  const isTurn = b.active && c.id === b.cur;
  const head = `${turnHeader()}${ribbon()}
    ${peek && !isTurn ? `<div class="peekbar">Viewing <b>${esc(cName(c))}</b> (not their turn, for reactions or a quick look). <button class="small" data-act="unpeek">Back to the current turn</button></div>` : ''}`;
  if (c.kind === 'pc') {
    const p = P(c.ref) || {};
    return head + `<div class="pcturn side-pc"><div class="avatar pc huge">${esc(initials(p.name))}</div>
      <div class="pcturn-t"><div class="muted">${isTurn ? 'It is' : 'Player'}</div><div class="big">${esc(p.name || c.name)}${isTurn ? '’s turn' : ''}</div>${p.player ? `<div class="muted">Played by ${esc(p.player)}</div>` : ''}
      <div class="row" style="margin-top:10px"><span class="tag">AC ${esc(p.ac)}</span><span class="tag">HP ${esc(p.hp)}/${esc(p.hpMax)}</span><span class="tag">Passive Perception ${esc(p.pp)}</span></div></div>
      <div class="row"><button data-act="pcview" data-id="${p.id}">Check stats</button>${isTurn ? '<button class="primary big" data-act="nextturn">End turn ▶</button>' : ''}</div></div>
      ${condPanel(c)}`;
  }
  if (c.kind === 'lair') return head + `<div class="pcturn side-neutral"><div class="avatar neutral huge">⟁</div><div class="pcturn-t"><div class="muted">Initiative ${c.init}</div><div class="big">Lair actions</div><div class="muted">Pick one of the lair actions from the creature's description, then end the turn.</div></div>${isTurn ? '<button class="primary big" data-act="nextturn">End turn ▶</button>' : ''}</div>
    ${b.list.filter(x => x.kind === 'mon' && M(x.ref)?.lair).map(x => statBlock(M(x.ref))).slice(0, 1).join('')}`;
  const m = c.kind === 'mon' ? M(c.ref) : null; const h = cHp(c);
  const top = `<div class="acthead side-${c.side}"><div class="avatar ${c.side} huge">${esc(initials(c.name))}</div>
    <div style="flex:1;min-width:200px"><div class="big">${esc(c.name)}</div><div class="muted">${m ? esc(monSub(m)) + ` · CR ${fmtCR(m.cr)}` : 'Custom creature'}${c.npc ? ' · NPC' : ''}</div>
      <div class="row" style="margin-top:8px"><span class="tag big">AC ${h.ac}</span>${m ? `<span class="tag big">Speed ${esc(m.sp)}</span>` : ''}${m?.sv ? `<span class="tag">Saves ${Object.entries(m.sv).map(([a, v]) => cap(a) + ' ' + sgn(v)).join(', ')}</span>` : ''}</div></div>
    <div class="hpbox">${hpBar(h.hp, h.max, h.temp)}<div class="hpn"><b>${h.hp}</b> / ${h.max}${h.temp ? ` <span style="color:var(--blue)">+${h.temp}</span>` : ''} HP</div>
      <div class="row"><input type="number" data-hpamt="${c.id}" placeholder="Amount" style="width:96px"><button class="small danger" data-act="hp" data-m="dmg" data-id="${c.id}">Damage</button><button class="small" data-act="hp" data-m="heal" data-id="${c.id}">Heal</button><button class="small" data-act="hp" data-m="temp" data-id="${c.id}">Temp</button></div></div></div>`;
  if (!m) return head + top + econChips(c) + condPanel(c) + (isTurn ? '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="primary big" data-act="nextturn">End turn ▶</button></div>' : '');
  const g = itemSecs(m);
  const fpMax = m.fp || 0, tpMax = m.tp || 0;
  const res = [m.la ? `<div class="resrow"><b>Legendary actions</b> ${boxes(m.la, c.laUsed || 0, 'la', { id: c.id })}<span class="small muted">reset at the start of its turn</span></div>` : '',
    m.lr ? `<div class="resrow"><b>Legendary resistance</b> ${boxes(m.lr, c.lrUsed || 0, 'lr', { id: c.id })}<span class="small muted">per day</span></div>` : '',
    fpMax ? `<div class="resrow"><b>Force points</b> <span class="num">${fpMax - (c.fpUsed || 0)}</span>/${fpMax} <button class="small" data-act="pts" data-k="fpUsed" data-v="1" data-id="${c.id}">−1</button><button class="small" data-act="pts" data-k="fpUsed" data-v="-1" data-id="${c.id}">+1</button></div>` : '',
    tpMax ? `<div class="resrow"><b>Tech points</b> <span class="num">${tpMax - (c.tpUsed || 0)}</span>/${tpMax} <button class="small" data-act="pts" data-k="tpUsed" data-v="1" data-id="${c.id}">−1</button><button class="small" data-act="pts" data-k="tpUsed" data-v="-1" data-id="${c.id}">+1</button></div>` : '',
    Object.entries(castInfo(m)).map(([k, v]) => `<div class="resrow"><b>${cap(k)}casting</b> ${v.dc ? `save DC ${v.dc}` : ''}${v.hit != null ? ` · ${sgn(v.hit)} to hit` : ''}</div>`).join('')].join('');
  const secs = SECTION.filter(([k]) => g[k]).map(([k, l]) => {
    const key = 'act:' + k; const locked = ECON[k] && c.econ?.[k];
    let items = g[k];
    if (k === 'power') items = [...items].sort((a, b) => (a[0].l || 0) - (b[0].l || 0) || a[0].n.localeCompare(b[0].n));
    return `<div class="${locked ? 'locked' : ''}">${colH(key, `${ECON[k] ? `<span class="sw" style="background:var(${ECON[k][1]})"></span>` : ''}${l}`, 'div', 'section-h', `<span class="colcount">${items.length}${locked ? ' · used this turn' : ''}</span>`)}
      <div class="${isCol(key) ? 'hidden' : ''}">${items.map(([it, i]) => activeItemCard(c, m, it, i)).join('')}</div></div>`;
  }).join('');
  return head + top + `<div class="activegrid"><div>${econChips(c)}${secs}</div>
    <div>${res ? `<div class="panel">${res}</div>` : ''}${condPanel(c)}
      <div class="panel" style="margin-top:12px"><h3>Abilities (click to roll a save)</h3>${abilBlock(m, true)}${m.sk ? `<div class="chips" style="margin-top:8px">${Object.entries(m.sk).map(([s, v]) => `<span class="chip" data-act="rollskill" data-n="${esc(c.name + ': ' + s)}" data-mod="${v}">${esc(s)} ${sgn(v)}</span>`).join('')}</div>` : ''}${statLines(m)}</div>
      ${c.npc && store.npcs.find(n => n.id === c.npc) ? `<div class="panel" style="margin-top:12px"><h3>NPC notes</h3>${npcSummary(store.npcs.find(n => n.id === c.npc))}</div>` : ''}
    </div></div>
    ${isTurn ? '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="primary big" data-act="nextturn">End turn ▶</button></div>' : ''}`;
}
function condPanel(c) {
  return `<div class="panel" style="margin-top:12px"><div class="row"><h3 style="margin:0">Conditions</h3><span class="spacer"></span><button class="small" data-act="addcond" data-id="${c.id}">+ Condition</button><button class="small" data-act="setconc" data-id="${c.id}">◎ Concentration</button></div>
    <div style="margin-top:6px">${(c.conds || []).map((x, j) => `<span class="cond" data-act="condinfo" data-n="${esc(x.n)}">${esc(x.n)}${x.r ? ` <small>${x.r} rounds left</small>` : ''} <a href="#" data-act="rmcond" data-id="${c.id}" data-i="${j}">✕</a></span>`).join('')}${c.conc ? `<span class="cond conc">◎ Concentrating on ${esc(c.conc)} <a href="#" data-act="rmconc" data-id="${c.id}">✕</a></span>` : ''}${!(c.conds || []).length && !c.conc ? '<span class="muted small">None</span>' : ''}</div></div>`;
}

/* ---------------- REWARDS & LOOT ---------------- */
function creditFormula(cr) { const row = store.creditDrop.find(r => cr <= +r[0]) || store.creditDrop[store.creditDrop.length - 1]; return row[1]; }
function crRarities(cr) { return cr <= 4 ? ['standard', 'premium'] : cr <= 10 ? ['premium', 'prototype'] : cr <= 16 ? ['prototype', 'advanced'] : ['advanced', 'legendary']; }
function defaultLoot(m) { return [{ id: 'dc', kind: 'credits', f: creditFormula(m.cr), chance: 100, def: true }, { id: 'dr', kind: 'random', rar: crRarities(m.cr).join(','), chance: 15, def: true }]; }
function lootTable(m) { return store.lootTables[m.n] || defaultLoot(m); }
function entryText(e) {
  const ch = +e.chance < 100 ? ` <span class="muted">(${+e.chance}% chance)</span>` : '';
  if (e.kind === 'credits') return `Credits: ${esc(e.f)}${ch}`;
  if (e.kind === 'item') return `${e.qty && e.qty !== '1' ? esc(e.qty) + '× ' : ''}${esc(D.items[e.itemId]?.n || 'Item')}${ch}`;
  if (e.kind === 'random') return `Random ${esc(String(e.rar || 'standard').split(',').map(cap).join(' or '))} item${ch}`;
  return esc(e.text || 'Something') + ch;
}
function randomItem(rars, cats) {
  const pool = Object.entries(D.items).filter(([, it]) => rars.includes(it.r) && (!cats || !cats.length || cats.includes(it.c)));
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}
function rollEntry(e, label, show) {
  const r = store.reward; const res = { id: uid(), src: label, to: '' };
  if (+e.chance < 100) { const d = rnd(100); res.note = `d100 ${d} vs ${e.chance}%`; if (d > +e.chance) { res.miss = true; if (show) rollDice(`${label}: ${stripTags(entryText(e))}`, { dice: [{ s: 100, sign: 1 }], mod: 0 }, { note: `Needed ${e.chance} or lower: no drop` }); return res; } }
  if (e.kind === 'credits') { const sp = parseFormula(e.f); const v = show ? rollDice(`${label}: credits`, sp) : quietRoll(sp); res.credits = Math.max(0, v || 0); res.text = `${fmtN(res.credits)} credits`; }
  else if (e.kind === 'item') { const q = Math.max(1, quietRoll(e.qty || '1') || 1); res.itemId = e.itemId; res.qty = q; res.text = `${q > 1 ? q + '× ' : ''}${D.items[e.itemId]?.n || 'Item'}`; }
  else if (e.kind === 'random') { const pick = randomItem(String(e.rar || 'standard').split(',')); if (pick) { res.itemId = pick[0]; res.qty = 1; res.text = pick[1].n; res.rar = pick[1].r; } else res.text = 'Nothing found'; }
  else res.text = e.text || 'Something';
  if (show && e.kind !== 'credits') toast(`${label}: ${res.text}`);
  r.loot.push(res); return res;
}
function endCombat() {
  const b = B();
  const enemies = b.list.filter(c => c.kind === 'mon' && c.side === 'enemy').map(c => ({ id: c.id, name: c.name, mid: c.ref, xp: M(c.ref)?.xp || 0, cr: M(c.ref)?.cr || 0, count: isDown(c) }));
  b.list.filter(c => c.kind === 'custom' && c.side === 'enemy').forEach(c => enemies.push({ id: c.id, name: c.name, mid: '', xp: 0, cr: 0, count: isDown(c), custom: true }));
  const pcs = b.list.filter(c => c.kind === 'pc').map(c => c.ref);
  if (store.reward && !store.reward.archived) archiveReward();
  store.reward = { id: uid(), name: b.name, date: today(), rounds: b.round, enemies, pcs: pcs.length ? pcs : party().map(p => p.id), awarded: false, loot: [], rolled: {} };
  b.active = false; b.cur = null; blog('Combat ended.');
  store.tab = 'rewards';
}
function archiveReward() {
  const r = store.reward; if (!r) return;
  const xp = r.enemies.filter(e => e.count).reduce((a, e) => a + (+e.xp || 0), 0);
  store.history.unshift({ id: r.id, name: r.name, date: r.date, xp, awarded: r.awarded, pcs: r.pcs.map(id => P(id)?.name || '?'), enemies: r.enemies.filter(e => e.count).map(e => e.name), loot: r.loot.filter(l => !l.miss).map(l => l.text + (l.to ? ` → ${P(l.to)?.name || ''}` : '')) });
  store.history = store.history.slice(0, 100); r.archived = true;
}
function renderRewards() {
  const r = store.reward;
  const hist = store.history.length ? `<div class="panel" style="margin-top:12px">${colH('hist', 'Past combats', 'h3', 'section-h', `<span class="colcount">${store.history.length}</span>`)}<div class="${isCol('hist') ? 'hidden' : ''}">${store.history.map(h => `<details class="card"><summary><span class="t">${esc(h.name)}</span><span class="muted small">${esc(h.date)}</span><span class="tag">${fmtN(h.xp)} XP${h.awarded ? ' awarded' : ''}</span></summary><div class="body small"><p><b>Players:</b> ${esc(h.pcs.join(', '))}</p><p><b>Defeated:</b> ${esc(h.enemies.join(', ') || 'none')}</p><p><b>Loot:</b> ${esc(h.loot.join(', ') || 'none')}</p></div></details>`).join('')}</div></div>` : '';
  if (!r || r.archived) return `<h2>Rewards</h2><div class="empty">When you press End combat on the Battle tab, this shows the XP your players earned and the loot the enemies can drop.</div>${hist}`;
  const counted = r.enemies.filter(e => e.count); const total = counted.reduce((a, e) => a + (+e.xp || 0), 0);
  const share = r.pcs.length ? Math.floor(total / r.pcs.length) : 0;
  const credits = r.loot.filter(l => !l.miss && l.credits).reduce((a, l) => a + l.credits, 0);
  const groups = {}; counted.filter(e => e.mid).forEach(e => (groups[e.mid] ||= []).push(e));
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Rewards: ${esc(r.name)}</h2><span class="muted">${esc(r.date)} · ${r.rounds} round${r.rounds === 1 ? '' : 's'}</span><span class="spacer"></span><button data-act="copyreward">Copy summary</button><button data-act="donereward">Finish and file</button></div>
  <div class="grid g2">
    <div class="panel"><h3>Experience</h3>
      <div class="list">${r.enemies.map((e, i) => `<label class="li"><input type="checkbox" data-rcount="${i}" ${e.count ? 'checked' : ''}><span style="flex:1">${esc(e.name)} ${e.custom ? '<span class="muted small">(custom)</span>' : `<span class="muted small">CR ${fmtCR(e.cr)}</span>`}</span>${e.custom ? `<input type="number" data-rxp="${i}" value="${e.xp}" style="width:80px">` : `<b>${fmtN(e.xp)}</b>`} XP</label>`).join('') || '<p class="muted">No enemies in that fight.</p>'}</div>
      <p class="small muted">Ticked enemies count toward XP (defeated ones are ticked for you). Tick any that fled or surrendered if they should count.</p>
      <div class="xptotal"><div><span class="muted">Total</span><b>${fmtN(total)} XP</b></div><div><span class="muted">Each of ${r.pcs.length}</span><b>${fmtN(share)} XP</b></div></div>
      <div class="list">${store.players.map(p => { const on = r.pcs.includes(p.id); const after = (+p.xp || 0) + (on && !r.awarded ? share : 0); const lvl = xpLevel(after);
        return `<label class="li"><input type="checkbox" data-rpc="${p.id}" ${on ? 'checked' : ''} ${r.awarded ? 'disabled' : ''}><span style="flex:1">${esc(p.name)}</span><span class="small muted">${fmtN(p.xp)} → ${fmtN(after)}</span>${lvl > (+p.level || 1) ? `<span class="tag lvlup">Level ${lvl}!</span>` : ''}</label>`; }).join('')}</div>
      <div class="row" style="margin-top:8px"><span class="spacer"></span>${r.awarded ? '<span class="tag advt">XP awarded</span><button class="small" data-act="unaward">Undo</button>' : `<button class="primary" data-act="awardxp" ${share ? '' : 'disabled'}>Award ${fmtN(share)} XP each</button>`}</div>
    </div>
    <div class="panel"><div class="row"><h3 style="margin:0">Possible drops</h3><span class="spacer"></span><button class="small roll" data-act="rollalldrops" ${Object.keys(groups).length ? '' : 'disabled'}>🎲 Roll all random drops</button></div>
      ${Object.entries(groups).map(([mid, es]) => { const m = M(mid); const tbl = lootTable(m);
        return `<div class="dropgrp"><div class="row"><b>${esc(m.n)}</b><span class="muted small">× ${es.length}${store.lootTables[m.n] ? '' : ' · default table for CR ' + fmtCR(m.cr)}</span><span class="spacer"></span><button class="small" data-act="editloot" data-mid="${mid}">Edit loot table</button></div>
          ${es.map(e => `<div class="dropen"><span class="muted small">${esc(e.name)}</span>${tbl.map(t => { const k = e.id + ':' + t.id; const done = r.rolled[k];
            return `<div class="li"><span style="flex:1">${entryText(t)}</span>${done ? `<span class="small ${done.miss ? 'muted' : 'got'}">${done.miss ? 'No drop' : '✓ ' + esc(done.text)}${done.note ? ` <span class="muted">(${esc(done.note)})</span>` : ''}</span>` : rbtn('rolldrop', { e: e.id, t: t.id, mid }, 'Roll')}</div>`; }).join('')}</div>`).join('')}</div>`; }).join('') || '<p class="muted">No defeated library enemies.</p>'}
      <div class="row" style="margin-top:10px"><button class="small" data-act="addlootitem">+ Add item</button><button class="small" data-act="addloottext">+ Add credits or other</button><button class="small roll" data-act="randloot">🎲 Random item by rarity</button></div>
    </div>
  </div>
  <div class="panel" style="margin-top:12px"><div class="row"><h3 style="margin:0">Loot found</h3><span class="spacer"></span><span class="credits">${fmtN(credits)} credits</span>
    <button class="small" data-act="splitcredits" ${credits && r.pcs.length && !r.creditsSplit ? '' : 'disabled'}>${r.creditsSplit ? 'Credits split ✓' : `Split credits (${fmtN(Math.floor(credits / Math.max(1, r.pcs.length)))} each)`}</button><button class="small primary" data-act="giveloot">Give items to players</button></div>
    ${r.loot.filter(l => !l.miss).map(l => `<div class="li"><span class="sw" style="background:${RAR_COLOR[D.items[l.itemId]?.r] || 'var(--accent)'}"></span><span style="flex:1">${l.itemId ? `<a href="#" data-act="iteminfo" data-id="${l.itemId}">${esc(l.text)}</a>` : esc(l.text)} <span class="muted small">${esc(l.src || '')}${D.items[l.itemId] ? ' · ' + cap(D.items[l.itemId].r) : ''}</span></span>
      ${l.credits ? '' : `<select data-lootto="${l.id}" ${l.given ? 'disabled' : ''}>${opts(r.pcs.map(id => [id, P(id)?.name || '?']), l.to, 'Give to…')}</select>`}${l.given ? '<span class="tag advt">Given</span>' : ''}<button class="small danger" data-act="rmloot" data-id="${l.id}">✕</button></div>`).join('') || '<p class="muted small">Roll drops or add loot above.</p>'}
  </div>${hist}`;
}
function lootEditor(mid) {
  const m = M(mid); const t = JSON.parse(JSON.stringify(lootTable(m))).map(e => ({ ...e, def: false }));
  store._lootEdit = { mid, t }; drawLootEditor();
}
function drawLootEditor() {
  const { mid, t } = store._lootEdit; const m = M(mid);
  modal(`<h2>Loot table: ${esc(m.n)}</h2><p class="muted small">Every ${esc(m.n)} you defeat uses this table. Chance is out of 100. Formulas can use dice, like 2d6*10 or 1d4+1.</p>
    <div class="ltable">${t.map((e, i) => `<div class="lrow"><select data-le="${i}" data-lf="kind">${opts([['credits', 'Credits'], ['item', 'Item'], ['random', 'Random item'], ['text', 'Other']], e.kind, null)}</select>
      ${e.kind === 'credits' ? `<input data-le="${i}" data-lf="f" value="${esc(e.f || '')}" placeholder="2d6*10">` : e.kind === 'item' ? `<button class="small" data-act="lepick" data-i="${i}">${esc(D.items[e.itemId]?.n || 'Pick item…')}</button><input data-le="${i}" data-lf="qty" value="${esc(e.qty || '1')}" style="width:70px" title="Quantity (dice OK)">` : e.kind === 'random' ? `<span class="row">${RARITY.map(rr => `<label class="small"><input type="checkbox" data-lerar="${i}" value="${rr}" ${String(e.rar || '').split(',').includes(rr) ? 'checked' : ''}>${cap(rr)}</label>`).join('')}</span>` : `<input data-le="${i}" data-lf="text" value="${esc(e.text || '')}" placeholder="e.g. Imperial access card">`}
      <label class="small">Chance <input type="number" data-le="${i}" data-lf="chance" value="${e.chance ?? 100}" min="1" max="100" style="width:64px">%</label><button class="small danger" data-act="lerm" data-i="${i}">✕</button></div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="small" data-act="leadd">+ Entry</button><button class="small" data-act="ledefault">Reset to default</button><span class="spacer"></span><button class="primary" data-act="lesave">Save table</button></div>`, true);
}

/* ---------------- GENERIC PICKER ---------------- */
function picker(title, items, onPick, o = {}) {
  const sorts = o.sorts || [['Name', x => x.n]]; const filters = o.filters || [];
  const fsel = filters.map(([l, fn, cmp], fi) => { const vals = [...new Set(items.map(fn).filter(v => v !== '' && v != null))].sort(cmp || ((a, b) => String(a).localeCompare(String(b))));
    return vals.length > 1 ? `<select data-pf="${fi}"><option value="">${esc(l)}: all</option>${vals.map(v => `<option>${esc(v)}</option>`).join('')}</select>` : ''; }).join('');
  modal(`<h2>${esc(title)}</h2>${o.top || ''}<div class="row"><input id="pq" placeholder="Search…" style="flex:1;min-width:160px">${o.qty ? '<label class="small">Qty <input type="number" id="pqty" value="1" min="1" style="width:60px"></label>' : ''}</div>
    <div class="row" style="margin-top:6px"><select id="psort">${sorts.map(([l], i) => `<option value="${i}">Sort: ${esc(l)}</option>`).join('')}</select><button class="small" id="pdir">▲</button>${fsel}<span class="muted small" id="pcount"></span></div>
    <div class="picker-list" id="plist"></div>`, true);
  let dir = 1;
  const draw = () => {
    const q = $('#pq').value.toLowerCase();
    const fv = $$('[data-pf]').map(s => [+s.dataset.pf, s.value]).filter(([, v]) => v);
    const [, key, isNum] = sorts[+$('#psort').value];
    let list = items.filter(x => (!q || x.n.toLowerCase().includes(q)) && fv.every(([fi, v]) => String(filters[fi][1](x)) === v));
    list.sort((a, b) => { const va = key(a), vb = key(b); const r = isNum ? va - vb : String(va).localeCompare(String(vb)); return (r || a.n.localeCompare(b.n)) * dir; });
    $('#pcount').textContent = `${list.length} found`;
    $('#plist').innerHTML = list.slice(0, 250).map(x => `<details class="card"><summary><span class="t">${esc(x.n)}</span>${o.sub ? o.sub(x) : ''}<span class="spacer"></span><button class="small primary" data-pick="${x.id}">${o.btn || 'Add'}</button></summary><div class="body">${o.detail ? o.detail(x) : x.d || ''}</div></details>`).join('') || '<p class="muted">No matches.</p>';
  };
  $('#pq').oninput = draw; $('#psort').onchange = draw; $$('[data-pf]').forEach(s => { s.onchange = draw; });
  $('#pdir').onclick = () => { dir *= -1; $('#pdir').textContent = dir > 0 ? '▲' : '▼'; draw(); };
  draw();
  $('#plist').onclick = e => { const b = e.target.closest('[data-pick]'); if (b) { e.preventDefault(); onPick(b.dataset.pick, +($('#pqty')?.value || 1)); if (o.closeOnPick) return; b.textContent = 'Added ✓'; } };
}
const crVal = s => String(s).includes('/') ? 1 / +String(s).split('/')[1] : +s;
const monList = () => Object.entries(D.monsters).map(([id, m]) => ({ id, ...m }));
const MON_PICK = { sorts: [['Name', m => m.n], ['CR', m => m.cr, 1], ['Type', m => m.ty], ['HP', m => m.hp, 1], ['AC', m => m.ac, 1]],
  filters: [['Type', m => cap(m.ty)], ['CR', m => fmtCR(m.cr), (a, b) => crVal(a) - crVal(b)], ['Size', m => m.sz]],
  sub: m => `<span class="tag">CR ${fmtCR(m.cr)}</span><span class="tag">${esc(cap(m.ty))}</span><span class="muted small">AC ${m.ac} · HP ${m.hp}</span>`, detail: m => statBlock(m) };
const itemList = () => Object.entries(D.items).map(([id, it]) => ({ id, ...it }));
const ITEM_PICK = { sorts: [['Name', i => i.n], ['Rarity', i => RARITY.indexOf(i.r), 1], ['Category', i => ITEM_CAT[i.c] || i.c], ['Cost', i => +i.cost || 0, 1]],
  filters: [['Rarity', i => cap(i.r), (a, b) => RARITY.indexOf(a.toLowerCase()) - RARITY.indexOf(b.toLowerCase())], ['Category', i => ITEM_CAT[i.c] || i.c]],
  sub: i => `<span class="tag" style="color:${RAR_COLOR[i.r]};border-color:${RAR_COLOR[i.r]}">${cap(i.r)}</span><span class="muted small">${esc(ITEM_CAT[i.c] || i.c)}${i.cost ? ' · ' + fmtN(i.cost) + ' cr' : ''}</span>` };
const powList = () => Object.entries(D.powers).map(([id, p]) => ({ id, ...p }));
const POW_PICK = { sorts: [['Name', p => p.n], ['Level', p => p.l, 1]], filters: [['Kind', p => cap(p.k)], ['Level', p => p.l ? 'Level ' + p.l : 'At-will']],
  sub: p => `<span class="tag">${cap(p.k)}</span><span class="tag">${p.l ? 'Level ' + p.l : 'At-will'}</span>` };

/* ---------------- NPCs ---------------- */
const DISP = { ally: ['Ally', '--green'], neutral: ['Neutral', '--blue'], enemy: ['Enemy', '--red'] };
const NPC_SHORT = [['name', 'Name'], ['species', 'Species'], ['alignment', 'Alignment'], ['role', 'Role / occupation'], ['faction', 'Faction'], ['location', 'Location'], ['age', 'Age'], ['voice', 'Voice / mannerism']];
const NPC_LONG = [['appearance', 'Appearance'], ['personality', 'Personality'], ['backstory', 'Backstory'], ['motive', 'Goals & motives'], ['secrets', 'Secrets (GM only)'], ['notes', 'Notes']];
const ALIGN = ['Lawful Light', 'Neutral Light', 'Chaotic Light', 'Lawful Balanced', 'Balanced', 'Chaotic Balanced', 'Lawful Dark', 'Neutral Dark', 'Chaotic Dark', 'Unaligned'];
function newNpc() { return { id: uid(), name: 'New NPC', disp: 'neutral', status: 'Alive', powers: [], created: Date.now() }; }
function npcSummary(n) { return `<div class="small">${[n.role, n.faction, n.location].filter(Boolean).map(esc).join(' · ')}</div>${n.personality ? `<p class="small"><b>Personality:</b> ${esc(n.personality)}</p>` : ''}${n.motive ? `<p class="small"><b>Goals:</b> ${esc(n.motive)}</p>` : ''}${n.secrets ? `<p class="small"><b>Secrets:</b> ${esc(n.secrets)}</p>` : ''}`; }
function renderNpcs() {
  const q = (store.npcQ || '').toLowerCase(), f = store.npcF || '', s = store.npcS || 'name';
  let list = store.npcs.filter(n => (!f || n.disp === f) && (!q || JSON.stringify(n).toLowerCase().includes(q)));
  list.sort(s === 'recent' ? (a, b) => (b.updated || b.created) - (a.updated || a.created) : s === 'loc' ? (a, b) => (a.location || '~').localeCompare(b.location || '~') : s === 'faction' ? (a, b) => (a.faction || '~').localeCompare(b.faction || '~') : (a, b) => (a.name || '').localeCompare(b.name || ''));
  const list_ = list.map(n => {
    const m = n.mid && M(n.mid);
    return `<details class="card npc" ${store.npcOpen === n.id ? 'open' : ''} data-npcid="${n.id}"><summary><span class="sw" style="background:var(${DISP[n.disp]?.[1] || '--muted'})"></span><span class="t">${esc(n.name || 'Unnamed')}</span><span class="muted small">${esc([n.species, n.role, n.location].filter(Boolean).join(' · '))}</span>${n.status && n.status !== 'Alive' ? `<span class="tag">${esc(n.status)}</span>` : ''}${m ? `<span class="tag">Stats: ${esc(m.n)}</span>` : ''}</summary>
      <div class="body"><div class="npcgrid">${NPC_SHORT.map(([k, l]) => `<label><span class="small muted">${l}</span><input data-bind="npcs|${n.id}|${k}" value="${esc(n[k] || '')}" ${k === 'species' ? 'list="speciesList"' : k === 'alignment' ? 'list="alignList"' : ''}></label>`).join('')}
        <label><span class="small muted">Attitude</span><select data-bind="npcs|${n.id}|disp">${opts(Object.entries(DISP).map(([k, v]) => [k, v[0]]), n.disp, null)}</select></label>
        <label><span class="small muted">Status</span><select data-bind="npcs|${n.id}|status">${opts(['Alive', 'Dead', 'Missing', 'Captured', 'Unknown'].map(x => [x, x]), n.status, null)}</select></label></div>
        ${NPC_LONG.map(([k, l]) => `<label class="fld"><span>${l}</span><textarea data-bind="npcs|${n.id}|${k}" style="min-height:${k === 'backstory' ? 120 : 60}px">${esc(n[k] || '')}</textarea></label>`).join('')}
        <div class="panel" style="background:var(--panel2)"><div class="row"><h3 style="margin:0">Stats & powers</h3><span class="spacer"></span><button class="small" data-act="npclink" data-id="${n.id}">${m ? 'Change stat block' : 'Link a stat block'}</button>${m ? `<button class="small" data-act="npcunlink" data-id="${n.id}">Unlink</button>` : ''}<button class="small" data-act="npcpow" data-id="${n.id}">+ Power</button></div>
          ${(n.powers || []).length ? `<div class="chips" style="margin-top:8px">${n.powers.map((pid, i) => `<span class="chip" data-act="powinfo" data-id="${pid}">${esc(D.powers[pid]?.n || '?')} <span class="muted small">${D.powers[pid]?.l ? 'L' + D.powers[pid].l : 'at-will'}</span> <a href="#" data-act="npcrmpow" data-id="${n.id}" data-i="${i}">✕</a></span>`).join('')}</div>` : ''}
          ${m ? `<details class="card" style="margin-top:8px"><summary><span class="t">${esc(m.n)}</span><span class="muted small">CR ${fmtCR(m.cr)} · AC ${m.ac} · HP ${m.hp}</span></summary><div class="body">${statBlock(m)}</div></details>` : '<p class="muted small">Link an enemy from the library to give this NPC its stats, actions and powers. It keeps the NPC’s name in battle.</p>'}</div>
        <div class="row" style="margin-top:8px"><span class="spacer"></span>${liveOn() ? `<button class="small share" data-act="sharenpc" data-id="${n.id}">📤 Share with players</button>` : ''}<button class="small" data-act="npcbattle" data-id="${n.id}">+ Battle</button><button class="small danger" data-act="rmnpc" data-id="${n.id}">Delete NPC</button></div></div></details>`;
  }).join('');
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">NPCs</h2><span class="spacer"></span><button class="primary" data-act="addnpc">+ New NPC</button></div>
    <div class="row" style="margin-bottom:10px"><input id="npcq" placeholder="Search NPCs…" value="${esc(store.npcQ || '')}" style="flex:1;min-width:160px">
      <select id="npcF">${opts(Object.entries(DISP).map(([k, v]) => [k, v[0] + 's']), f, 'Everyone')}</select>
      <select id="npcS">${opts([['name', 'Name A–Z'], ['recent', 'Recently edited'], ['loc', 'Location'], ['faction', 'Faction']], s, null)}</select></div>
    <datalist id="speciesList">${Object.values(D.species).map(x => `<option value="${esc(x.n)}">`).join('')}</datalist><datalist id="alignList">${ALIGN.map(a => `<option value="${a}">`).join('')}</datalist>
    ${list_ || `<div class="empty">${store.npcs.length ? 'No NPCs match.' : 'No NPCs yet. Add the characters your party meets, with their backstory, and link them to stats from the library.'}</div>`}`;
}

/* ---------------- SHOPS ---------------- */
const SHOP_PRESETS = { small: ['Small trading post', { standard: 8, premium: 2, prototype: 0, advanced: 0, legendary: 0, artifact: 0 }], city: ['City market', { standard: 12, premium: 6, prototype: 3, advanced: 1, legendary: 0, artifact: 0 }],
  black: ['Black market', { standard: 4, premium: 4, prototype: 4, advanced: 2, legendary: 1, artifact: 0 }], elite: ['Elite dealer', { standard: 0, premium: 4, prototype: 4, advanced: 3, legendary: 2, artifact: 1 }] };
function itemPrice(it, markup) { let base = +it.cost || 0; if (!base) { const [lo, hi] = store.rarPrice[it.r] || [100, 500]; base = Math.round((lo + Math.random() * (hi - lo)) / 10) * 10; } return Math.round(base * (1 + (+markup || 0) / 100)); }
function renderShops() {
  const sh = store.shops;
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Shops</h2><span class="spacer"></span><button data-act="rarprices">Rarity prices</button><button class="primary" data-act="addshop">+ New shop</button></div>
  ${sh.length ? '' : '<div class="empty">No shops yet. Make a shop, add items from the library, or let it fill itself with random stock by rarity.</div>'}
  ${sh.map(s => { const sortK = s.sort || 'name'; const items = [...s.items].sort(sortK === 'price' ? (a, b) => a.price - b.price : sortK === 'rarity' ? (a, b) => RARITY.indexOf(D.items[a.id]?.r || 'standard') - RARITY.indexOf(D.items[b.id]?.r || 'standard') : (a, b) => (a.name || D.items[a.id]?.n || '').localeCompare(b.name || D.items[b.id]?.n || ''));
    return `<details class="card shop" ${store.shopOpen === s.id ? 'open' : ''} data-shopid="${s.id}"><summary><span class="t">${esc(s.name)}</span><span class="muted small">${esc([s.kind, s.location].filter(Boolean).join(' · '))}</span><span class="tag">${s.items.length} items</span></summary>
    <div class="body"><div class="npcgrid"><label><span class="small muted">Shop name</span><input data-bind="shops|${s.id}|name" value="${esc(s.name)}"></label><label><span class="small muted">Kind</span><input data-bind="shops|${s.id}|kind" value="${esc(s.kind || '')}" list="shopKinds"></label>
      <label><span class="small muted">Owner</span><input data-bind="shops|${s.id}|owner" value="${esc(s.owner || '')}" list="npcNames"></label><label><span class="small muted">Location</span><input data-bind="shops|${s.id}|location" value="${esc(s.location || '')}"></label>
      <label><span class="small muted">Price markup %</span><input type="number" data-bind="shops|${s.id}|markup" value="${esc(s.markup || 0)}"></label></div>
      <label class="fld"><span>Notes</span><textarea style="min-height:50px" data-bind="shops|${s.id}|notes">${esc(s.notes || '')}</textarea></label>
      <div class="row"><button class="small" data-act="shopadd" data-id="${s.id}">+ Item from library</button><button class="small" data-act="shopcustom" data-id="${s.id}">+ Custom item</button><button class="small roll" data-act="shoprand" data-id="${s.id}">🎲 Randomize stock</button><span class="spacer"></span>
        <select data-shopsort="${s.id}">${opts([['name', 'Sort: Name'], ['price', 'Sort: Price'], ['rarity', 'Sort: Rarity']], sortK, null)}</select></div>
      <table class="inv" style="margin-top:8px"><tr><th>Item</th><th class="opt">Rarity</th><th class="opt">Category</th><th>Price (cr)</th><th>Qty</th><th></th></tr>
      ${items.map(x => { const it = D.items[x.id]; const i = s.items.indexOf(x);
        return `<tr><td>${it ? `<a href="#" data-act="iteminfo" data-id="${x.id}">${esc(it.n)}</a>` : esc(x.name)}</td><td class="opt">${it ? `<span class="tag" style="color:${RAR_COLOR[it.r]};border-color:${RAR_COLOR[it.r]}">${cap(it.r)}</span>` : ''}</td><td class="opt small muted">${esc(it ? ITEM_CAT[it.c] || it.c : 'Custom')}</td>
        <td><input type="number" data-shopi="${s.id}|${i}|price" value="${x.price}" style="width:90px"></td><td><input type="number" data-shopi="${s.id}|${i}|qty" value="${x.qty}" style="width:60px"></td>
        <td><button class="small" data-act="shopsell" data-id="${s.id}" data-i="${i}" title="Sell one">Sell 1</button><button class="small danger" data-act="shoprm" data-id="${s.id}" data-i="${i}">✕</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">Empty shelves.</td></tr>'}</table>
      <div class="row" style="margin-top:8px">${liveOn() ? `<button class="small share" data-act="shareshop" data-id="${s.id}">📤 Share with players</button>` : ''}<span class="spacer"></span><button class="small danger" data-act="rmshop" data-id="${s.id}">Delete shop</button></div></div></details>`; }).join('')}
  <datalist id="shopKinds">${['General store', 'Weapon shop', 'Armorer', 'Droid shop', 'Medical supplies', 'Tech parts', 'Black market', 'Starship parts', 'Cantina'].map(k => `<option value="${k}">`).join('')}</datalist>
  <datalist id="npcNames">${store.npcs.map(n => `<option value="${esc(n.name)}">`).join('')}</datalist>`;
}
function shopRandomModal(sid) {
  const s = store.shops.find(x => x.id === sid); const last = s.randCfg || { counts: SHOP_PRESETS.city[1], cats: Object.keys(ITEM_CAT), replace: true };
  modal(`<h2>Randomize ${esc(s.name)}</h2><p class="muted small">Pick how many items of each rarity to stock. Items without a listed price get one from the rarity price ranges.</p>
    <div class="chips">${Object.entries(SHOP_PRESETS).map(([k, [l]]) => `<span class="chip" data-act="shoppreset" data-k="${k}">${l}</span>`).join('')}</div>
    <div class="rargrid">${RARITY.map(r => `<label><span style="color:${RAR_COLOR[r]}">${cap(r)}</span><input type="number" min="0" id="rc_${r}" value="${last.counts[r] || 0}"></label>`).join('')}</div>
    <h3 class="small muted" style="margin-top:12px">Categories</h3><div class="row">${Object.entries(ITEM_CAT).map(([k, l]) => `<label class="small"><input type="checkbox" class="rcat" value="${k}" ${last.cats.includes(k) ? 'checked' : ''}> ${l}</label>`).join('')}</div>
    <label class="small" style="display:block;margin-top:10px"><input type="checkbox" id="rrepl" ${last.replace ? 'checked' : ''}> Replace the current stock (untick to add to it)</label>
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="primary roll" data-act="shopdorand" data-id="${sid}">🎲 Fill shop</button></div>`);
}
function doShopRandom(sid) {
  const s = store.shops.find(x => x.id === sid);
  const counts = Object.fromEntries(RARITY.map(r => [r, Math.max(0, +$('#rc_' + r).value || 0)])); const cats = $$('.rcat').filter(x => x.checked).map(x => x.value); const replace = $('#rrepl').checked;
  s.randCfg = { counts, cats, replace }; if (replace) s.items = [];
  let added = 0;
  RARITY.forEach(r => { const pool = Object.entries(D.items).filter(([id, it]) => it.r === r && cats.includes(it.c) && !s.items.some(x => x.id === id));
    for (let i = 0; i < counts[r] && pool.length; i++) { const [id, it] = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; s.items.push({ id, price: itemPrice(it, s.markup), qty: it.c === 'ammo' || it.c === 'consumable' ? rnd(6) + 1 : 1 }); added++; } });
  closeModal(); commit(); toast(`Stocked ${added} items`);
}

/* ---------------- NOTES ---------------- */
function renderNotes() {
  const ns = store.noteSort || 'date-desc', nf = store.noteFilter || 'all', q = (store.noteQ || '').toLowerCase();
  let list = store.notes.filter(n => (nf === 'all' || n.kind === nf) && (!q || (n.title + ' ' + n.body).toLowerCase().includes(q)));
  const cmp = { 'date-desc': (a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created, 'date-asc': (a, b) => (a.date || '').localeCompare(b.date || '') || a.created - b.created,
    name: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }), edited: (a, b) => b.updated - a.updated }[ns];
  list.sort(cmp);
  const sessions = store.notes.filter(n => n.kind === 'session').length;
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Notes</h2><span class="spacer"></span>
    <button class="primary" data-act="addsession">+ Session note</button><button data-act="addsection">+ Section</button></div>
  <div class="row" style="margin-bottom:10px"><input id="noteq" placeholder="Search notes…" value="${esc(store.noteQ || '')}" style="flex:1;min-width:160px">
    <select id="noteFilter">${opts([['all', 'All notes'], ['session', `Sessions (${sessions})`], ['section', 'Sections'], ['plot', 'Plot threads'], ['location', 'Locations']], nf, null)}</select>
    <select id="noteSort">${opts([['date-desc', 'Newest first'], ['date-asc', 'Oldest first'], ['name', 'Name A–Z'], ['edited', 'Recently edited']], ns, null)}</select></div>
  ${list.map(n => `<details class="card" ${store.noteOpen === n.id ? 'open' : ''} data-noteid="${n.id}"><summary><span class="tag ${n.kind === 'session' ? 'bonus' : n.kind === 'plot' ? 'reaction' : n.kind === 'location' ? 'action' : ''}">${{ session: 'Session', section: 'Section', plot: 'Plot thread', location: 'Location' }[n.kind] || 'Note'}</span><span class="t">${esc(n.title || 'Untitled')}</span>${n.date ? `<span class="muted small">${esc(n.date)}</span>` : ''}<span class="spacer"></span><span class="muted small">${esc(stripTags(n.body).slice(0, 60))}</span></summary>
    <div class="body"><div class="row"><input data-note="${n.id}" data-nf="title" value="${esc(n.title)}" placeholder="Title" style="flex:1"><select data-note="${n.id}" data-nf="kind">${opts([['session', 'Session'], ['section', 'Section'], ['plot', 'Plot thread'], ['location', 'Location']], n.kind, null)}</select><input type="date" data-note="${n.id}" data-nf="date" value="${esc(n.date || '')}"><button class="small danger" data-act="rmnote" data-id="${n.id}">Delete</button></div>
    <textarea data-note="${n.id}" data-nf="body" style="margin-top:8px;min-height:200px">${esc(n.body)}</textarea></div></details>`).join('') || '<div class="empty">No notes yet. Session notes get today’s date; sections are for anything else (plot threads, locations, house rules).</div>'}`;
}

/* ---------------- LIBRARY ---------------- */
const LIBK = {
  bestiary: { l: 'Bestiary', list: monList,
    cols: [['Name', m => `<b>${esc(m.n)}</b>`, m => m.n], ['CR', m => fmtCR(m.cr), m => m.cr, 1], ['Type', m => esc(cap(m.ty)), m => m.ty], ['Size', m => esc(m.sz), m => ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'].indexOf(m.sz), 1, 'opt'], ['AC', m => m.ac, m => m.ac, 1, 'opt'], ['HP', m => m.hp, m => m.hp, 1, 'opt'], ['XP', m => fmtN(m.xp), m => m.xp, 1, 'opt']],
    filters: [['Type', m => cap(m.ty)], ['Size', m => m.sz], ['CR', m => fmtCR(m.cr), (a, b) => crVal(a) - crVal(b)], ['Legendary', m => m.la ? 'Legendary' : 'Not legendary'], ['Powers', m => m.fp ? 'Force user' : m.tp ? 'Tech user' : m.it.some(i => i.t === 'power') ? 'Innate powers' : 'No powers']],
    detail: m => statBlock(m, { actions: `<div class="row"><input type="number" min="1" value="1" id="libqty_${m.id}" style="width:56px" aria-label="How many"><button class="small primary" data-act="libbattle" data-id="${m.id}">+ Battle</button><button class="small" data-act="editloot" data-mid="${m.id}">Loot table</button><button class="small" data-act="npcfrom" data-id="${m.id}">Make NPC</button></div>` }) },
  items: { l: 'Items', list: itemList,
    cols: [['Name', i => `<b>${esc(i.n)}</b>`, i => i.n], ['Rarity', i => `<span style="color:${RAR_COLOR[i.r]}">${cap(i.r)}</span>`, i => RARITY.indexOf(i.r), 1], ['Category', i => esc(ITEM_CAT[i.c] || i.c), i => i.c], ['Cost', i => i.cost ? fmtN(i.cost) : '—', i => +i.cost || 0, 1, 'opt'], ['Weight', i => i.wt ?? '', i => +i.wt || 0, 1, 'opt']],
    filters: ITEM_PICK.filters,
    detail: i => `${i.d || ''}${store.shops.length ? `<div class="row"><select id="libshop_${i.id}">${opts(store.shops.map(s => [s.id, s.name]), store.shops[0].id, null)}</select><button class="small primary" data-act="libshop" data-id="${i.id}">Add to shop</button></div>` : ''}` },
  powers: { l: 'Powers', list: powList,
    cols: [['Name', p => `<b>${esc(p.n)}</b>`, p => p.n], ['Kind', p => cap(p.k), p => p.k], ['Level', p => p.l || 'At-will', p => p.l, 1], ['Casting', p => esc(p.at || ''), p => p.at || '', 0, 'opt'], ['Range', p => esc(p.rg || ''), p => p.rg || '', 0, 'opt'], ['Conc.', p => p.conc ? '◎' : '', p => p.conc ? 0 : 1, 1, 'opt']],
    filters: POW_PICK.filters, detail: p => `<p class="small muted">${esc([p.rg && 'Range ' + p.rg, p.du && 'Duration ' + p.du].filter(Boolean).join(' · '))}</p>${p.d}` },
  species: { l: 'Species', list: () => Object.entries(D.species).map(([id, s]) => ({ id, ...s })), cols: [['Name', s => `<b>${esc(s.n)}</b>`, s => s.n]], filters: [], detail: s => s.d },
  conditions: { l: 'Conditions', list: () => Object.entries(D.conditions).map(([id, s]) => ({ id, ...s })), cols: [['Name', s => `<b>${esc(s.n)}</b>`, s => s.n]], filters: [], detail: s => s.d },
};
function renderLibrary() {
  const k = store.libKind || 'bestiary'; const cfg = LIBK[k]; const all = cfg.list();
  const q = (store.libQ || '').toLowerCase(); const fs = store.libF?.[k] || {};
  const si = store.libSort?.[k] ?? 0; const dir = store.libDir?.[k] || 1;
  let list = all.filter(x => (!q || x.n.toLowerCase().includes(q)) && cfg.filters.every(([, fn], fi) => !fs[fi] || String(fn(x)) === fs[fi]));
  const [, , key, isNum] = cfg.cols[si];
  list.sort((a, b) => { const va = key(a), vb = key(b); const r = isNum ? va - vb : String(va).localeCompare(String(vb)); return (r || a.n.localeCompare(b.n)) * dir; });
  const count = list.length; list = list.slice(0, 300);
  return `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Library</h2><div class="chips" style="margin:0 0 0 8px">${Object.entries(LIBK).map(([id, c]) => `<span class="chip ${id === k ? 'on' : ''}" data-act="libkind" data-k="${id}">${c.l}</span>`).join('')}</div></div>
  <div class="row" style="margin-bottom:8px"><input id="libq" placeholder="Search ${cfg.l.toLowerCase()}…" value="${esc(store.libQ || '')}" style="flex:1;min-width:160px">
    ${cfg.filters.map(([l, fn, cmp], fi) => { const vals = [...new Set(all.map(fn).filter(v => v !== '' && v != null))].sort(cmp || ((a, b) => String(a).localeCompare(String(b)))); return `<select data-libf="${fi}">${opts(vals.map(v => [v, v]), fs[fi], l + ': all')}</select>`; }).join('')}
    <span class="muted small">${count} found${count > 300 ? ', showing 300' : ''}</span></div>
  <div class="scroll"><table class="lib"><tr>${cfg.cols.map(([l, , , , cls], i) => `<th class="${cls || ''}" data-libsort="${i}">${l}${i === si ? (dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr>
    ${list.map(x => `<tr class="lr ${store.libOpen === x.id ? 'open' : ''}" data-libopen="${x.id}">${cfg.cols.map(([, fn, , , cls]) => `<td class="${cls || ''}">${fn(x)}</td>`).join('')}</tr>${store.libOpen === x.id ? `<tr class="ld"><td colspan="${cfg.cols.length}">${liveOn() ? `<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="small share" data-act="sharelib" data-k="${k}" data-id="${x.id}">📤 Share with players</button></div>` : ''}${cfg.detail(x)}</td></tr>` : ''}`).join('')}</table></div>`;
}

/* ---------------- DICE ---------------- */
function renderDice() {
  const pool = store.pool ||= {}; const mod = +store.poolMod || 0;
  const sides = [4, 6, 8, 10, 12, 20, 100];
  const spec = { dice: sides.flatMap(s => Array.from({ length: pool[s] || 0 }, () => ({ s, sign: 1 }))), mod };
  const adv = store.rollAdv || '';
  return `<h2>Dice</h2><div class="grid g2">
  <div class="panel"><h3>Build a pool</h3>
    <div class="dpool">${sides.map(s => `<div class="dpick"><button class="die d${s} big" data-act="pooladd" data-s="${s}" title="Add a d${s}"><span class="dv">${pool[s] || ''}</span><span class="ds">d${s}</span></button>
      <div class="row" style="justify-content:center"><button class="small" data-act="poolsub" data-s="${s}" ${pool[s] ? '' : 'disabled'}>−</button><button class="small" data-act="pooladd" data-s="${s}">+</button></div></div>`).join('')}</div>
    <div class="row" style="margin-top:12px">Modifier <button class="small" data-act="modsub">−</button><input type="number" id="poolMod" value="${mod}" style="width:70px"><button class="small" data-act="modadd">+</button></div>
    <div class="row" style="margin-top:10px">d20 rolls: ${[['', 'Normal'], ['adv', 'Advantage'], ['dis', 'Disadvantage']].map(([v, l]) => `<button class="small ${adv === v ? 'primary' : ''}" data-act="setadv" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="row" style="margin-top:14px"><b style="font-size:20px">${esc(fmtSpec(spec))}</b><span class="spacer"></span><button data-act="poolclear">Clear</button><button class="primary" data-act="poolroll" ${spec.dice.length ? '' : 'disabled'}>Roll</button></div>
    <div class="row" style="margin-top:14px"><input id="dformula" placeholder="Or type a formula, like 2d6 + 3" style="flex:1"><button data-act="formularoll">Roll</button></div>
    <div class="chips" style="margin-top:10px">${['1d20', '2d6', '4d6', '1d8', '1d100', '3d6*20'].map(f => `<span class="chip" data-act="quickroll" data-f="${f}">${f}</span>`).join('')}</div>
  </div>
  <div class="panel"><div class="row"><h3 style="margin:0">History</h3><span class="spacer"></span><button class="small" data-act="clearlog">Clear</button></div>
    <div class="list" style="margin-top:8px">${store.rollLog.map(r => `<div class="li"><div><b>${esc(r.label)}</b><div class="small muted">${esc(r.formula)} · [${r.rolls.join(', ')}]</div></div><span class="spacer"></span><b style="font-size:22px" class="${r.nat === 20 ? 'crit' : r.nat === 1 ? 'fumble' : ''}">${r.total}</b></div>`).join('') || '<p class="muted small">No rolls yet.</p>'}</div></div>
  </div><p class="small muted">The advantage setting here also applies to the attack and save buttons on the Active tab.</p>`;
}

/* ---------------- RULES ---------------- */
function renderRules() {
  const acts = [['Attack', 'Make one melee or ranged attack (more with Extra Attack or Multiattack).'], ['Cast a power', 'Most force and tech powers take an action; check the casting time.'], ['Dash', 'Gain extra movement equal to your speed this turn.'], ['Disengage', 'Your movement doesn’t provoke opportunity attacks this turn.'], ['Dodge', 'Attacks against you have disadvantage and you make Dexterity saves with advantage until your next turn, if you can see the attacker.'], ['Help', 'Give an ally advantage on their next ability check, or on their next attack against a creature within 5 feet of you.'], ['Hide', 'Make a Dexterity (Stealth) check to become hidden.'], ['Ready', 'Choose a trigger and an action; use your reaction to act when the trigger happens.'], ['Search', 'Make a Wisdom (Perception) or Intelligence (Investigation) check.'], ['Use an object', 'Interact with a second object, or use one that needs an action.']];
  return `<h2>Quick rules</h2><div class="grid g2">
  <div class="panel"><h3>Actions in combat</h3>${acts.map(([a, d]) => `<div class="li"><b style="width:110px;flex:none">${a}</b><span class="small">${d}</span></div>`).join('')}
    <p class="small muted">Each turn: move up to your speed, one action, one bonus action if something gives you one, and one free object interaction. One reaction per round, refreshed at the start of your turn.</p></div>
  <div class="panel"><h3>Difficulty classes</h3><table class="inv">${[['Very easy', 5], ['Easy', 10], ['Medium', 15], ['Hard', 20], ['Very hard', 25], ['Nearly impossible', 30]].map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>
    <h3 style="margin-top:14px">Cover</h3><table class="inv"><tr><td>Half cover</td><td>+2 AC and Dexterity saves</td></tr><tr><td>Three-quarters cover</td><td>+5 AC and Dexterity saves</td></tr><tr><td>Total cover</td><td>Can’t be targeted directly</td></tr></table></div>
  <div class="panel"><h3>Concentration, dying, resting</h3><ul class="small">
    <li>Taking damage while concentrating: Constitution save, DC 10 or half the damage, whichever is higher. The app reminds you.</li>
    <li>At 0 HP a character falls unconscious and makes death saves each turn: 10 or higher is a success, three successes stabilizes, three failures is death. A natural 20 regains 1 HP; a natural 1 counts as two failures.</li>
    <li>Damage at 0 HP is a failed death save (a critical hit is two). Damage of at least the HP maximum at 0 HP kills outright.</li>
    <li>Short rest: at least 1 hour, spend Hit Dice to heal; tech points and superiority dice come back. Long rest: 8 hours; HP, force points and half your Hit Dice come back.</li></ul></div>
  <div class="panel"><h3>Encounter XP</h3><p class="small">Add up the XP of the enemies, then multiply by the number of enemies: 1 ×1, 2 ×1.5, 3–6 ×2, 7–10 ×2.5, 11–14 ×3, 15+ ×4 (one step up for parties under 3, one step down for 6 or more). Compare with the party’s thresholds on the Players tab. The Battle tab does this for you.</p>
    <table class="inv small"><tr><th>CR</th><th>XP</th><th>CR</th><th>XP</th></tr>${[0, 0.125, 0.25, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].reduce((rows, cr, i, a) => i % 2 ? rows : rows + `<tr><td>${fmtCR(cr)}</td><td>${fmtN(CR_XP[cr])}</td><td>${fmtCR(a[i + 1])}</td><td>${fmtN(CR_XP[a[i + 1]])}</td></tr>`, '')}</table></div>
  </div>
  <h2 style="margin-top:16px">Conditions</h2>${Object.values(D.conditions).sort((a, b) => a.n.localeCompare(b.n)).map(c => `<details class="card"><summary><span class="t">${esc(c.n)}</span></summary><div class="body">${c.d}</div></details>`).join('')}`;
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


/* ---------------- RENDER ---------------- */
const TABS = { players: renderPlayers, battle: renderBattle, active: renderActive, rewards: renderRewards, npcs: renderNpcs, shops: renderShops, notes: renderNotes, library: renderLibrary, dice: renderDice, calc: renderCalc, rules: renderRules };
function render() {
  if (IS_VIEW) return renderPlayerView();
  if (!TABS[store.tab]) store.tab = 'players';
  $$('#tabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === store.tab);
    if (b.dataset.tab === 'active') b.innerHTML = 'Active' + (B().active ? ` <span class="badge soft">R${B().round}</span>` : '');
    if (b.dataset.tab === 'rewards') b.innerHTML = 'Rewards' + (store.reward && !store.reward.archived ? ' <span class="badge">!</span>' : '');
    if (b.dataset.tab === 'players') { const n = store.players.filter(p => (+p.level || 1) < 20 && (+p.xp || 0) >= XP_TABLE[Math.min(19, +p.level || 1)]).length; b.innerHTML = 'Players' + (n ? ` <span class="badge">${n}</span>` : ''); }
  });
  $('#campaignName').innerHTML = `<input id="campaignInput" value="${esc(store.campaign)}" aria-label="Campaign name">`;
  const y = window.scrollY; $('#view').innerHTML = TABS[store.tab](); window.scrollTo(0, y); centerRibbon();
}
function renderPlayerView() {
  document.body.classList.add('pview');
  const b = B(); const c = cmb(b.cur);
  $('#topbar').classList.add('hidden'); $('#tabs').classList.add('hidden');
  $('#view').innerHTML = `<div class="pvhead"><div class="brand">${esc(store.campaign)}</div><div class="round"><span>Round</span><b>${b.active ? b.round : '–'}</b></div></div>
    ${b.active && c ? `<div class="pvnow side-t-${c.side}"><span>Now acting</span><b>${esc(cName(c))}</b></div>` : `<div class="pvnow"><span>${esc(b.name)}</span><b>${b.list.length ? 'Waiting for initiative' : 'No battle'}</b></div>`}
    ${ribbon(true)}`;
  centerRibbon();
}
function centerRibbon() { const n = $('.ribbon .rcard.now'); if (n) { const r = n.parentElement; r.scrollLeft = n.offsetLeft - r.clientWidth / 2 + n.clientWidth / 2; } }
const commit = () => { save(); render(); };

/* ---------------- EVENTS ---------------- */
function setPath(col, id, field, val) {
  if (col === 'battle') { B()[field] = val; return; }
  const o = store[col].find(x => x.id === id); if (!o) return; o[field] = val; o.updated = Date.now();
  if (col === 'players' && field === 'name') B().list.forEach(c => { if (c.kind === 'pc' && c.ref === id) c.name = val; });
}
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.bind && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && t.type !== 'checkbox' && t.type !== 'number'))) { const [col, id, f] = t.dataset.bind.split('|'); setPath(col, id, f, t.value); save(); return; }
  if (t.dataset.note) { const n = store.notes.find(x => x.id === t.dataset.note); if (n && t.tagName !== 'SELECT') { n[t.dataset.nf] = t.value; n.updated = Date.now(); save(); } return; }
  if (t.id === 'campaignInput') { store.campaign = t.value; save(); return; }
  if (t.id === 'libq' || t.id === 'npcq' || t.id === 'noteq') { store[{ libq: 'libQ', npcq: 'npcQ', noteq: 'noteQ' }[t.id]] = t.value; const pos = t.selectionStart; render(); const n = $('#' + t.id); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
  if (t.dataset.le !== undefined && t.tagName === 'INPUT') { store._lootEdit.t[+t.dataset.le][t.dataset.lf] = t.value; }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.bind) { const [col, id, f] = t.dataset.bind.split('|'); let v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value;
    if (col === 'players' && f === 'level') v = Math.max(1, Math.min(20, +v || 1));
    setPath(col, id, f, v); if (col === 'players' && f === 'cls') setPath(col, id, 'arch', ''); return commit(); }
  if (t.dataset.setting) { store.settings[t.dataset.setting] = t.checked; return commit(); }
  if (t.dataset.cinit) { const c = cmb(t.dataset.cinit); c.init = t.value === '' ? null : +t.value; sortList(); return commit(); }
  if (t.dataset.cside) { cmb(t.dataset.cside).side = t.value; return commit(); }
  if (t.dataset.rcount !== undefined) { store.reward.enemies[+t.dataset.rcount].count = t.checked; return commit(); }
  if (t.dataset.rxp !== undefined) { store.reward.enemies[+t.dataset.rxp].xp = +t.value || 0; return commit(); }
  if (t.dataset.rpc) { const r = store.reward; r.pcs = t.checked ? [...new Set([...r.pcs, t.dataset.rpc])] : r.pcs.filter(x => x !== t.dataset.rpc); return commit(); }
  if (t.dataset.lootto) { const l = store.reward.loot.find(x => x.id === t.dataset.lootto); l.to = t.value; return commit(); }
  if (t.dataset.le !== undefined) { const e2 = store._lootEdit.t[+t.dataset.le]; e2[t.dataset.lf] = t.value; if (t.dataset.lf === 'kind') { if (t.value === 'credits' && !e2.f) e2.f = '2d6*10'; if (t.value === 'random' && !e2.rar) e2.rar = 'standard,premium'; } return drawLootEditor(); }
  if (t.dataset.lerar !== undefined) { const i = +t.dataset.lerar; store._lootEdit.t[i].rar = $$(`[data-lerar="${i}"]`).filter(x => x.checked).map(x => x.value).join(','); return; }
  if (t.dataset.shopi) { const [sid, i, f] = t.dataset.shopi.split('|'); const s = store.shops.find(x => x.id === sid); s.items[+i][f] = Math.max(0, +t.value || 0); return commit(); }
  if (t.dataset.shopsort) { store.shops.find(x => x.id === t.dataset.shopsort).sort = t.value; return commit(); }
  if (t.dataset.libf !== undefined) { const k = store.libKind || 'bestiary'; ((store.libF ||= {})[k] ||= {})[t.dataset.libf] = t.value; return commit(); }
  if (t.id === 'npcF' || t.id === 'npcS' || t.id === 'noteFilter' || t.id === 'noteSort') { store[t.id] = t.value; return commit(); }
  if (t.dataset.note && t.tagName === 'SELECT') { const n = store.notes.find(x => x.id === t.dataset.note); n.kind = t.value; return commit(); }
  if (t.dataset.note) return render();
  if (t.id === 'poolMod') { store.poolMod = +t.value || 0; return commit(); }
  if (t.id === 'fileImport') { const r = new FileReader(); r.onload = () => (store._importMode === 'pc' ? importPlayerText : importCampaign)(r.result); r.readAsText(t.files[0]); }
});
document.addEventListener('toggle', e => {
  const d = e.target; if (!d.dataset) return;
  for (const [attr, key] of [['npcid', 'npcOpen'], ['noteid', 'noteOpen'], ['shopid', 'shopOpen']]) if (d.dataset[attr]) { if (d.open) store[key] = d.dataset[attr]; else if (store[key] === d.dataset[attr]) store[key] = null; save(); }
  if (d.dataset.cardkey) { (store.openCards ||= {})[d.dataset.cardkey] = d.open || undefined; save(); }
}, true);
document.addEventListener('click', e => {
  const tab = e.target.closest('#tabs button'); if (tab) { store.tab = tab.dataset.tab; store.peek = null; window.scrollTo(0, 0); return commit(); }
  const go = e.target.closest('[data-tab-go]'); if (go) { store.tab = go.dataset.tabGo; return commit(); }
  if (e.target.closest('[data-close]') || e.target.id === 'modal') return closeModal();
  const col = e.target.closest('[data-collapse]'); if (col) { const k = col.dataset.collapse; store.col[k] = !store.col[k]; return commit(); }
  const ck = e.target.closest('[data-calc]'); if (ck) return calcPress(ck.dataset.calc);
  const cu = e.target.closest('[data-calcuse]'); if (cu) { store.calcExpr = (store.calcExpr || '') + cu.dataset.calcuse; save(); return render(); }
  const ls = e.target.closest('[data-libsort]'); if (ls) { const k = store.libKind || 'bestiary'; const i = +ls.dataset.libsort; store.libSort ||= {}; store.libDir ||= {}; if (store.libSort[k] === i) store.libDir[k] = -(store.libDir[k] || 1); else { store.libSort[k] = i; store.libDir[k] = 1; } return commit(); }
  const lo = e.target.closest('[data-libopen]'); if (lo && !e.target.closest('button,input,select,a')) { store.libOpen = store.libOpen === lo.dataset.libopen ? null : lo.dataset.libopen; return commit(); }
  if (e.target.id === 'btnExport') return exportModal();
  if (e.target.id === 'btnImport') { store._importMode = 'campaign'; return importModal('Import a campaign', 'Load a campaign file exported from this tracker, or paste its text. This replaces everything here.'); }
  if (e.target.id === 'btnPlayerView') { const w = window.open(location.pathname + '?view=players', 'sw5eplayerview', 'width=1100,height=600'); if (!w) toast('This browser blocked the pop-up. In the downloaded version, allow pop-ups for the page.'); return; }
  const a = e.target.closest('[data-act]'); if (a) { if (a.tagName === 'A') e.preventDefault(); if (a.closest('summary') && a.tagName === 'BUTTON' || a.classList.contains('box')) e.preventDefault(); act(a.dataset.act, a); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#dlg')?.classList.add('hidden'); $('#rollpop').classList.add('hidden'); }
  if (store.tab === 'calc' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && $('#modal').classList.contains('hidden')) {
    const map = { '*': '×', '/': '÷', '-': '−', 'Escape': 'C', 'Delete': 'C' };
    if (/^[\d.+()%]$/.test(e.key) || map[e.key] || e.key === 'Enter' || e.key === 'Backspace' || e.key === '=') { e.preventDefault(); calcPress(map[e.key] || e.key); } }
  if (e.key === 'Enter' && e.target.dataset?.hpamt) { const b = e.target.closest('.orow,.hpbox')?.querySelector('[data-m=dmg]'); if (b) b.click(); } });
window.addEventListener('storage', e => { if (e.key === KEY && IS_VIEW) { try { store = JSON.parse(e.newValue); render(); } catch (x) { } } });
if (IS_VIEW) setInterval(() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { store = s; render(); } } catch (x) { } }, 2000);

function hpAmt(id) { return $(`[data-hpamt="${id}"]`)?.value; }
function condModal(id) {
  const c = cmb(id);
  modal(`<h2>Add a condition to ${esc(cName(c))}</h2><div class="chips">${COND_NAMES.map(n => `<span class="chip" data-act="pickcond" data-n="${esc(n)}">${esc(n)}</span>`).join('')}</div>
    <div class="row" style="margin-top:10px"><input id="condName" placeholder="Or type one (e.g. Marked, Slowed)" style="flex:1"><label class="small">Lasts <input type="number" id="condRounds" min="1" placeholder="∞" style="width:60px"> rounds</label><button class="primary" data-act="savecond" data-id="${id}">Add</button></div>
    <p class="small muted">Rounds count down at the end of this creature’s turns. Leave blank for “until removed”.</p>`);
}
function exportModal() {
  const txt = JSON.stringify({ app: 'sw5e-gm-tracker', v: 1, store }, null, 0);
  modal(`<h2>Export campaign</h2><p class="muted small">Save everything (players, NPCs, shops, notes, encounters, history) to move it to another computer or keep a backup.</p>
    <div class="row"><button class="primary" data-act="dlexport">Download file</button><button data-act="copyexport">Copy as text</button></div><textarea id="exportTxt" style="margin-top:10px;min-height:120px" readonly>${esc(txt)}</textarea>`);
}
function importModal(title, sub) { modal(`<h2>${esc(title)}</h2><p class="muted small">${esc(sub)}</p><input type="file" id="fileImport" accept=".json,application/json"><p class="muted small">Or paste the text:</p><textarea id="importTxt" style="min-height:120px"></textarea><div class="row" style="margin-top:8px"><span class="spacer"></span><button class="primary" data-act="doimport">Import</button></div>`); }
function importCampaign(txt) {
  try { const j = JSON.parse(txt); const s = j.store || j; if (!Array.isArray(s.players)) throw new Error('x'); store = s; const f = fresh(); for (const k in f) if (store[k] === undefined) store[k] = f[k]; closeModal(); commit(); toast('Campaign imported'); }
  catch (e) { toast('That is not a GM Tracker campaign'); }
}
function copyText(txt, done) { const ok = () => toast(done || 'Copied'); if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok)); else fallbackCopy(txt, ok); }
function fallbackCopy(txt, ok) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Select the text and copy it'); } ta.remove(); }


/* in-page confirm / prompt (the hosted version blocks browser dialogs) */
function ask(msg, o, cb) {
  let d = $('#dlg'); if (!d) { d = document.createElement('div'); d.id = 'dlg'; d.className = 'modal dlg'; document.body.appendChild(d); }
  d.innerHTML = `<div class="modal-box" style="max-width:440px"><p style="margin-top:0">${esc(msg)}</p>${o.input ? `<input id="dlgIn" value="${esc(o.value || '')}" style="width:100%">` : ''}${o.input2 ? `<input id="dlgIn2" value="${esc(o.value2 || '')}" placeholder="${esc(o.input2)}" style="width:100%;margin-top:8px">` : ''}
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button id="dlgNo">Cancel</button><button class="${o.danger ? 'danger' : 'primary'}" id="dlgYes">${esc(o.ok || 'OK')}</button></div></div>`;
  d.classList.remove('hidden'); const close = () => d.classList.add('hidden');
  const yes = () => { const v = o.input ? $('#dlgIn').value : true; const v2 = o.input2 ? $('#dlgIn2').value : undefined; close(); cb(v, v2); };
  $('#dlgNo').onclick = close; $('#dlgYes').onclick = yes; d.onclick = e => { if (e.target === d) close(); };
  const i = $('#dlgIn'); if (i) { i.focus(); i.select(); i.onkeydown = e => { if (e.key === 'Enter') yes(); }; } else $('#dlgYes').focus();
}
const sure = (msg, fn, ok = 'Yes') => ask(msg, { danger: true, ok }, fn);

function act(a, el) {
  const d = el.dataset; const b = B();
  switch (a) {
    /* players */
    case 'addplayer': store.players.push(newPlayer()); return commit();
    case 'rmplayer': { const p = P(d.id); return sure(`Remove ${p.name}?`, () => { store.players = store.players.filter(x => x.id !== d.id); b.list = b.list.filter(c => !(c.kind === 'pc' && c.ref === d.id)); commit(); }, 'Remove'); }
    case 'importpc': store._importMode = 'pc'; return importModal('Import from the player tracker', 'In the SW5e Character Tracker, press Export on the character, then load that file here or paste its text. Importing the same character again updates it.');
    case 'doimport': { const t = $('#importTxt').value.trim(); if (!t) return toast('Paste the text or pick a file'); return (store._importMode === 'pc' ? importPlayerText : importCampaign)(t); }
    case 'pcview': return modal(playerStatsHtml(P(d.id)));
    case 'pchp': { const c = b.list.find(x => x.kind === 'pc' && x.ref === d.id) || { kind: 'pc', ref: d.id, name: P(d.id).name }; applyHp(c, d.m, $('#pcHpAmt').value); save(); render(); return modal(playerStatsHtml(P(d.id))); }
    case 'rmpcloot': { const p = P(d.id); p.loot.splice(+d.i, 1); return commit(); }
    case 'addpcbattle': if (addPc(d.id)) toast(`${P(d.id).name} joined the battle`); else toast('Already in the battle'); return commit();
    /* battle */
    case 'addallpcs': { let n = 0; party().forEach(p => { if (addPc(p.id)) n++; }); toast(n ? `Added ${n} players` : 'Everyone is already in'); return commit(); }
    case 'addmon': return picker('Add enemies', monList(), (id, q) => { addMonster(id, q); save(); render(); toast(`Added ${q}× ${M(id).n}`); }, { ...MON_PICK, qty: true });
    case 'libbattle': { const q = Math.max(1, +$('#libqty_' + d.id)?.value || 1); addMonster(d.id, q); toast(`Added ${q}× ${M(d.id).n} to the battle`); return commit(); }
    case 'addnpcb': return picker('Add an NPC', store.npcs.map(n => ({ id: n.id, n: n.name, d: npcSummary(n) })), id => { addNpcToBattle(id); save(); render(); }, {});
    case 'addcustom': return modal(`<h2>Add a custom creature</h2><div class="fgrid"><label class="fld"><span>Name</span><input id="cuN"></label><label class="fld"><span>AC</span><input type="number" id="cuA" value="12"></label><label class="fld"><span>HP</span><input type="number" id="cuH" value="10"></label><label class="fld"><span>Initiative bonus</span><input type="number" id="cuI" value="0"></label><label class="fld"><span>Side</span><select id="cuS">${opts([['enemy', 'Enemy'], ['ally', 'Ally'], ['neutral', 'Neutral']], 'enemy', null)}</select></label></div><div class="row"><span class="spacer"></span><button class="primary" data-act="savecustom">Add</button></div>`);
    case 'savecustom': addCustom($('#cuN').value, $('#cuA').value, $('#cuH').value, $('#cuI').value, $('#cuS').value); closeModal(); return commit();
    case 'rmcmb': { if (b.cur === d.id) nextTurn(); b.list = b.list.filter(c => c.id !== d.id); if (!b.list.length) { b.active = false; b.cur = null; } renumber(); return commit(); }
    case 'mvup': case 'mvdn': { const i = b.list.findIndex(c => c.id === d.id); const j = a === 'mvup' ? i - 1 : i + 1; [b.list[i], b.list[j]] = [b.list[j], b.list[i]]; return commit(); }
    case 'rollinit1': { const c = cmb(d.id); const v = rollDice(`${cName(c)} initiative`, { dice: [{ s: 20, sign: 1 }], mod: initBonus(c) }); c.init = v; sortList(); return commit(); }
    case 'rollenemyinit': rollEnemyInit(); toast('Initiative rolled for every enemy'); return commit();
    case 'pcinit': return pcInitModal();
    case 'savepcinit': return savePcInit();
    case 'sortinit': sortList(); return commit();
    case 'clearinit': return sure('Clear everyone’s initiative?', () => { b.list.forEach(c => { if (c.kind !== 'lair') c.init = null; }); b.active = false; b.cur = null; commit(); }, 'Clear');
    case 'startcombat': startCombat(); store.tab = 'active'; return commit();
    case 'nextturn': nextTurn(); return commit();
    case 'prevturn': prevTurn(); return commit();
    case 'endcombat': return ask('End the combat and go to rewards?', { ok: 'End combat' }, () => { endCombat(); commit(); });
    case 'clearbattle': return sure('Remove everyone from this battle?', () => { store.battle = newBattle(); commit(); }, 'Clear');
    case 'savebattle': { const mons = {}; b.list.filter(c => c.kind === 'mon').forEach(c => { mons[c.ref] = (mons[c.ref] || 0) + 1; }); if (!Object.keys(mons).length) return toast('Add enemies first');
      store.encounters.unshift({ id: uid(), name: b.name || 'Encounter', mons: Object.entries(mons).map(([mid, qty]) => ({ mid, qty })) }); toast('Saved'); return commit(); }
    case 'loadenc': { const en = store.encounters.find(x => x.id === d.id); en.mons.forEach(x => addMonster(x.mid, x.qty)); b.name = en.name; toast(`Loaded ${en.name}`); return commit(); }
    case 'rmenc': store.encounters = store.encounters.filter(x => x.id !== d.id); return commit();
    case 'focus': store.peek = d.id === b.cur ? null : d.id; store.tab = 'active'; window.scrollTo(0, 0); return commit();
    case 'unpeek': store.peek = null; return commit();
    case 'hp': applyHp(cmb(d.id), d.m, hpAmt(d.id)); return commit();
    case 'toggledead': { const c = cmb(d.id); c.dead = !c.dead; if (!c.dead && c.hp <= 0) c.hp = 1; blog(`${c.name} ${c.dead ? 'is defeated' : 'is back in the fight'}.`); return commit(); }
    case 'addcond': return condModal(d.id);
    case 'pickcond': $('#condName').value = d.n; return;
    case 'savecond': { const c = cmb(d.id); const n = $('#condName').value.trim(); if (!n) return toast('Pick a condition'); const r = $('#condRounds').value; c.conds = c.conds || []; c.conds.push({ n, r: r ? +r : null }); if (c.kind === 'pc') { const p = P(c.ref); if (p) p.conds = c.conds; } blog(`${cName(c)} is ${n}${r ? ` for ${r} rounds` : ''}.`); closeModal(); return commit(); }
    case 'rmcond': { const c = cmb(d.id); c.conds.splice(+d.i, 1); if (c.kind === 'pc') { const p = P(c.ref); if (p) p.conds = c.conds; } return commit(); }
    case 'setconc': { const c = cmb(d.id); return ask('Concentrating on which power or effect?', { input: true, value: c.conc || '' }, v => { c.conc = v.trim(); commit(); }); }
    case 'rmconc': cmb(d.id).conc = ''; return commit();
    case 'condinfo': { const c = Object.values(D.conditions).find(x => x.n === d.n); if (c) modal(`<h2>${esc(c.n)}</h2>${c.d}`); return; }
    /* active */
    case 'econ': { const c = cmb(d.id); c.econ[d.k] = !c.econ[d.k]; return commit(); }
    case 'la': case 'lr': { const c = cmb(d.id); const k = a === 'la' ? 'laUsed' : 'lrUsed'; const n = +d.n; c[k] = (c[k] || 0) === n ? n - 1 : n; return commit(); }
    case 'pts': { const c = cmb(d.id); const m = M(c.ref); const max = d.k === 'fpUsed' ? m.fp : m.tp; c[d.k] = Math.max(0, Math.min(max, (c[d.k] || 0) + +d.v)); return commit(); }
    case 'useitem': { const c = cmb(d.id); const n = +d.n; c.uses[d.i] = (c.uses[d.i] || 0) === n ? n - 1 : n; return commit(); }
    case 'recharge': { const c = cmb(d.id); const it = M(c.ref).it[+d.i]; rollDice(`${c.name}: recharge ${it.n}`, { dice: [{ s: 6, sign: 1 }], mod: 0 }, { note: t => t >= it.rc ? 'Recharged!' : `Needs ${it.rc}+, still spent` }); const v = store.rollLog[0].total; if (v >= it.rc) c.rc[d.i] = false; blog(`${c.name} rolls ${v} to recharge ${it.n}${v >= it.rc ? ': ready' : ''}.`); return commit(); }
    case 'useact': {
      const c = cmb(d.id); const m = M(c.ref); const it = m.it[+d.i]; const i = d.i;
      if (it.t === 'legendary') c.laUsed = (c.laUsed || 0) + (it.lc || 1);
      else if (ECON[it.t]) c.econ[it.t] = true;
      if (it.t === 'power') { const pw = D.powers[it.id]; const at = pw?.at; if (ECON[at]) c.econ[at] = true; const cost = it.l ? it.l + 1 : 0; const k = it.k === 'tech' ? 'tpUsed' : 'fpUsed'; const max = it.k === 'tech' ? m.tp : m.fp;
        if (it.u) c.uses[i] = (c.uses[i] || 0) + 1; else if (cost && max) { if ((c[k] || 0) + cost > max) return toast(`Not enough ${it.k} points`); c[k] = (c[k] || 0) + cost; }
        if (pw?.conc) { if (c.conc) toast(`${c.name} drops concentration on ${c.conc}`); c.conc = it.n; } }
      else if (it.u) c.uses[i] = (c.uses[i] || 0) + 1;
      if (it.rc) c.rc[i] = true;
      blog(`${c.name} uses ${it.n}.`); return commit();
    }
    case 'atk': rollAttack(d.n, +d.b, d.d); return;
    case 'dmg': rollDamage(d.n, d.d); return;
    case 'rollabil': rollD20(`${d.n}: ${ABN[d.a]} save`, +d.sv); return;
    case 'rollskill': rollD20(d.n, +d.mod); return;
    case 'powinfo': { const p = D.powers[d.id]; if (p) modal(`<h2>${esc(p.n)}</h2><p class="muted small">${cap(p.k)} power · ${p.l ? 'Level ' + p.l : 'At-will'} · ${esc(p.at || '')}${p.rg ? ' · ' + esc(p.rg) : ''}${p.du ? ' · ' + esc(p.du) : ''}</p>${p.d}`); return; }
    case 'iteminfo': { const it = D.items[d.id]; if (it) modal(`<h2>${esc(it.n)}</h2><p><span class="tag" style="color:${RAR_COLOR[it.r]};border-color:${RAR_COLOR[it.r]}">${cap(it.r)}</span><span class="muted small">${esc(ITEM_CAT[it.c] || it.c)}${it.cost ? ' · ' + fmtN(it.cost) + ' cr' : ''}${it.wt ? ' · ' + it.wt + ' lb' : ''}</span></p>${it.d || ''}`); return; }
    /* rewards */
    case 'awardxp': { const r = store.reward; const tot = r.enemies.filter(e => e.count).reduce((s, e) => s + (+e.xp || 0), 0); const sh = Math.floor(tot / Math.max(1, r.pcs.length)); r.pcs.forEach(id => { const p = P(id); if (p) { p.xp = (+p.xp || 0) + sh; liveGive(p, { xp: sh }); } }); r.awarded = sh; toast(`Awarded ${fmtN(sh)} XP each${liveSentNote(r.pcs)}`); return commit(); }
    case 'unaward': { const r = store.reward; r.pcs.forEach(id => { const p = P(id); if (p) { p.xp = Math.max(0, (+p.xp || 0) - (+r.awarded || 0)); liveGive(p, { xp: -(+r.awarded || 0) }); } }); r.awarded = false; return commit(); }
    case 'rolldrop': { const r = store.reward; const e = r.enemies.find(x => x.id === d.e); const t = lootTable(M(d.mid)).find(x => x.id === d.t); r.rolled[d.e + ':' + d.t] = rollEntry(t, e.name, true); return commit(); }
    case 'rollalldrops': { const r = store.reward; let n = 0; r.enemies.filter(e => e.count && e.mid).forEach(e => lootTable(M(e.mid)).forEach(t => { const k = e.id + ':' + t.id; if (!r.rolled[k]) { r.rolled[k] = rollEntry(t, e.name, false); n++; } })); toast(n ? `Rolled ${n} drops` : 'Everything is already rolled'); return commit(); }
    case 'editloot': return lootEditor(d.mid);
    case 'leadd': store._lootEdit.t.push({ id: uid(), kind: 'item', chance: 100, qty: '1' }); return drawLootEditor();
    case 'lerm': store._lootEdit.t.splice(+d.i, 1); return drawLootEditor();
    case 'ledefault': delete store.lootTables[M(store._lootEdit.mid).n]; return lootEditor(store._lootEdit.mid);
    case 'lepick': { const i = +d.i; const st = store._lootEdit; return picker('Pick a loot item', itemList(), id => { st.t[i].itemId = id; store._lootEdit = st; drawLootEditor(); }, { ...ITEM_PICK, btn: 'Pick', closeOnPick: true }); }
    case 'lesave': { const st = store._lootEdit; st.t.forEach(e => { if (!e.id || e.id === 'dc' || e.id === 'dr') e.id = uid(); }); store.lootTables[M(st.mid).n] = st.t; closeModal(); toast('Loot table saved'); return commit(); }
    case 'addlootitem': return picker('Add loot', itemList(), (id, q) => { store.reward.loot.push({ id: uid(), itemId: id, qty: q, text: `${q > 1 ? q + '× ' : ''}${D.items[id].n}`, src: 'Added', to: '' }); save(); render(); }, { ...ITEM_PICK, qty: true });
    case 'addloottext': return ask('Credits (a number or dice like 3d6*10), or any other loot:', { input: true }, v => { if (!v.trim()) return; const sp = /\d/.test(v) && parseFormula(v); const res = { id: uid(), src: 'Added', to: '' };
      if (sp) { res.credits = Math.max(0, sp.dice.length ? rollDice('Credits', sp) : quietRoll(sp)); res.text = `${fmtN(res.credits)} credits`; } else res.text = v.trim(); store.reward.loot.push(res); commit(); });
    case 'randloot': return modal(`<h2>Random item</h2><p class="muted small">Pick a rarity and the app rolls a random item of that rarity.</p><div class="chips">${RARITY.map(r => `<span class="chip" style="border-color:${RAR_COLOR[r]}" data-act="dorandloot" data-r="${r}">${cap(r)}</span>`).join('')}</div>`);
    case 'dorandloot': { const pick = randomItem([d.r]); if (!pick) return; store.reward.loot.push({ id: uid(), itemId: pick[0], qty: 1, text: pick[1].n, src: 'Random ' + d.r, to: '' }); closeModal(); toast(`Rolled: ${pick[1].n}`); return commit(); }
    case 'rmloot': store.reward.loot = store.reward.loot.filter(l => l.id !== d.id); return commit();
    case 'splitcredits': { const r = store.reward; const cr = r.loot.filter(l => !l.miss && l.credits).reduce((s, l) => s + l.credits, 0); const each = Math.floor(cr / r.pcs.length); r.pcs.forEach(id => { const p = P(id); if (p) { p.credits = (+p.credits || 0) + each; liveGive(p, { credits: each }); } }); r.creditsSplit = true; toast(`${fmtN(each)} credits each${liveSentNote(r.pcs)}`); return commit(); }
    case 'giveloot': { const r = store.reward; let n = 0; r.loot.filter(l => l.to && !l.given && !l.credits).forEach(l => { const p = P(l.to); if (p) { (p.loot ||= []).push(l.text); liveGive(p, { items: [{ id: l.itemId || '', qty: +l.qty || 1, name: l.text }] }); l.given = true; n++; } }); toast(n ? `Gave ${n} items` : 'Choose who gets each item first'); return commit(); }
    case 'copyreward': { const r = store.reward; const tot = r.enemies.filter(e => e.count).reduce((s, e) => s + (+e.xp || 0), 0);
      const txt = `${r.name} (${r.date})\nXP: ${fmtN(tot)} total, ${fmtN(Math.floor(tot / Math.max(1, r.pcs.length)))} each for ${r.pcs.map(id => P(id)?.name).join(', ')}\nLoot:\n${r.loot.filter(l => !l.miss).map(l => '- ' + l.text + (l.to ? ` (${P(l.to)?.name})` : '')).join('\n') || '- none'}`; return copyText(txt, 'Summary copied'); }
    case 'donereward': archiveReward(); return commit();
    /* npcs */
    case 'addnpc': { const n = newNpc(); store.npcs.push(n); store.npcOpen = n.id; return commit(); }
    case 'npcfrom': { const m = M(d.id); const n = newNpc(); n.name = m.n; n.mid = d.id; n.alignment = m.al; store.npcs.push(n); store.npcOpen = n.id; store.tab = 'npcs'; toast('NPC created'); return commit(); }
    case 'rmnpc': return sure('Delete this NPC?', () => { store.npcs = store.npcs.filter(x => x.id !== d.id); commit(); }, 'Delete');
    case 'npclink': return picker('Link a stat block', monList(), id => { store.npcs.find(x => x.id === d.id).mid = id; closeModal(); commit(); }, { ...MON_PICK, btn: 'Link', closeOnPick: true });
    case 'npcunlink': store.npcs.find(x => x.id === d.id).mid = ''; return commit();
    case 'npcpow': return picker('Add a power', powList(), id => { const n = store.npcs.find(x => x.id === d.id); (n.powers ||= []).includes(id) || n.powers.push(id); save(); render(); }, POW_PICK);
    case 'npcrmpow': store.npcs.find(x => x.id === d.id).powers.splice(+d.i, 1); return commit();
    case 'npcbattle': addNpcToBattle(d.id); return commit();
    /* shops */
    case 'addshop': { const s = { id: uid(), name: 'New shop', kind: '', owner: '', location: '', markup: 0, notes: '', items: [] }; store.shops.push(s); store.shopOpen = s.id; return commit(); }
    case 'rmshop': return sure('Delete this shop?', () => { store.shops = store.shops.filter(x => x.id !== d.id); commit(); }, 'Delete');
    case 'shopadd': { const s = store.shops.find(x => x.id === d.id); return picker(`Add to ${s.name}`, itemList(), (id, q) => { s.items.push({ id, price: itemPrice(D.items[id], s.markup), qty: q }); save(); render(); }, { ...ITEM_PICK, qty: true }); }
    case 'libshop': { const s = store.shops.find(x => x.id === $('#libshop_' + d.id).value); s.items.push({ id: d.id, price: itemPrice(D.items[d.id], s.markup), qty: 1 }); toast(`Added to ${s.name}`); return commit(); }
    case 'shopcustom': return ask('Custom item name and price (credits)', { input: true, input2: 'Price', value2: '100' }, (n, pr) => { if (!n.trim()) return; store.shops.find(x => x.id === d.id).items.push({ name: n.trim(), price: +pr || 0, qty: 1 }); commit(); });
    case 'shoprand': return shopRandomModal(d.id);
    case 'shoppreset': RARITY.forEach(r => { $('#rc_' + r).value = SHOP_PRESETS[d.k][1][r]; }); return;
    case 'shopdorand': return doShopRandom(d.id);
    case 'shopsell': { const s = store.shops.find(x => x.id === d.id); const it = s.items[+d.i]; it.qty = Math.max(0, (+it.qty || 0) - 1); if (!it.qty) s.items.splice(+d.i, 1); toast(`Sold for ${fmtN(it.price)} credits`); return commit(); }
    case 'shoprm': store.shops.find(x => x.id === d.id).items.splice(+d.i, 1); return commit();
    case 'rarprices': return modal(`<h2>Rarity prices</h2><p class="muted small">Items in the data without a price get a random price in these ranges (credits). Change them to match your table.</p>${RARITY.map(r => `<div class="formrow"><span style="color:${RAR_COLOR[r]}">${cap(r)}</span><div class="row"><input type="number" id="rp0_${r}" value="${store.rarPrice[r][0]}"> to <input type="number" id="rp1_${r}" value="${store.rarPrice[r][1]}"></div></div>`).join('')}
      <h3 class="small muted">Credit drops by CR (used by default loot tables)</h3>${store.creditDrop.map((row, i) => `<div class="formrow"><span>CR up to ${row[0] === 99 ? 'any' : row[0]}</span><input id="cd_${i}" value="${esc(row[1])}"></div>`).join('')}
      <div class="row"><button class="small" data-act="resetrar">Reset</button><span class="spacer"></span><button class="primary" data-act="saverar">Save</button></div>`);
    case 'saverar': RARITY.forEach(r => { store.rarPrice[r] = [+$('#rp0_' + r).value || 0, +$('#rp1_' + r).value || 0]; }); store.creditDrop.forEach((row, i) => { const v = $('#cd_' + i).value.trim(); if (parseFormula(v)) row[1] = v; }); closeModal(); return commit();
    case 'resetrar': store.rarPrice = JSON.parse(JSON.stringify(DEF_RAR_PRICE)); store.creditDrop = DEF_CREDIT_DROP.map(x => [...x]); closeModal(); return commit();
    /* notes */
    case 'addsession': case 'addsection': { const now = Date.now(); const ses = a === 'addsession'; const n = { id: uid(), kind: ses ? 'session' : 'section', title: ses ? `Session ${store.notes.filter(x => x.kind === 'session').length + 1}` : 'New section', body: '', date: ses ? today() : '', created: now, updated: now }; store.notes.push(n); store.noteOpen = n.id; return commit(); }
    case 'rmnote': return sure('Delete this note?', () => { store.notes = store.notes.filter(n => n.id !== d.id); commit(); }, 'Delete');
    /* library */
    case 'libkind': store.libKind = d.k; store.libOpen = null; store.libQ = ''; return commit();
    /* dice */
    case 'pooladd': store.pool[d.s] = (store.pool[d.s] || 0) + 1; return commit();
    case 'poolsub': store.pool[d.s] = Math.max(0, (store.pool[d.s] || 0) - 1); return commit();
    case 'modadd': store.poolMod = (+store.poolMod || 0) + 1; return commit();
    case 'modsub': store.poolMod = (+store.poolMod || 0) - 1; return commit();
    case 'setadv': store.rollAdv = d.v; return commit();
    case 'poolclear': store.pool = {}; store.poolMod = 0; return commit();
    case 'poolroll': { const sides = [4, 6, 8, 10, 12, 20, 100]; const spec = { dice: sides.flatMap(s => Array.from({ length: store.pool[s] || 0 }, () => ({ s, sign: 1 }))), mod: +store.poolMod || 0 }; rollDice('Dice pool', spec, { adv: store.rollAdv || null }); return; }
    case 'formularoll': { const f = $('#dformula').value; const sp = parseFormula(f); if (!sp) return toast('Try something like 2d6 + 3'); rollDice(f, sp, { adv: store.rollAdv || null }); return; }
    case 'quickroll': rollDice(d.f, parseFormula(d.f), { adv: store.rollAdv || null }); return;
    case 'calcclear': store.calcLog = []; return commit();
    case 'clearlog': store.rollLog = []; return commit();
    case 'closeroll': $('#rollpop').classList.add('hidden'); return;
    case 'follow': $('#rollpop')._follow?.[+d.i]?.(); return;
    case 'dlexport': { const blob = new Blob([$('#exportTxt').value], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `${(store.campaign || 'campaign').replace(/[^\w-]+/g, '-')}-gm.json`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); return; }
    case 'copyexport': return copyText($('#exportTxt').value, 'Campaign copied');
  }
}
function addNpcToBattle(nid) {
  const n = store.npcs.find(x => x.id === nid); if (!n) return;
  const side = n.disp === 'ally' ? 'ally' : n.disp === 'enemy' ? 'enemy' : 'neutral';
  if (n.mid && M(n.mid)) { addMonster(n.mid, 1, { name: n.name, side, npc: n.id }); toast(`${n.name} joined the battle`); }
  else { addCustom(n.name, 12, 10, 0, side); B().list[B().list.length - 1].npc = n.id; toast(`${n.name} added as a custom creature. Link a stat block to give them actions.`); }
}
render();

/* ---------------- LIVE GAME (GM hosts, players join) ---------------- */
store.live ||= { code: '', on: false, secret: false, showHp: false };
store.tableLog ||= [];
const LIVE = { clients: new Map(), status: 'off', detail: '', stTimer: null, pendingRender: false };
function liveOn() { return !!window.Net && Net.role === 'host'; }
const connOfPlayer = pid => { for (const [id, c] of LIVE.clients) if (c.pid === pid) return id; return null; };
function liveStart() {
  if (!window.Net || !Net.supported()) return toast('This browser can’t host a live game');
  store.live.on = true; save();
  Net.host(store.live.code || '', {
    onStatus: (s, d) => { LIVE.status = s; LIVE.detail = d || ''; liveChrome(); if (s === 'error') toast('Live game: ' + (d || 'connection problem')); },
    onOpen: code => { store.live.code = code; save(); liveChrome(); liveRefreshModal(); },
    onJoin: id => { LIVE.clients.set(id, { pid: null, name: 'Connecting…' }); Net.send({ t: 'welcome', campaign: store.campaign, log: store.tableLog.filter(e => !e.secret).slice(0, 40) }, id); liveChrome(); },
    onLeave: id => { const c = LIVE.clients.get(id); LIVE.clients.delete(id); if (c?.name) toast(`${c.name} left the game`); liveChrome(); liveRefreshModal(); },
    onData: liveData,
  });
}
function liveStop() { store.live.on = false; save(); window.Net && Net.close(); LIVE.clients.clear(); liveChrome(); }
function liveLinkPlayer(ch) {
  let p = store.players.find(x => x.srcId && x.srcId === ch.id) || store.players.find(x => !x.srcId && x.name.trim().toLowerCase() === String(ch.name || '').trim().toLowerCase());
  const isNew = !p; if (!p) { p = newPlayer(); store.players.push(p); }
  liveApplyStats(p, ch); return [p, isNew];
}
function liveApplyStats(p, ch) {
  Object.assign(p, { srcId: ch.id, name: ch.name || p.name, player: ch.player || p.player, species: ch.species || p.species, cls: ch.cls || p.cls, arch: ch.arch ?? p.arch,
    level: +ch.level || p.level, xp: ch.xp ?? p.xp, ac: ch.ac ?? p.ac, hpMax: ch.hpMax ?? p.hpMax, hp: ch.hp ?? p.hp, temp: ch.temp ?? p.temp, pp: ch.pp ?? p.pp, initB: ch.initB ?? p.initB, speed: ch.speed ?? p.speed, credits: ch.credits ?? p.credits, live: Date.now() });
  B().list.forEach(c => { if (c.kind === 'pc' && c.ref === p.id) c.name = p.name; });
}
function liveData(m, id) {
  const cl = LIVE.clients.get(id) || {}; LIVE.clients.set(id, cl);
  if (m.t === 'hello' && m.char) {
    const [p, isNew] = liveLinkPlayer(m.char); cl.pid = p.id; cl.name = p.name;
    if (p.pending) { const g = p.pending; p.pending = null; p.xp = (+p.xp || 0) + (g.xp || 0); p.credits = (+p.credits || 0) + (g.credits || 0); Net.send({ t: 'give', ...g }, id); }
    if (store.live.lastShare) Net.send({ t: 'share', s: store.live.lastShare }, id);
    toast(`${p.name} joined the game${isNew ? ' (added to Players)' : ''}`); liveChrome(); save(); liveRender(); liveSendState(true); liveRefreshModal(); return;
  }
  const p = cl.pid && P(cl.pid);
  if (m.t === 'stat' && p && m.char) { liveApplyStats(p, m.char); cl.name = p.name; save(); liveRender(); return; }
  if (m.t === 'roll' && m.e) { const e = { ...m.e, who: p?.name || cl.name || 'Player', at: Date.now() }; liveLogAdd(e); Net.broadcast({ t: 'roll', e }, id); toast(`${e.who}: ${e.label} = ${e.total}`); return; }
  if (m.t === 'init' && p) {
    let c = B().list.find(x => x.kind === 'pc' && x.ref === p.id); if (!c) { addPc(p.id); c = B().list.find(x => x.kind === 'pc' && x.ref === p.id); }
    c.init = +m.total; sortList(); blog(`${p.name} rolled ${m.total} for initiative.`); toast(`${p.name}: initiative ${m.total}`); save(); liveRender(); return;
  }
}
function liveLogAdd(e) { store.tableLog.unshift(e); store.tableLog = store.tableLog.slice(0, 100); save(); if (!$('#modal').classList.contains('hidden') && $('#liveModal')) liveRefreshModal(); else if (store.tab === 'battle' || store.tab === 'dice') liveRender(); }
function liveRoll(entry) { // called from rollDice
  if (!liveOn()) return;
  const e = { label: entry.label, formula: entry.formula, total: entry.total, rolls: entry.rolls.slice(0, 40), nat: entry.nat, who: 'GM', at: Date.now(), secret: !!store.live.secret };
  store.tableLog.unshift(e); store.tableLog = store.tableLog.slice(0, 100);
  if (!e.secret) Net.broadcast({ t: 'roll', e });
}
function liveRender() { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#view').contains(a)) { LIVE.pendingRender = true; return; } render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (LIVE.pendingRender) { const a = document.activeElement; if (!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) { LIVE.pendingRender = false; render(); } } }, 50));
function liveStateMsg() {
  const b = B(); const show = !!store.live.showHp;
  return { t: 'state', name: b.name, round: b.round, active: b.active, cur: b.cur, showHp: show,
    list: b.list.map(c => { const h = cHp(c); const p = c.kind === 'pc' ? P(c.ref) : null; const st = !h.max ? '' : h.hp <= 0 ? 'Down' : h.hp <= h.max / 2 ? 'Bloodied' : 'Healthy';
      const o = { id: c.id, name: cName(c), side: c.side, kind: c.kind, init: c.init, st, down: isDown(c), conds: (c.conds || []).map(x => x.n + (x.r ? ` (${x.r})` : '')), conc: c.conc || '' };
      if (p) { o.src = p.srcId || ''; o.hp = h.hp; o.max = h.max; o.temp = h.temp; o.ac = h.ac; }
      else if (show && c.kind !== 'lair') { o.hp = h.hp; o.max = h.max; o.temp = h.temp; }
      return o; }) };
}
function liveSendState(now) { if (!liveOn()) return; clearTimeout(LIVE.stTimer); LIVE.stTimer = setTimeout(() => Net.send(liveStateMsg()), now ? 0 : 150); }
function liveAfterSave() { liveSendState(); }
function livePushHp(p) { if (!liveOn() || !p) return; const id = connOfPlayer(p.id); if (id) Net.send({ t: 'sethp', hp: +p.hp || 0, temp: +p.temp || 0 }, id); }
function liveAskInit() {
  if (!liveOn()) return toast('Host a game first');
  let n = 0;
  for (const [id, cl] of LIVE.clients) { if (!cl.pid) continue; if (!B().list.some(c => c.kind === 'pc' && c.ref === cl.pid)) addPc(cl.pid); Net.send({ t: 'askinit' }, id); n++; }
  save(); render(); toast(n ? `Asked ${n} player${n === 1 ? '' : 's'} for initiative` : 'No players are connected yet');
}
function liveChrome() {
  const b = $('#btnLive'); if (!b) return;
  const n = [...LIVE.clients.values()].filter(c => c.pid).length;
  b.className = 'live-btn ' + (LIVE.status === 'on' ? 'on' : LIVE.status === 'off' ? '' : 'wait');
  b.innerHTML = LIVE.status === 'off' ? 'Host game' : LIVE.status === 'on' ? `<span class="dot"></span>Live ${esc(store.live.code)} · ${n}` : `<span class="dot"></span>${LIVE.status === 'connecting' ? 'Starting…' : 'Reconnecting…'}`;
}
function liveLogHtml(list) {
  return list.length ? `<div class="tlog">${list.slice(0, 60).map(e => `<div class="tl ${e.secret ? 'secret' : ''}"><span class="who ${e.who === 'GM' ? 'gm' : ''}">${esc(e.who)}</span><span class="lab">${esc(e.label)}<small>${esc(e.formula)} · [${(e.rolls || []).join(', ')}]${e.secret ? ' · secret' : ''}</small></span><b class="${e.nat === 20 ? 'crit' : e.nat === 1 ? 'fumble' : ''}">${e.total}</b></div>`).join('')}</div>` : '<p class="muted small">No rolls yet. Rolls from every connected app show up here.</p>';
}
function liveModal() {
  const on = LIVE.status !== 'off';
  const players = [...LIVE.clients.entries()];
  modal(`<div id="liveModal"><h2>Live game</h2>
    ${!on ? `<p>Host a game so your players can join from their Character Tracker. They see the turn order and the table’s rolls; you see their HP live, and damage you deal to them shows up on their sheet.</p>
      <p class="small muted">Players open their tracker, press <b>Join game</b> and type your room code. It connects your browsers directly; nothing is stored online. Some strict networks (school or work Wi-Fi) can block it.</p>
      <div class="row"><span class="spacer"></span><button class="primary big" data-act="livestart">Start hosting</button></div>`
    : `<div class="roomcode"><span>Room code</span><b>${esc(store.live.code || '…')}</b><small>${LIVE.status === 'on' ? 'Players join with this code' : esc(LIVE.detail || 'Connecting…')}</small></div>
      <h3 class="small muted">Connected players</h3>
      <div class="list">${players.map(([id, c]) => { const p = c.pid && P(c.pid); return `<div class="li"><span class="dot on"></span><b>${esc(p?.name || c.name)}</b><span class="muted small">${p ? esc([p.player, `HP ${p.hp}/${p.hpMax}`, `AC ${p.ac}`].filter(Boolean).join(' · ')) : ''}</span></div>`; }).join('') || '<p class="muted small">Nobody yet.</p>'}</div>
      <div class="row" style="margin:10px 0"><button class="primary" data-act="liveaskinit">Ask players for initiative</button><span class="spacer"></span><button class="danger" data-act="livestop">Stop hosting</button></div>
      <label class="li small"><input type="checkbox" data-livesetting="showHp" ${store.live.showHp ? 'checked' : ''}> Players see exact enemy HP (otherwise Healthy / Bloodied / Down)</label>
      <label class="li small"><input type="checkbox" data-livesetting="secret" ${store.live.secret ? 'checked' : ''}> Keep my rolls secret</label>
      <div class="row" style="margin-top:10px"><h3 style="margin:0">Table rolls</h3><span class="spacer"></span><button class="small" data-act="liveclearlog">Clear</button></div>${liveLogHtml(store.tableLog)}`}</div>`);
}
function liveRefreshModal() { if ($('#liveModal') && !$('#modal').classList.contains('hidden')) liveModal(); }
document.addEventListener('change', e => { const k = e.target.dataset?.livesetting; if (k) { store.live[k] = e.target.checked; save(); liveSendState(true); } });
document.addEventListener('click', e => {
  if (e.target.closest('#btnLive')) return liveModal();
  const a = e.target.closest('[data-act]'); if (!a) return;
  const k = a.dataset.act;
  if (k === 'livestart') { liveStart(); setTimeout(liveModal, 50); }
  else if (k === 'livestop') { liveStop(); liveModal(); }
  else if (k === 'liveaskinit') liveAskInit();
  else if (k === 'liveclearlog') { store.tableLog = []; save(); liveModal(); }
});
(function liveBoot() {
  if (IS_VIEW) return;
  const tb = $('#topbar .topbtns'); if (tb && !$('#btnLive')) { const b = document.createElement('button'); b.id = 'btnLive'; b.title = 'Let players join from their Character Tracker'; tb.insertBefore(b, tb.firstChild); }
  liveChrome();
  if (store.live.on && window.Net) liveStart();
})();

/* ---- rewards to players, GM Share ---- */
function liveGive(p, g) {
  if (!p || !p.srcId) return;
  const id = liveOn() && connOfPlayer(p.id);
  if (id) return Net.send({ t: 'give', ...g, from: store.reward?.name || '' }, id);
  const q = p.pending ||= { xp: 0, credits: 0, items: [] };
  q.xp += g.xp || 0; q.credits += g.credits || 0; q.items.push(...(g.items || []));
}
function liveSentNote(pids) {
  const linked = pids.map(P).filter(p => p && p.srcId); if (!linked.length) return '';
  const on = linked.filter(p => liveOn() && connOfPlayer(p.id)).length; const off = linked.length - on;
  return (on ? ` · sent to ${on} tracker${on === 1 ? '' : 's'}` : '') + (off ? ` · ${off} will get it when they rejoin` : '');
}
function liveShare(kind, title, html) {
  if (!liveOn()) return toast('Host a game first');
  const s = { kind, title, html, at: Date.now() }; store.live.lastShare = s; save();
  Net.send({ t: 'share', s }); const n = [...LIVE.clients.values()].filter(c => c.pid).length;
  toast(`Shared “${title}” with ${n} player${n === 1 ? '' : 's'}`);
}
function shareShopHtml(s) {
  const rows = [...s.items].sort((a, b) => (a.name || D.items[a.id]?.n || '').localeCompare(b.name || D.items[b.id]?.n || ''));
  return `<p class="muted">${esc([s.kind, s.owner && 'Run by ' + s.owner, s.location].filter(Boolean).join(' · '))}</p>${s.notes ? `<p>${esc(s.notes)}</p>` : ''}
    ${rows.map(x => { const it = D.items[x.id]; return `<details class="card"><summary><span class="t">${esc(it ? it.n : x.name)}</span>${it ? `<span class="tag" style="color:${RAR_COLOR[it.r]};border-color:${RAR_COLOR[it.r]}">${cap(it.r)}</span><span class="muted small">${esc(ITEM_CAT[it.c] || it.c)}</span>` : ''}<span class="spacer"></span><b class="credits">${fmtN(x.price)} cr</b><span class="muted small">× ${x.qty}</span></summary><div class="body">${it?.d || '<p class="muted">No description.</p>'}</div></details>`; }).join('') || '<p class="muted">The shelves are empty.</p>'}`;
}
const NPC_SHARE = [['species', 'Species'], ['alignment', 'Alignment'], ['role', 'Role'], ['faction', 'Faction'], ['location', 'Location'], ['age', 'Age'], ['appearance', 'Appearance'], ['personality', 'Personality'], ['backstory', 'Backstory'], ['motive', 'Goals & motives']];
function shareNpcModal(nid) {
  const n = store.npcs.find(x => x.id === nid); const def = ['species', 'alignment', 'role', 'faction', 'location', 'appearance', 'personality'];
  modal(`<h2>Share ${esc(n.name)}</h2><p class="muted small">Pick what your players get to see. Secrets and your notes are never sent.</p>
    <div class="row">${NPC_SHARE.filter(([k]) => n[k]).map(([k, l]) => `<label class="small"><input type="checkbox" class="npcsh" value="${k}" ${def.includes(k) ? 'checked' : ''}> ${l}</label>`).join('') || '<span class="muted small">Only the name is filled in.</span>'}
    ${n.mid && M(n.mid) ? '<label class="small"><input type="checkbox" class="npcsh" value="_stats"> Stat block</label>' : ''}${(n.powers || []).length ? '<label class="small"><input type="checkbox" class="npcsh" value="_powers"> Powers</label>' : ''}</div>
    <div class="row" style="margin-top:12px"><span class="spacer"></span><button class="primary" data-act="sharenpcgo" data-id="${nid}">📤 Share</button></div>`);
}
function shareNpcHtml(n, keys) {
  return `<div class="npcgrid">${NPC_SHARE.filter(([k]) => keys.includes(k) && n[k] && !['appearance', 'personality', 'backstory', 'motive'].includes(k)).map(([k, l]) => `<div><span class="small muted">${l}</span><div>${esc(n[k])}</div></div>`).join('')}</div>
    ${NPC_SHARE.filter(([k]) => keys.includes(k) && n[k] && ['appearance', 'personality', 'backstory', 'motive'].includes(k)).map(([k, l]) => `<h3>${l}</h3><p style="white-space:pre-wrap">${esc(n[k])}</p>`).join('')}
    ${keys.includes('_powers') ? `<h3>Powers</h3>${n.powers.map(pid => D.powers[pid]).filter(Boolean).map(p => `<details class="card"><summary><span class="t">${esc(p.n)}</span><span class="tag">${p.l ? 'Level ' + p.l : 'At-will'}</span></summary><div class="body">${p.d}</div></details>`).join('')}` : ''}
    ${keys.includes('_stats') && M(n.mid) ? statBlock(M(n.mid)) : ''}`;
}
function shareLibHtml(k, id) {
  if (k === 'bestiary') return statBlock({ id, ...M(id) });
  if (k === 'items') { const i = D.items[id]; return `<p><span class="tag" style="color:${RAR_COLOR[i.r]};border-color:${RAR_COLOR[i.r]}">${cap(i.r)}</span><span class="muted small">${esc(ITEM_CAT[i.c] || i.c)}${i.cost ? ' · ' + fmtN(i.cost) + ' cr' : ''}${i.wt ? ' · ' + i.wt + ' lb' : ''}</span></p>${i.d || ''}`; }
  if (k === 'powers') { const p = D.powers[id]; return `<p class="small muted">${cap(p.k)} power · ${p.l ? 'Level ' + p.l : 'At-will'}${p.at ? ' · ' + esc(p.at) : ''}${p.rg ? ' · Range ' + esc(p.rg) : ''}${p.du ? ' · ' + esc(p.du) : ''}${p.conc ? ' · Concentration' : ''}</p>${p.d}`; }
  if (k === 'species') return D.species[id].d;
  if (k === 'conditions') return D.conditions[id].d;
  return '';
}
const SHARE_KIND = { bestiary: 'Creature', items: 'Item', powers: 'Power', species: 'Species', conditions: 'Condition' };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return; const k = a.dataset.act, d = a.dataset;
  if (k === 'shareshop') { const s = store.shops.find(x => x.id === d.id); liveShare('Shop', s.name, shareShopHtml(s)); }
  else if (k === 'sharenpc') shareNpcModal(d.id);
  else if (k === 'sharenpcgo') { const n = store.npcs.find(x => x.id === d.id); const keys = $$('.npcsh').filter(x => x.checked).map(x => x.value); liveShare('NPC', n.name, shareNpcHtml(n, keys)); closeModal(); }
  else if (k === 'sharelib') { const src = { bestiary: D.monsters, items: D.items, powers: D.powers, species: D.species, conditions: D.conditions }[d.k][d.id]; liveShare(SHARE_KIND[d.k], src.n, shareLibHtml(d.k, d.id)); }
});
