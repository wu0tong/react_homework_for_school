/**
 * components/Header/index.jsx
 * 页眉：站点名、主导航（首页 / 归档 / 写文章 / 我的）、主题切换、登录状态
 *   - 未登录：右上角显示“登录 / 注册”
 *   - 已登录：右上角显示“欢迎，用户名”与账号菜单（个人主页 / 退出登录）
 *   - 移动端折叠为抽屉菜单
 */
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  Space,
  Switch,
  Tooltip,
} from 'antd';
import {
  LogoutOutlined,
  MenuOutlined,
  MoonOutlined,
  SunOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useUser } from '../../contexts/UserContext';
import { useTheme } from '../../contexts/ThemeContext';
import './index.css';

const { Header: AntHeader } = Layout;

const navItems = [
  { key: '/', label: '首页' },
  { key: '/archive', label: '归档' },
  { key: '/write', label: '写文章' },
  { key: '/about', label: '我的' },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useUser();
  const { isDark, toggleTheme } = useTheme();
  const screens = Grid.useBreakpoint();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isMobile = !screens.md;

  // 当前选中菜单：文章详情页高亮“首页”
  const activeKey = navItems.some((item) => item.key === location.pathname)
    ? location.pathname
    : location.pathname.startsWith('/post/')
      ? '/'
      : '';

  const go = (path) => {
    setDrawerOpen(false);
    navigate(path);
  };

  const userMenuItems = [
    { key: '/about', icon: <UserOutlined />, label: '个人主页' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      logout();
      navigate('/auth');
    } else {
      navigate(key);
    }
  };

  const themeSwitch = (
    <Tooltip title={isDark ? '切换到浅色模式' : '切换到暗色模式'}>
      <span className="theme-switch">
        <Switch
          size="small"
          checked={isDark}
          onChange={toggleTheme}
          checkedChildren={<MoonOutlined />}
          unCheckedChildren={<SunOutlined />}
          aria-label="切换暗色主题"
        />
      </span>
    </Tooltip>
  );

  const avatarLetter = (user?.username || '?').charAt(0).toUpperCase();

  return (
    <AntHeader className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand" onClick={() => setDrawerOpen(false)}>
          我的博客
        </Link>

        {!isMobile && (
          <Menu
            mode="horizontal"
            theme="dark"
            items={navItems}
            selectedKeys={activeKey ? [activeKey] : []}
            onClick={({ key }) => go(key)}
            className="header-menu"
          />
        )}

        <Space size={12} className="header-actions">
          {!isMobile && themeSwitch}
          {user ? (
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <button type="button" className="user-chip">
                <Avatar size={28} style={{ background: '#1677ff', flexShrink: 0 }}>
                  {avatarLetter}
                </Avatar>
                <span className="user-chip-name">欢迎，{user.username}</span>
              </button>
            </Dropdown>
          ) : (
            <Button type="text" className="header-login" onClick={() => navigate('/auth')}>
              登录 / 注册
            </Button>
          )}
          {isMobile && (
            <Button
              type="text"
              className="header-menu-btn"
              icon={<MenuOutlined />}
              aria-label="打开导航菜单"
              onClick={() => setDrawerOpen(true)}
            />
          )}
        </Space>
      </div>

      <Drawer
        title="我的博客"
        placement="right"
        width={260}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="drawer-theme">
          <span>暗色主题</span>
          {themeSwitch}
        </div>
        <Menu
          mode="vertical"
          items={navItems}
          selectedKeys={activeKey ? [activeKey] : []}
          onClick={({ key }) => go(key)}
          style={{ borderInlineEnd: 'none' }}
        />
        {user ? (
          <div className="drawer-user">
            <div className="drawer-user-name">欢迎，{user.username}</div>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button
                block
                icon={<UserOutlined />}
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/about');
                }}
              >
                个人主页
              </Button>
              <Button
                block
                danger
                icon={<LogoutOutlined />}
                onClick={() => {
                  logout();
                  setDrawerOpen(false);
                  navigate('/auth');
                }}
              >
                退出登录
              </Button>
            </Space>
          </div>
        ) : (
          <Button
            block
            type="primary"
            onClick={() => {
              setDrawerOpen(false);
              navigate('/auth');
            }}
          >
            登录 / 注册
          </Button>
        )}
      </Drawer>
    </AntHeader>
  );
}
