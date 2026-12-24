/**
 * tools/export-seeds.mjs
 * 把 src/api/mockData.js 中的演示数据导出为 seeds/ 下的 JSON 文件，
 * 便于在 mockapi.io 的 Data 页面直接粘贴导入。
 * 运行：node tools/export-seeds.mjs 或 npm run seeds
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mockPosts, mockUsers } from '../src/api/mockData.js';

const here = dirname(fileURLToPath(import.meta.url));
const seedsDir = resolve(here, '../seeds');
mkdirSync(seedsDir, { recursive: true });

// posts：mockAPI 手工导入时 id 用字符串；云端已有数据时请先备份
const posts = mockPosts.map((post) => ({
  id: String(post.id),
  title: post.title,
  author: post.author,
  date: post.date,
  category: post.category || '未分类',
  tags: post.tags || [],
  summary: post.summary || '',
  content: post.content || '',
}));

// users：only 保留项目字段，password 为演示明文密码
const users = mockUsers.map((user) => ({
  id: String(user.id),
  username: user.username,
  password: user.password,
  aboutInfo: user.aboutInfo,
}));

const postsPath = resolve(seedsDir, 'posts.seed.json');
const usersPath = resolve(seedsDir, 'users.seed.json');
writeFileSync(postsPath, JSON.stringify(posts, null, 2), 'utf8');
writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');
console.log(`已导出 ${posts.length} 篇文章 -> ${postsPath}`);
console.log(`已导出 ${users.length} 个用户 -> ${usersPath}`);
