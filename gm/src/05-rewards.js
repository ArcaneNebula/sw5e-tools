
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
