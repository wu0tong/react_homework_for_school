/**
 * components/PostCard/index.jsx
 * 文章卡片：展示标题（两行）、摘要（两行）、标签、作者、日期与“阅读全文”入口
 */
import { Link } from 'react-router-dom';
import { Avatar, Card, Tag } from 'antd';
import { CalendarOutlined, TagsOutlined } from '@ant-design/icons';
import { parsePostDate } from '../../utils/helpers';
import './index.css';

export default function PostCard({ post, index = 0 }) {
  const { year, month, day } = parsePostDate(post.date);
  const dateText = `${year}-${month}-${day}`;
  const author = post.author || '匿名作者';
  const tags = post.tags || [];

  return (
    <Card
      className="post-card fade-in-up"
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      hoverable
      styles={{ body: { padding: '22px 22px 18px' } }}
    >
      <Link to={`/post/${post.id}`} className="post-card-title">
        {post.title}
      </Link>

      <p className="post-card-summary">{post.summary || '作者很懒，没有写摘要……'}</p>

      {tags.length > 0 && (
        <div className="post-card-tags">
          <TagsOutlined className="post-card-tags-icon" />
          <span className="post-card-tags-label">标签：</span>
          {tags.map((tag) => (
            <Tag key={tag} color="blue" className="post-card-tag">
              {tag}
            </Tag>
          ))}
        </div>
      )}

      <div className="post-card-meta">
        <div className="post-card-meta-left">
          <span className="post-card-author">
            <Avatar size={22} style={{ background: '#1677ff', fontSize: 12 }}>
              {author.charAt(0).toUpperCase()}
            </Avatar>
            <span className="post-card-author-name">{author}</span>
          </span>
          <span className="post-card-date">
            <CalendarOutlined /> {dateText}
          </span>
        </div>
        <Link to={`/post/${post.id}`} className="post-card-read">
          阅读全文 &gt;
        </Link>
      </div>
    </Card>
  );
}
