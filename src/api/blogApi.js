/**
 * src/api/blogApi.js
 * ------------------------------------------------------------------
 * 博客系统数据接口层（mockAPI）。
 *
 * 接口根地址通过环境变量 VITE_API_BASE_URL 配置（见 .env.example）：
 *   VITE_API_BASE_URL=https://你的项目ID.mockapi.io        （末尾不要加 /）
 * 接口总览：
 *   GET    /posts        读取全部文章       fetchPosts()
 *   POST   /posts        新增一篇文章       createPost(post)
 *   PUT    /posts/:id    更新一篇文章       updatePost(id, post)
 *   DELETE /posts/:id    删除一篇文章       deletePost(id)
 *   GET    /users        读取全部用户       fetchUsers()
 *   POST   /users        注册新用户         createUser(user)
 *   PUT    /users/:id    更新用户资料       updateUser(id, user)
 *
 * 容错：如果未配置 VITE_API_BASE_URL，或发生网络错误（不是 HTTP 4xx/5xx），
 * 自动切换到 offlineStore 的本地演示数据，并把 offlineMode 置为 true，
 * 页面顶部会显示“离线演示模式”提示，避免把本地数据误认为云端数据。
 */
import {
  offlineListPosts,
  offlineCreatePost,
  offlineUpdatePost,
  offlineDeletePost,
  offlineListUsers,
  offlineCreateUser,
  offlineUpdateUser,
} from './offlineStore';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim();

/** mockAPI 项目根地址（不带末尾斜杠）；未配置时为空字符串 */
export const API_BASE_URL = rawBase ? rawBase.replace(/\/+$/, '') : '';

/** 是否已配置接口地址 */
export const isApiConfigured = Boolean(API_BASE_URL);

/** 最近一次请求是否走了离线演示数据 */
let offlineMode = false;
export function isOffline() {
  return offlineMode;
}

/** 内部通用请求函数：拼接路径、发送 fetch、检查状态并解析 JSON */
async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = new Error(`接口请求失败: ${res.status} ${res.statusText}`);
    error.isHttpError = true;
    error.status = res.status;
    throw error;
  }
  // 204 等空响应不调用 res.json()
  if (res.status === 204) return null;
  return res.json();
}

/**
 * 包装一次请求：HTTP 错误原样抛出；未配置地址或网络错误时退回离线演示数据
 */
function withFallback(cloudCall, offlineCall, label) {
  return async (...args) => {
    if (!API_BASE_URL) {
      offlineMode = true;
      return offlineCall(...args);
    }
    try {
      const data = await cloudCall(...args);
      offlineMode = false;
      return data;
    } catch (error) {
      if (error && error.isHttpError) throw error;
      offlineMode = true;
      console.warn(`[blogApi] ${label} 请求失败，已切换到本地离线演示数据：`, error);
      return offlineCall(...args);
    }
  };
}

/** 读取文章数组 */
export const fetchPosts = withFallback(
  () => request('/posts'),
  () => offlineListPosts(),
  'fetchPosts'
);

/** 新增文章：传入单个文章对象，返回带云端 id 的新记录 */
export const createPost = withFallback(
  (post) =>
    request('/posts', {
      method: 'POST',
      body: JSON.stringify(post),
    }),
  (post) => offlineCreatePost(post),
  'createPost'
);

/** 更新文章：PUT /posts/:id */
export const updatePost = withFallback(
  (id, post) =>
    request(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    }),
  (id, post) => offlineUpdatePost(id, post),
  'updatePost'
);

/** 删除文章：DELETE /posts/:id */
export const deletePost = withFallback(
  (id) =>
    request(`/posts/${id}`, {
      method: 'DELETE',
    }),
  (id) => offlineDeletePost(id),
  'deletePost'
);

/** 读取用户数组 */
export const fetchUsers = withFallback(
  () => request('/users'),
  () => offlineListUsers(),
  'fetchUsers'
);

/** 注册用户：传入 username、password、aboutInfo 等，返回新用户 */
export const createUser = withFallback(
  (user) =>
    request('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    }),
  (user) => offlineCreateUser(user),
  'createUser'
);

/** 更新用户资料：PUT /users/:实际id */
export const updateUser = withFallback(
  (id, user) =>
    request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(user),
    }),
  (id, user) => offlineUpdateUser(id, user),
  'updateUser'
);
