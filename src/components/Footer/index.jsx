/**
 * components/Footer/index.jsx
 * 页脚：版权信息、社交图标与技术栈说明
 */
import { Layout, Space } from 'antd';
import { GithubOutlined, QqOutlined, WechatOutlined } from '@ant-design/icons';
import './index.css';

const { Footer: AntFooter } = Layout;

export default function Footer() {
  return (
    <AntFooter className="site-footer">
      <div className="footer-inner">
        <div className="footer-copy">© 2026 我的博客. All Rights Reserved.</div>
        <Space size={18} className="footer-icons">
          <a href="#github" aria-label="GitHub" onClick={(e) => e.preventDefault()}>
            <GithubOutlined />
          </a>
          <a href="#wechat" aria-label="微信" onClick={(e) => e.preventDefault()}>
            <WechatOutlined />
          </a>
          <a href="#qq" aria-label="QQ" onClick={(e) => e.preventDefault()}>
            <QqOutlined />
          </a>
        </Space>
        <div className="footer-powered">Proudly powered by React &amp; Ant Design</div>
      </div>
    </AntFooter>
  );
}
