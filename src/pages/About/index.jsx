/**
 * pages/About/index.jsx
 * “我的”个人主页：
 *   - 展示当前登录账号的头像、昵称（“Hi, 我是 xxx!”）、简介、详细介绍、邮箱、技术栈、兴趣爱好
 *   - 未登录时展示默认资料模板，编辑按钮不可用
 *   - 点击“编辑个人信息”打开弹窗，头像 URL、姓名、个人简介、详细介绍、联系邮箱为必填项，
 *     邮箱做格式校验；保存时调用 PUT /users/:id 更新当前账号资料
 */
import { useState } from 'react';
import {
  App,
  Avatar,
  Button,
  Card,
  Descriptions,
  Form,
  Input,
  Modal,
  Typography,
} from 'antd';
import { EditOutlined, GithubOutlined, GlobalOutlined, MailOutlined } from '@ant-design/icons';
import { useUser } from '../../contexts/UserContext';
import { usePosts } from '../../contexts/PostsContext';
import { defaultAboutInfoTemplate } from '../../api/mockData';
import './index.css';

const { Title, Paragraph, Text } = Typography;
const { TextArea } = Input;

const urlRule = {
  validator: (_, value) => {
    if (!value || value === '#') return Promise.resolve();
    if (/^https?:\/\/\S+$/.test(value)) return Promise.resolve();
    return Promise.reject(new Error('请输入以 http:// 或 https:// 开头的链接，或填写 #'));
  },
};

function renderLink(value) {
  if (!value || value === '#') {
    return <Text type="secondary">未设置</Text>;
  }
  return (
    <a href={value} target="_blank" rel="noopener noreferrer">
      {value}
    </a>
  );
}

export default function About() {
  const { user, updateProfile } = useUser();
  const { posts } = usePosts();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // 未登录时展示默认资料模板
  const info = user ? user.aboutInfo || defaultAboutInfoTemplate : defaultAboutInfoTemplate;
  const isLoggedIn = Boolean(user);
  const avatarLetter = (info.name || '未').charAt(0).toUpperCase();

  const openEdit = () => {
    if (!isLoggedIn) {
      message.warning('请先登录后再编辑个人资料');
      return;
    }
    form.setFieldsValue({
      avatar: info.avatar || '',
      name: info.name || '',
      intro: info.intro || '',
      details: info.details || '',
      email: info.email || '',
      techStack: info.techStack || '',
      interests: info.interests || '',
      github: info.github || '#',
      personalHomepage: info.personalHomepage || '#',
    });
    setOpen(true);
  };

  const handleSave = async (values) => {
    setSaving(true);
    try {
      const payload = {
        avatar: values.avatar.trim(),
        name: values.name.trim(),
        intro: values.intro.trim(),
        details: values.details.trim(),
        email: values.email.trim(),
        techStack: (values.techStack || '').trim(),
        interests: (values.interests || '').trim(),
        github: (values.github || '#').trim(),
        personalHomepage: (values.personalHomepage || '#').trim(),
      };
      await updateProfile(payload);
      message.success('个人信息更新成功！');
      setOpen(false);
    } catch (error) {
      message.error(error.message || '保存失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  const myPostCount = user ? posts.filter((item) => item.author === user.username).length : 0;

  return (
    <div className="about-page fade-in-up">
      <Card className="about-card" styles={{ body: { padding: '40px 44px 36px' } }}>
        <div className="about-header">
          <Avatar
            size={104}
            src={info.avatar}
            style={{ background: '#1677ff', fontSize: 44, flexShrink: 0 }}
          >
            {avatarLetter}
          </Avatar>
          <div className="about-heading">
            <Title level={2} className="about-hi">
              Hi, 我是 {info.name}!
            </Title>
            <Paragraph className="about-intro">{info.intro}</Paragraph>
            <Paragraph className="about-details">{info.details}</Paragraph>
          </div>
        </div>

        <Descriptions
          bordered
          column={1}
          size="middle"
          className="about-desc"
          styles={{ label: { width: 180, whiteSpace: 'nowrap' } }}
        >
          <Descriptions.Item label="邮箱">
            <MailOutlined /> {info.email}
          </Descriptions.Item>
          <Descriptions.Item label="技术栈">{info.techStack}</Descriptions.Item>
          <Descriptions.Item label="兴趣爱好">{info.interests}</Descriptions.Item>
          {info.github && info.github !== '#' && (
            <Descriptions.Item label="GitHub">
              <GithubOutlined /> {renderLink(info.github)}
            </Descriptions.Item>
          )}
          {info.personalHomepage && info.personalHomepage !== '#' && (
            <Descriptions.Item label="个人主页">
              <GlobalOutlined /> {renderLink(info.personalHomepage)}
            </Descriptions.Item>
          )}
        </Descriptions>

        <div className="about-actions">
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={openEdit}
            disabled={!isLoggedIn}
          >
            编辑个人信息
          </Button>
          {isLoggedIn ? (
            <Text type="secondary">已发布 {myPostCount} 篇文章</Text>
          ) : (
            <Text type="secondary">当前展示默认资料模板，登录后可编辑个人资料</Text>
          )}
        </div>
      </Card>

      <Modal
        title="编辑个人信息"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="确定"
        cancelText="取消"
        confirmLoading={saving}
        destroyOnHidden
        width={560}
        maskClosable={false}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} requiredMark>
          <Form.Item
            name="avatar"
            label="头像（URL）"
            rules={[
              { required: true, message: '请输入头像地址' },
              {
                pattern: /^https?:\/\/\S+$/,
                message: '请输入以 http:// 或 https:// 开头的图片地址',
              },
            ]}
          >
            <Input placeholder="https://example.com/avatar.png" />
          </Form.Item>

          <Form.Item
            name="name"
            label="姓名"
            rules={[
              { required: true, message: '请输入姓名' },
              { whitespace: true, message: '姓名不能只有空格' },
              { max: 20, message: '姓名不超过 20 个字符' },
            ]}
          >
            <Input placeholder="请输入姓名" maxLength={20} />
          </Form.Item>

          <Form.Item
            name="intro"
            label="个人简介"
            rules={[
              { required: true, message: '请输入个人简介' },
              { whitespace: true, message: '个人简介不能只有空格' },
              { max: 100, message: '个人简介不超过 100 个字符' },
            ]}
          >
            <TextArea
              placeholder="一句话介绍自己"
              autoSize={{ minRows: 2, maxRows: 4 }}
              maxLength={100}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="details"
            label="更详细的介绍"
            rules={[
              { required: true, message: '请输入详细介绍' },
              { whitespace: true, message: '详细介绍不能只有空格' },
              { max: 300, message: '详细介绍不超过 300 个字符' },
            ]}
          >
            <TextArea
              placeholder="详细介绍自己"
              autoSize={{ minRows: 4, maxRows: 6 }}
              maxLength={300}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="联系邮箱"
            rules={[
              { required: true, message: '请输入联系邮箱' },
              {
                pattern: /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/,
                message: '邮箱格式不正确',
              },
            ]}
          >
            <Input placeholder="name@example.com" />
          </Form.Item>

          <Form.Item name="techStack" label="技术栈">
            <Input placeholder="React、JavaScript、Ant Design" />
          </Form.Item>

          <Form.Item name="interests" label="兴趣爱好">
            <Input placeholder="编程、阅读、摄影" />
          </Form.Item>

          <Form.Item name="github" label="GitHub 链接" rules={[urlRule]}>
            <Input placeholder="https://github.com/用户名 或 #" />
          </Form.Item>

          <Form.Item name="personalHomepage" label="个人主页链接（可选）" rules={[urlRule]}>
            <Input placeholder="https://your-site.com 或 #" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
