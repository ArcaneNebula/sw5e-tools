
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
