/* Shared by both trackers: offline install, "what's new" note and backup reminder.
   Each app sets window.SITE = { key, version, notes: [...], exportBtn } before loading this file. */
(function () {
  const S = window.SITE || {}; const K = 'site:' + (S.key || 'app');
  const get = k => { try { return localStorage.getItem(K + ':' + k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(K + ':' + k, v); } catch (e) { } };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });

  function banner(html, onClose, btn) {
    const b = document.createElement('div'); b.className = 'sitebanner';
    b.innerHTML = `<div class="sb-t">${html}</div>${btn ? `<button class="small primary sb-go">${btn[0]}</button>` : ''}<button class="small sb-x" aria-label="Dismiss">✕</button>`;
    b.querySelector('.sb-x').onclick = () => { b.remove(); onClose && onClose(); };
    if (btn) b.querySelector('.sb-go').onclick = () => { b.remove(); btn[1](); };
    document.body.insertBefore(b, document.body.firstChild);
  }
  const st = document.createElement('style');
  st.textContent = `.sitebanner{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 14px;background:#1c2433;border-bottom:1px solid var(--accent,#ffd23f);color:var(--text,#e6ebf3);font-size:14px}
    .sitebanner .sb-t{flex:1;min-width:200px}.sitebanner ul{margin:4px 0 0 18px;padding:0}.sitebanner b{color:var(--accent,#ffd23f)}`;
  document.head.appendChild(st);

  // What's new: shown once per version, not on someone's very first visit.
  const seen = get('seen');
  if (!seen) set('seen', S.version || '');
  else if (S.version && seen !== S.version) {
    const notes = (S.notes || []).filter(n => n.v > seen).flatMap(n => n.items);
    banner(`<b>Updated.</b> What's new:<ul>${(notes.length ? notes : ['Small fixes']).map(x => `<li>${x}</li>`).join('')}</ul>`, () => set('seen', S.version));
  }

  // Backup reminder every 14 days when there is saved data.
  const hasData = () => { try { return !!localStorage.getItem(S.dataKey); } catch (e) { return false; } };
  document.addEventListener('click', e => { if (e.target.closest(S.exportBtn || '#btnExport')) set('backup', Date.now()); }, true);
  const last = +get('backup') || +get('snooze') || 0;
  if (!last && hasData()) set('snooze', Date.now());
  else if (hasData() && Date.now() - last > 14 * 864e5) {
    banner('Your data only lives in this browser. It has been a while since your last backup.', () => set('snooze', Date.now()), ['Export a backup', () => { set('snooze', Date.now()); document.querySelector(S.exportBtn || '#btnExport')?.click(); }]);
  }
})();
