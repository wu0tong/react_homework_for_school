/**
 * pages/WritePost/index.jsx
 * 撰写 / 编辑文章页面：
 *   - 表单包含文章标题、摘要、标签、正文，四项均为必填；摘要最多 200 字
 *   - 标签支持选择已有标签或输入新标签后回车创建，可添加多个
 *   - 正文为 Markdown，富文本编辑器提供格式工具栏与实时预览
 *   - 发布：POST /posts，成功后返回首页并显示新文章；编辑：PUT /posts/:id
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  App,
  Button,
  Card,
  Form,
  Input,
  Result,
  Select,
  Space,
  Spin,
  Typography,
} from 'antd';
import { SaveOutlined, SendOutlined } from '@ant-design/icons';
import RichTextEditor from '../../components/RichTextEditor';
import { usePosts } from '../../contexts/PostsContext';
import { useUser } from '../../contexts/UserContext';
import { categoryOptions } from '../../api/mockData';
import { formatDateTime, canManagePost } from '../../utils/helpers';
import './index.css';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function WritePost() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { user } = useUser();
  const { posts, loading, offline, getPostById, addPost, editPost } = usePosts();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const post = editing ? getPostById(id) : null;

  // 已有标签候选（来自现有文章）
  const tagOptions = useMemo(() => {
    const counter = new Map();
    posts.forEach((item) =>
      (item.tags || []).forEach((tag) => counter.set(tag, (counter.get(tag) || 0) + 1))
    );
    return Array.from(counter.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => ({ label: tag, value: tag }));
  }, [posts]);

  // 编辑模式：文章加载完成后回填表单
  useEffect(() => {
    if (editing && post) {
      form.setFieldsValue({
        title: post.title || '',
        summary: post.summary || '',
        tags: post.tags || [],
        content: post.content || '',
        category: post.category || '未分类',
      });
    }
  }, [editing, post, form]);

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const tags = Array.from(
        new Set((values.tags || []).map((tag) => String(tag).trim()).filter(Boolean))
      );
      const payload = {
        title: values.title.trim(),
        summary: (values.summary || '').trim(),
        tags,
        content: values.content || '',
        category: values.category || '未分类',
      };

      if (editing) {
        await editPost(id, { ...payload, author: post.author, date: post.date });
        message.success('文章修改已保存！');
        navigate(`/post/${id}`);
      } else {
        await addPost({
          ...payload,
          author: user.username,
          date: formatDateTime(),
        });
        message.success('文章发布成功！');
        navigate('/', { replace: true });
      }
    } catch (err) {
      message.error(err.message || '保存失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 编辑模式：正在加载文章
  if (editing && loading && !post) {
    return (
      <Card className="write-card">
        <Spin tip="正在加载文章……">
          <div style={{ minHeight: 200 }} />
        </Spin>
      </Card>
    );
  }

  // 编辑模式：文章不存在
  if (editing && !loading && !post) {
    return (
      <Result
        status="404"
        title="要编辑的文章不存在"
        subTitle="它可能已被删除，或者链接中的编号有误。"
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
      />
    );
  }

  // 编辑模式：无权限
  if (editing && post && !canManagePost(post, user)) {
    return (
      <Result
        status="403"
        title="没有编辑权限"
        subTitle="只有文章作者本人或管理员可以编辑这篇文章。"
        extra={
          <Space>
            <Button type="primary" onClick={() => navigate(`/post/${id}`)}>
              查看文章
            </Button>
            <Button onClick={() => navigate('/')}>返回首页</Button>
          </Space>
        }
      />
    );
  }

  return (
    <div className="write-page fade-in-up">
      {offline && (
        <Alert
          style={{ maxWidth: 960, width: '100%' }}
          type="info"
          showIcon
          message="离线演示模式：文章将保存在浏览器本地演示数据中，不会同步到云端。"
        />
      )}

      <Card className="write-card" styles={{ body: { padding: '30px 36px 32px' } }}>
        <Title level={2} className="write-title">
          {editing ? '编辑文章' : '撰写新文章'}
        </Title>
        <Text type="secondary" className="write-subtitle">
          {editing
            ? '修改后保存，作者与发布时间保持不变'
            : '填写标题、摘要、标签与正文（Markdown），发布后将出现在首页与归档中'}
        </Text>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark
          initialValues={{
            title: '',
            summary: '',
            tags: [],
            content: '',
            category: '未分类',
          }}
        >
          <Form.Item
            name="title"
            label="文章标题"
            rules={[
              { required: true, message: '请输入文章标题' },
              { whitespace: true, message: '标题不能只有空格' },
              { min: 2, max: 80, message: '标题长度为 2-80 个字符' },
            ]}
          >
            <Input placeholder="请输入文章标题" maxLength={80} showCount />
          </Form.Item>

          <Form.Item
            name="summary"
            label="文章摘要"
            rules={[
              { required: true, message: '请输入文章摘要' },
              { whitespace: true, message: '摘要不能只有空格' },
              { max: 200, message: '摘要不超过 200 个字符' },
            ]}
          >
            <TextArea
              placeholder="请输入文章摘要（最多 200 字）"
              autoSize={{ minRows: 4, maxRows: 6 }}
              maxLength={200}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="tags"
            label="标签"
            rules={[
              {
                required: true,
                type: 'array',
                min: 1,
                message: '请至少添加一个标签',
              },
            ]}
          >
            <Select
              mode="tags"
              placeholder="选择已有标签，或输入新标签后按回车创建"
              options={tagOptions}
              maxCount={10}
              tokenSeparators={[',', '，']}
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="category"
            label="文章分类（可选）"
          >
            <Select options={categoryOptions} placeholder="未分类" allowClear />
          </Form.Item>

          <Form.Item
            name="content"
            label="文章内容（支持 Markdown 语法）"
            rules={[
              {
                validator: (_, value) => {
                  const plain = (value || '').replace(/\s/g, '');
                  if (!plain) return Promise.reject(new Error('请输入文章内容'));
                  if (plain.length < 10) {
                    return Promise.reject(new Error('正文内容太短，至少写 10 个有效字符'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <RichTextEditor placeholder="请输入文章内容，支持 Markdown 语法……" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Space wrap>
              <Button
                type="primary"
                htmlType="submit"
                icon={editing ? <SaveOutlined /> : <SendOutlined />}
                loading={submitting}
              >
                {editing ? '保存修改' : '发布文章'}
              </Button>
              <Button onClick={() => navigate(-1)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
