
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
