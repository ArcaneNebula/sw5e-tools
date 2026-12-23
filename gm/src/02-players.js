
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
