// 本地 fixture 服务：把仓库内 api/ 下的静态 JSON 以 /api 前缀暴露，供开发者工具离线联调。
// 用法：node tools/serve-api.mjs（默认 127.0.0.1:4173），构建时注入 __API_BASE__ = http://127.0.0.1:4173
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd(), 'api');
const port = Number(process.env.PORT || 4173);

function send(res, status, body, type) {
  res.writeHead(status, { 'content-type': type || 'application/json; charset=utf-8', 'access-control-allow-origin': '*' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  const rel = url.replace(/^\/api\//, '').replace(/\/+$/, '');
  if (rel === 'mini/home-error') return send(res, 404, JSON.stringify({ error: 'fixture 404' }));
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    return send(res, 404, JSON.stringify({ error: 'not found' }));
  }
  return send(res, 200, fs.readFileSync(file, 'utf8'));
});

server.listen(port, '127.0.0.1', () => {
  console.log('fixture api on http://127.0.0.1:' + port + '/api/mini/home');
});