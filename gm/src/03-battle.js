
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
