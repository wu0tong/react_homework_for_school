/**
 * pages/PostDetail/index.jsx
 * 文章详情页：按路由参数 :id 从文章列表中查找并展示完整内容（Markdown 渲染），
 * 作者本人或管理员可以编辑 / 删除，底部提供上一篇 / 下一篇跳转
 */
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  App,
  Button,
  Card,
  Divider,
  FloatButton,
  Popconfirm,
  Result,
  Skeleton,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  FolderOutlined,
  TagsOutlined,
  UserOutlined,
} from '@ant-design/icons';
import PostContent from '../../components/PostContent';
import { usePosts } from '../../contexts/PostsContext';
import { useUser } from '../../contexts/UserContext';
import { canManagePost } from '../../utils/helpers';
import './index.css';

const { Title, Text } = Typography;

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const { user } = useUser();
  const { posts, loading, error, offline, getPostById, removePost, refresh } = usePosts();

  const post = getPostById(id);

  if (loading && !post) {
    return (
      <Card className="post-detail-card">
        <Skeleton active paragraph={{ rows: 10 }} />
      </Card>
    );
  }

  if (error && !post) {
    return (
      <Result
        status="error"
        title="文章加载失败"
        subTitle={error}
        extra={
          <Button type="primary" onClick={refresh}>
            重新加载
          </Button>
        }
      />
    );
  }

  if (!post) {
    return (
      <Result
        status="404"
        title="文章未找到"
        subTitle="这篇文章可能已被删除，或者链接中的编号有误。"
        extra={
          <Space>
            <Button type="primary" onClick={() => navigate('/')}>
              返回首页
            </Button>
            <Button onClick={() => navigate('/archive')}>查看归档</Button>
          </Space>
        }
      />
    );
  }

  const canManage = canManagePost(post, user);
  const index = posts.findIndex((item) => String(item.id) === String(post.id));
  const newer = index > 0 ? posts[index - 1] : null;
  const older = index >= 0 && index < posts.length - 1 ? posts[index + 1] : null;

  const handleDelete = async () => {
    try {
      await removePost(post.id);
      message.success('文章已删除');
      navigate('/', { replace: true });
    } catch (err) {
      message.error(err.message || '删除失败，请稍后重试');
    }
  };

  return (
    <div className="post-detail-page fade-in-up">
      <Button type="link" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="post-back">
        返回上一页
      </Button>

      {offline && (
        <Alert
          type="info"
          showIcon
          message="离线演示模式：当前数据来自浏览器本地演示数据，未写入 mockAPI。"
        />
      )}

      <Card className="post-detail-card">
        <div className="post-detail-header">
          <Title level={2} className="post-detail-title">
            {post.title}
          </Title>

          <div className="post-detail-meta">
            <span>
              <UserOutlined /> 作者：{post.author || '匿名作者'}
            </span>
            <span>
              <CalendarOutlined /> 日期：{post.date}
            </span>
            <span>
              <FolderOutlined /> 分类：{post.category || '未分类'}
            </span>
            <span className="post-detail-meta-tags">
              <TagsOutlined /> 标签：
              {(post.tags || []).length === 0
                ? '无'
                : (post.tags || []).map((tag) => (
                    <Tag key={tag} color="blue" className="post-detail-tag">
                      {tag}
                    </Tag>
                  ))}
            </span>
          </div>

          {canManage && (
            <Space wrap className="post-detail-actions">
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => navigate(`/write/${post.id}`)}
              >
                编辑文章
              </Button>
              <Popconfirm
                title="确认删除这篇文章吗？"
                description="删除后云端数据也会同步删除，无法恢复。"
                okText="删除"
                cancelText="取消"
                okButtonProps={{ danger: true }}
                onConfirm={handleDelete}
              >
                <Button danger icon={<DeleteOutlined />}>
                  删除文章
                </Button>
              </Popconfirm>
            </Space>
          )}
        </div>

        <Divider />

        {post.summary && (
          <div className="post-detail-summary">
            <Text type="secondary">{post.summary}</Text>
          </div>
        )}

        <PostContent content={post.content} />
      </Card>

      <div className="post-detail-nav">
        {newer ? (
          <Link to={`/post/${newer.id}`} className="post-nav-item">
            <span className="post-nav-label">← 上一篇（更新）</span>
            <span className="post-nav-title">{newer.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {older ? (
          <Link to={`/post/${older.id}`} className="post-nav-item post-nav-right">
            <span className="post-nav-label">下一篇（更早）→</span>
            <span className="post-nav-title">{older.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: 12 }}>
          <Spin size="small" />
        </div>
      )}

      {/* 返回顶部控件 */}
      <FloatButton.BackTop visibilityHeight={200} tooltip="返回顶部" />
    </div>
  );
}
