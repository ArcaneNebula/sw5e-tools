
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
