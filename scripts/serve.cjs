const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../dist');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403); res.end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
let port = Number(process.env.PORT || 4173);
let attempts = 0;
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && attempts < 20) {
    console.log(`Port ${port} is in use; trying ${port + 1}...`);
    port += 1;
    attempts += 1;
    server.listen(port, '127.0.0.1');
    return;
  }
  console.error(`Could not start PEAR preview: ${error.message}`);
  process.exitCode = 1;
});
server.on('listening', () => {
  console.log('PEAR prototype: http://127.0.0.1:' + server.address().port);
});
server.listen(port, '127.0.0.1');
