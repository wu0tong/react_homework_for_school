/**
 * pages/NotFound/index.jsx
 * 404 页面：访问不存在的路由时显示
 */
import { useNavigate } from 'react-router-dom';
import { Button, Result, Space } from 'antd';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <Result
      status="404"
      title="404"
      subTitle="抱歉，你访问的页面不存在，可能链接已失效或输入有误。"
      extra={
        <Space>
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
          <Button onClick={() => navigate(-1)}>返回上一页</Button>
        </Space>
      }
    />
  );
}
