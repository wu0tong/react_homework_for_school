/**
 * src/utils/helpers.js
 * 通用工具函数：时间格式化、文章排序、归档分组、权限判断、用户信息补全
 */
import { defaultAboutInfoTemplate } from '../api/mockData';

const pad = (num) => String(num).padStart(2, '0');

/** 把 Date 格式化为 YYYY-MM-DD HH:mm:ss（本地时间，与 mockAPI 约定的 date 格式一致） */
export function formatDateTime(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** 文章按日期倒序排序（date 为 "YYYY-MM-DD HH:mm:ss" 字符串，可直接比较） */
export function sortPostsByDate(posts, order = 'desc') {
  const list = [...(posts || [])];
  list.sort((a, b) => {
    const result = (b.date || '').localeCompare(a.date || '');
    return order === 'asc' ? -result : result;
  });
  return list;
}

/** 把 "YYYY-MM-DD HH:mm:ss" 拆成 { year, month, day, time } */
export function parsePostDate(dateStr) {
  const text = String(dateStr || '');
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!m) return { year: '未知', month: '00', day: '00', time: '' };
  return { year: m[1], month: m[2], day: m[3], time: `${m[4]}:${m[5]}` };
}

/** 按“年 → 月”分组，返回 [{ year, count, months: [{ month, label, posts }] }] */
export function groupPostsByYearMonth(posts) {
  const yearMap = new Map();
  sortPostsByDate(posts).forEach((post) => {
    const { year, month } = parsePostDate(post.date);
    if (!yearMap.has(year)) yearMap.set(year, new Map());
    const monthMap = yearMap.get(year);
    if (!monthMap.has(month)) monthMap.set(month, []);
    monthMap.get(month).push(post);
  });
  return Array.from(yearMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, monthMap]) => {
      const months = Array.from(monthMap.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, monthPosts]) => ({
          month,
          label: `${Number(month)} 月`,
          posts: monthPosts,
        }));
      return {
        year,
        count: months.reduce((sum, item) => sum + item.posts.length, 0),
        months,
      };
    });
}

/** 用户信息补全：缺失字段用默认模板补齐，并计算角色（teacher 为管理员） */
export function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id != null ? String(raw.id) : '',
    username: raw.username || '',
    aboutInfo: { ...defaultAboutInfoTemplate, ...(raw.aboutInfo || {}) },
    role: raw.username === 'teacher' ? 'admin' : 'user',
  };
}

/** 是否有权编辑 / 删除某篇文章：作者本人或管理员 */
export function canManagePost(post, user) {
  if (!post || !user) return false;
  if (user.role === 'admin') return true;
  return post.author === user.username;
}

/** 统计文章数据，供首页 / 归档 / 图表使用 */
export function buildPostStats(posts) {
  const list = posts || [];
  const tagCounter = new Map();
  const categoryCounter = new Map();
  const monthCounter = new Map();
  list.forEach((post) => {
    (post.tags || []).forEach((tag) => {
      tagCounter.set(tag, (tagCounter.get(tag) || 0) + 1);
    });
    const category = post.category || '未分类';
    categoryCounter.set(category, (categoryCounter.get(category) || 0) + 1);
    const { year, month } = parsePostDate(post.date);
    const key = `${year}-${month}`;
    monthCounter.set(key, (monthCounter.get(key) || 0) + 1);
  });
  const toSortedArray = (map) =>
    Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  return {
    total: list.length,
    tags: toSortedArray(tagCounter),
    categories: toSortedArray(categoryCounter),
    months: Array.from(monthCounter.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, count]) => ({ month, count })),
  };
}
