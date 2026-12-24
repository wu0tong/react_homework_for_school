/**
 * tools/mock-server.mjs
 * ------------------------------------------------------------------
 * 本地 mockAPI 模拟服务器（仅用于本地开发 / 自动化验收，不参与线上构建）。
 * 启动：npm run mock          （默认 http://localhost:4010）
 * 在 .env.local 中写入 VITE_API_BASE_URL=http://localhost:4010 即可对接。
 * 支持：GET/POST /posts、GET/PUT/DELETE /posts/:id，以及 /users 的同名接口。
 */
import http from 'node:http';
import { mockPosts, mockUsers } from '../src/api/mockData.js';

const PORT = Number(process.env.MOCK_PORT || 4010);

const db = {
  posts: JSON.parse(JSON.stringify(mockPosts)),
  users: JSON.parse(JSON.stringify(mockUsers)),
};

function nextId(list) {
  const max = list.reduce((acc, item) => {
    const n = Number(item.id);
    return Number.isFinite(n) ? Math.max(acc, n) : acc;
  }, 0);
  return String(max + 1);
}

function send(res, status, data) {
  const body = data === undefined ? '' : JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 5 * 1024 * 1024) reject(new Error('请求体过大'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('请求体不是合法 JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const parts = url.pathname.split('/').filter(Boolean);
  const [collection, id] = parts;
  console.log(`${req.method} ${url.pathname}`);

  if (!['posts', 'users'].includes(collection)) {
    return send(res, 404, { error: 'Not found' });
  }
  const list = db[collection];

  try {
    if (req.method === 'GET') {
      if (id) {
        const found = list.find((item) => String(item.id) === id);
        return found ? send(res, 200, found) : send(res, 404, { error: 'Not found' });
      }
      return send(res, 200, list);
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const created = { ...body, id: body.id != null ? String(body.id) : nextId(list) };
      list.unshift(created);
      return send(res, 201, created);
    }

    if (req.method === 'PUT') {
      if (!id) return send(res, 400, { error: '缺少 id' });
      const body = await readBody(req);
      const index = list.findIndex((item) => String(item.id) === id);
      if (index === -1) return send(res, 404, { error: 'Not found' });
      list[index] = { ...body, id };
      return send(res, 200, list[index]);
    }

    if (req.method === 'DELETE') {
      if (!id) return send(res, 400, { error: '缺少 id' });
      const index = list.findIndex((item) => String(item.id) === id);
      if (index === -1) return send(res, 404, { error: 'Not found' });
      const [removed] = list.splice(index, 1);
      return send(res, 200, removed);
    }

    return send(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return send(res, 400, { error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`[mock-server] 已启动：http://localhost:${PORT}`);
  console.log(`[mock-server] 文章 ${db.posts.length} 篇，用户 ${db.users.length} 个`);
});
