/**
 * src/api/offlineStore.js
 * ------------------------------------------------------------------
 * 离线演示存储：当 mockAPI 未配置或网络不可用时，用 localStorage 模拟
 * posts / users 两个“集合”，接口形态与 blogApi.js 保持一致。
 * 数据仅保存在当前浏览器，清除浏览器缓存后会恢复为初始演示数据。
 */
import { mockPosts, mockUsers, defaultAboutInfoTemplate } from './mockData';

const STORAGE_KEY = 'my-blog-offline-db';

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

/** 读取离线数据库，首次使用时写入演示数据 */
function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.posts) && Array.isArray(parsed.users)) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn('[offlineStore] 读取本地数据失败，已重置为演示数据', error);
  }
  const db = { posts: clone(mockPosts), users: clone(mockUsers) };
  saveDb(db);
  return db;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    console.warn('[offlineStore] 保存本地数据失败', error);
  }
}

function nextId(list) {
  const maxId = list.reduce((max, item) => {
    const num = Number(item.id);
    return Number.isFinite(num) ? Math.max(max, num) : max;
  }, 0);
  return String(Math.max(maxId + 1, Date.now() % 100000000));
}

export async function offlineListPosts() {
  return clone(loadDb().posts);
}

export async function offlineCreatePost(post) {
  const db = loadDb();
  const created = { ...clone(post), id: nextId(db.posts) };
  db.posts.unshift(created);
  saveDb(db);
  return clone(created);
}

export async function offlineUpdatePost(id, post) {
  const db = loadDb();
  const index = db.posts.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw new Error('要更新的文章不存在');
  const updated = { ...clone(post), id: String(id) };
  db.posts[index] = updated;
  saveDb(db);
  return clone(updated);
}

export async function offlineDeletePost(id) {
  const db = loadDb();
  const before = db.posts.length;
  db.posts = db.posts.filter((item) => String(item.id) !== String(id));
  if (db.posts.length === before) throw new Error('要删除的文章不存在');
  saveDb(db);
  return { id: String(id) };
}

export async function offlineListUsers() {
  return clone(loadDb().users);
}

export async function offlineCreateUser(user) {
  const db = loadDb();
  const created = {
    ...clone(user),
    aboutInfo: { ...clone(defaultAboutInfoTemplate), ...(user.aboutInfo || {}) },
    id: nextId(db.users),
  };
  db.users.push(created);
  saveDb(db);
  return clone(created);
}

export async function offlineUpdateUser(id, user) {
  const db = loadDb();
  const index = db.users.findIndex((item) => String(item.id) === String(id));
  if (index === -1) throw new Error('要更新的用户不存在');
  const updated = { ...db.users[index], ...clone(user), id: String(id) };
  db.users[index] = updated;
  saveDb(db);
  return clone(updated);
}
