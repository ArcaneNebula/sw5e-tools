/* Live game link between the GM tracker (host) and player trackers (guests).
   Peer-to-peer over WebRTC with PeerJS; the free PeerJS cloud server only introduces the apps.
   Messages are plain JSON objects with a `t` (type) field. */
(function () {
  const SELF = (document.currentScript && document.currentScript.src) || '';
  const PREFIX = 'sw5e-tools-gm-';
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let peer = null, role = null, code = null, conns = new Map(), hostConn = null, H = {}, retry = null, closing = false, status = 'off';

  function opts() {
    // ?peer=host:port lets tests point at a local PeerServer.
    const m = /[?&]peer=([^&:]+):(\d+)/.exec(location.search);
    return m ? { host: m[1], port: +m[2], path: '/', secure: false, debug: 0 } : { debug: 0 };
  }
  function setStatus(s, detail) { status = s; H.onStatus && H.onStatus(s, detail); }
  let loading = null;
  function load() {
    if (window.Peer) return Promise.resolve();
    return loading ||= new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = /\/net\.js(\?|$)/.test(SELF) ? SELF.replace(/net\.js.*$/, 'vendor/peerjs.min.js') : '../vendor/peerjs.min.js';
      s.onload = () => window.Peer ? res() : (loading = null, rej(new Error('Could not load the connection library'))); s.onerror = () => { loading = null; rej(new Error('Could not load the connection library')); };
      document.head.appendChild(s);
    });
  }
  const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  const clean = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

  function wire(conn, onOpen) {
    conn.on('open', () => onOpen && onOpen());
    conn.on('data', d => { let m = d; if (typeof d === 'string') { try { m = JSON.parse(d); } catch (e) { return; } } H.onData && H.onData(m, conn.peer); });
    conn.on('close', () => drop(conn));
    conn.on('error', () => drop(conn));
  }
  function drop(conn) {
    if (role === 'host') { if (conns.delete(conn.peer)) H.onLeave && H.onLeave(conn.peer); }
    else if (conn === hostConn) { hostConn = null; if (!closing) { setStatus('reconnecting'); scheduleRejoin(); } }
  }
  function scheduleRejoin() { clearTimeout(retry); retry = setTimeout(() => { if (!closing && role === 'guest') connectToHost(); }, 3000); }
  function connectToHost() {
    if (!peer || peer.destroyed) return start('guest', code, H);
    if (peer.disconnected) { try { peer.reconnect(); } catch (e) { } }
    const c = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
    hostConn = c;
    const t = setTimeout(() => { if (c === hostConn && !c.open) { try { c.close(); } catch (e) { } hostConn = null; setStatus('reconnecting', 'No GM found with that code yet'); scheduleRejoin(); } }, 8000);
    wire(c, () => { clearTimeout(t); setStatus('on'); H.onOpen && H.onOpen(); });
  }

  async function start(r, c, handlers) {
    closing = false; role = r; H = handlers || {}; code = clean(c) || (r === 'host' ? newCode() : '');
    if (!code) throw new Error('No code');
    setStatus('connecting');
    try { await load(); } catch (e) { setStatus('error', e.message); return; }
    if (peer) { try { peer.destroy(); } catch (e) { } }
    peer = r === 'host' ? new Peer(PREFIX + code, opts()) : new Peer(opts());
    peer.on('open', () => {
      if (r === 'host') { setStatus('on'); H.onOpen && H.onOpen(code); }
      else connectToHost();
    });
    peer.on('connection', conn => {
      if (role !== 'host') return conn.close();
      wire(conn, () => { conns.set(conn.peer, conn); H.onJoin && H.onJoin(conn.peer); });
    });
    peer.on('disconnected', () => { if (!closing) { setStatus('reconnecting'); setTimeout(() => { try { peer && !peer.destroyed && peer.reconnect(); } catch (e) { } }, 2000); } });
    peer.on('error', err => {
      const t = err && err.type;
      if (r === 'host' && t === 'unavailable-id') { setStatus('reconnecting', 'Reclaiming the room code…'); setTimeout(() => !closing && start('host', code, H), 4000); return; }
      if (r === 'guest' && t === 'peer-unavailable') { setStatus('reconnecting', 'No GM found with that code yet'); hostConn = null; scheduleRejoin(); return; }
      if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') { setStatus('reconnecting', 'Connection to the matchmaking server dropped'); setTimeout(() => !closing && start(r, code, H), 5000); return; }
      setStatus('error', (err && err.message) || String(err));
    });
    return code;
  }
  window.Net = {
    host: (c, h) => start('host', c, h),
    join: (c, h) => start('guest', c, h),
    send(msg, to) {
      if (role === 'host') { for (const [id, c] of conns) if ((!to || id === to) && c.open) try { c.send(msg); } catch (e) { } }
      else if (hostConn && hostConn.open) try { hostConn.send(msg); } catch (e) { }
    },
    broadcast(msg, except) { if (role === 'host') for (const [id, c] of conns) if (id !== except && c.open) try { c.send(msg); } catch (e) { } },
    close() { closing = true; clearTimeout(retry); try { peer && peer.destroy(); } catch (e) { } peer = null; conns.clear(); hostConn = null; role = null; setStatus('off'); },
    get status() { return status; }, get code() { return code; }, get role() { return role; }, get peers() { return [...conns.keys()]; },
    supported: () => typeof RTCPeerConnection !== 'undefined',
  };
})();
