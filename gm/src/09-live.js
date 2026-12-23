
/* ---------------- LIVE GAME (GM hosts, players join) ---------------- */
store.live ||= { code: '', on: false, secret: false, showHp: false };
store.tableLog ||= [];
const LIVE = { clients: new Map(), status: 'off', detail: '', stTimer: null, pendingRender: false };
const liveOn = () => !!window.Net && Net.role === 'host';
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
