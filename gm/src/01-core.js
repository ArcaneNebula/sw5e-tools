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
