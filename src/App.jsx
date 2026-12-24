/**
 * src/App.jsx
 * 根组件：主题（浅色/暗色）→ Ant Design 全局配置 → 全局状态 → 路由 → 布局
 */
import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { App as AntdApp, ConfigProvider, Layout, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

import Header from './components/Header';
import Footer from './components/Footer';
import PrivateRoute from './components/PrivateRoute';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { UserProvider } from './contexts/UserContext';
import { PostsProvider } from './contexts/PostsContext';

import Home from './pages/Home';
import Auth from './pages/Auth';
import PostDetail from './pages/PostDetail';
import WritePost from './pages/WritePost';
import Archive from './pages/Archive';
import About from './pages/About';
import NotFound from './pages/NotFound';
import './App.css';

dayjs.locale('zh-cn');

const { Content } = Layout;

/** 路由切换时回到页面顶部 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

/** 路由表：需要登录的页面统一用 PrivateRoute 包裹（未登录重定向到 /auth 并记录来源） */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        }
      />
      <Route
        path="/post/:id"
        element={
          <PrivateRoute>
            <PostDetail />
          </PrivateRoute>
        }
      />
      <Route
        path="/write"
        element={
          <PrivateRoute>
            <WritePost />
          </PrivateRoute>
        }
      />
      <Route
        path="/write/:id"
        element={
          <PrivateRoute>
            <WritePost />
          </PrivateRoute>
        }
      />
      <Route
        path="/archive"
        element={
          <PrivateRoute>
            <Archive />
          </PrivateRoute>
        }
      />
      {/* “我的”页面：需要登录才能访问，未登录重定向到 /auth 并记录来源 */}
      <Route
        path="/about"
        element={
          <PrivateRoute>
            <About />
          </PrivateRoute>
        }
      />
      {/* 其余所有未匹配的路径统一显示 404 页面（未登录也可直接看到） */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

/** 页面整体布局：页眉 - 内容区 - 页脚 */
function AppLayout() {
  return (
    <Layout className="app-layout">
      <ScrollToTop />
      <Header />
      <Content className="app-content">
        <div className="app-content-inner">
          <AppRoutes />
        </div>
      </Content>
      <Footer />
    </Layout>
  );
}

/** 读取主题状态，配置 Ant Design 的主题算法与中文语言包 */
function ThemedApp() {
  const { isDark } = useTheme();

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 10,
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif",
        },
      }}
    >
      <AntdApp>
        <UserProvider>
          <PostsProvider>
            <BrowserRouter>
              <AppLayout />
            </BrowserRouter>
          </PostsProvider>
        </UserProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  );
}
