/**
 * src/contexts/ThemeContext.jsx
 * 暗色 / 浅色主题状态管理，选择结果保存在 localStorage
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'my-blog-theme';
const ThemeContext = createContext(null);

function loadTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // 忽略读取失败
  }
  // 默认使用浅色主题（与《博客项目功能演示》一致）；用户切换后记住选择
  return 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(loadTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // 忽略写入失败
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme: () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme 必须在 ThemeProvider 内部使用');
  return ctx;
}
