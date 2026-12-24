/**
 * pages/Auth/index.jsx
 * 用户认证页面：登录 / 注册两个标签页
 *   - 登录：校验用户名与密码是否匹配 mockAPI users 中的记录
 *   - 注册：用户名至少 3 个字符、密码至少 6 个字符、两次密码必须一致，注册成功后自动登录
 *   - 登录成功后跳回未登录时访问的原页面，否则进入首页
 */
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, App, Button, Card, Form, Input, Tabs, Typography } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useUser } from '../../contexts/UserContext';
import { isApiConfigured } from '../../api/blogApi';
import './index.css';

const { Title } = Typography;

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const { user, login, register } = useUser();
  const location = useLocation();
  const navigate = useNavigate();

  const from = location.state?.from;
  const target = from ? `${from.pathname || '/'}${from.search || ''}` : '/';

  if (user) {
    return <Navigate to={target} replace />;
  }

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(values.username.trim(), values.password);
        message.success('登录成功！');
      } else {
        await register({ username: values.username.trim(), password: values.password });
        message.success('注册成功，已自动登录！');
      }
      navigate(target, { replace: true });
    } catch (error) {
      message.error(error.message || '操作失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTabChange = (nextMode) => {
    setMode(nextMode);
    form.resetFields();
  };

  return (
    <div className="auth-page fade-in-up">
      <Card className="auth-card" styles={{ body: { padding: '32px 34px 34px' } }}>
        <Title level={3} className="auth-title">
          用户认证
        </Title>

        <Tabs
          activeKey={mode}
          onChange={handleTabChange}
          centered
          className="auth-tabs"
          items={[
            { key: 'login', label: '登录' },
            { key: 'register', label: '注册' },
          ]}
        />

        {!isApiConfigured && (
          <Alert
            style={{ marginBottom: 16 }}
            type="warning"
            showIcon
            message="尚未配置 mockAPI 接口地址，当前使用本地离线演示数据"
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark
          size="large"
          style={{ marginTop: 8 }}
        >
          <Form.Item
            name="username"
            label="用户名"
            rules={
              mode === 'login'
                ? [{ required: true, message: '请输入用户名' }]
                : [
                    { required: true, message: '请输入用户名' },
                    { min: 3, message: '用户名至少 3 个字符' },
                    { max: 20, message: '用户名不超过 20 个字符' },
                  ]
            }
          >
            <Input prefix={<UserOutlined />} placeholder="请输入用户名" autoComplete="username" />
          </Form.Item>

          <Form.Item
            name="password"
            label="密码"
            rules={
              mode === 'login'
                ? [{ required: true, message: '请输入密码' }]
                : [
                    { required: true, message: '请输入密码' },
                    { min: 6, message: '密码至少 6 个字符' },
                  ]
            }
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </Form.Item>

          {mode === 'register' && (
            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={['password']}
              rules={[
                { required: true, message: '请再次输入密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不匹配!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="请再次输入密码"
                autoComplete="new-password"
              />
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, marginTop: 4 }}>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              {mode === 'login' ? '登录' : '注册'}
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
