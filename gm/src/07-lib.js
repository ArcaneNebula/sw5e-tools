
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

