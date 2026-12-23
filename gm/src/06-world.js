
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
