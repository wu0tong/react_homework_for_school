/**
 * src/contexts/UserContext.jsx
 * 使用 React Context API 管理当前登录用户：
 *   - 登录 / 注册 / 退出 / 更新个人资料
 *   - localStorage 持久化（刷新页面后仍保持登录状态）
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { fetchUsers, createUser, updateUser } from '../api/blogApi';
import { defaultAboutInfoTemplate } from '../api/mockData';
import { normalizeUser } from '../utils/helpers';

const STORAGE_KEY = 'my-blog-current-user';
const UserContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.username ? normalizeUser(parsed) : null;
  } catch (error) {
    console.warn('[UserContext] 本地登录状态解析失败，已忽略', error);
    return null;
  }
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  /** 写入状态并同步 localStorage */
  const persistUser = useCallback((nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.warn('[UserContext] 保存登录状态失败', error);
    }
  }, []);

  /** 登录：在 mockAPI /users 中按用户名和密码匹配用户 */
  const login = useCallback(
    async (username, password) => {
      const users = await fetchUsers();
      const found = (users || []).find(
        (item) => item.username === username && item.password === password
      );
      if (!found) {
        throw new Error('用户名或密码错误');
      }
      const normalized = normalizeUser(found);
      persistUser(normalized);
      return normalized;
    },
    [persistUser]
  );

  /** 注册：检查用户名是否已存在，创建后自动登录 */
  const register = useCallback(
    async ({ username, password }) => {
      const users = await fetchUsers();
      const exists = (users || []).some((item) => item.username === username);
      if (exists) {
        throw new Error('该用户名已被注册，请更换一个用户名');
      }
      const aboutInfo = {
        ...defaultAboutInfoTemplate,
        name: username,
      };
      const created = await createUser({ username, password, aboutInfo });
      const normalized = normalizeUser({ ...created, username, aboutInfo });
      persistUser(normalized);
      return normalized;
    },
    [persistUser]
  );

  /** 退出登录 */
  const logout = useCallback(() => {
    persistUser(null);
  }, [persistUser]);

  /** 更新个人资料：PUT /users/:id */
  const updateProfile = useCallback(
    async (aboutInfo) => {
      if (!user) throw new Error('请先登录');
      const merged = { ...defaultAboutInfoTemplate, ...(user.aboutInfo || {}), ...aboutInfo };
      const payload = {
        username: user.username,
        password: user.password,
        aboutInfo: merged,
      };
      const updated = await updateUser(user.id, payload);
      const nextUser = normalizeUser({
        ...user,
        ...(updated || {}),
        aboutInfo: (updated && updated.aboutInfo) || merged,
      });
      persistUser(nextUser);
      return nextUser;
    },
    [user, persistUser]
  );

  const value = useMemo(
    () => ({ user, login, register, logout, updateProfile }),
    [user, login, register, logout, updateProfile]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser 必须在 UserProvider 内部使用');
  return ctx;
}
