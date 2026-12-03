// Místní server pro rozhraní: stejné adresy jako v Android verzi (/www, /catalog-remote, /proxy).
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };
const MAX = 8 * 1024 * 1024;
function fetchText(url, hops, cb) {
  if (!/^https:\/\//.test(url || '') || hops > 5) return cb(new Error('bad url'));
  https.get(url, { timeout: 20000, headers: { 'User-Agent': 'VolneKino/1.0' } }, r => {
    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return fetchText(new URL(r.headers.location, url).href, hops + 1, cb); }
    if (r.statusCode !== 200) { r.resume(); return cb(new Error('http ' + r.statusCode)); }
    const chunks = []; let n = 0;
    r.on('data', c => { n += c.length; if (n > MAX) r.destroy(new Error('too big')); else chunks.push(c); });
    r.on('end', () => cb(null, Buffer.concat(chunks))); r.on('error', cb);
  }).on('error', cb).on('timeout', function () { this.destroy(new Error('timeout')); });
}
exports.start = function (www, port, getCatalogUrl) {
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://127.0.0.1');
    const fail = () => { s.writeHead(404); s.end(); };
    const remote = (url, type) => fetchText(url, 0, (e, buf) => e ? fail() : (s.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }), s.end(buf)));
    if (u.pathname === '/catalog-remote') return remote(getCatalogUrl(), 'application/json');
    if (u.pathname === '/proxy') return remote(u.searchParams.get('u'), 'text/plain');
    if (u.pathname.startsWith('/www/')) {
      const f = path.normalize(path.join(www, decodeURIComponent(u.pathname.slice(5))));
      if (!f.startsWith(www)) return fail();
      return fs.readFile(f, (e, buf) => e ? fail() : (s.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }), s.end(buf)));
    }
    fail();
  });
  return new Promise((res, rej) => { srv.on('error', rej); srv.listen(port, '127.0.0.1', () => res(srv)); });
};
