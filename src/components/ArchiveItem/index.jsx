/**
 * components/ArchiveItem/index.jsx
 * 归档项组件：在归档页的时间线卡片中展示一篇文章的标题、日期与标签
 */
import { Link } from 'react-router-dom';
import { CalendarOutlined, TagsOutlined } from '@ant-design/icons';
import { Tag } from 'antd';
import { parsePostDate } from '../../utils/helpers';
import './index.css';

export default function ArchiveItem({ post }) {
  const { year, month, day } = parsePostDate(post.date);
  const tags = post.tags || [];

  return (
    <div className="archive-item">
      <Link to={`/post/${post.id}`} className="archive-item-title">
        {post.title}
      </Link>
      <div className="archive-item-meta">
        <span className="archive-item-date">
          <CalendarOutlined /> {year}-{month}-{day}
        </span>
        {tags.length > 0 && (
          <span className="archive-item-tags">
            <TagsOutlined />
            {tags.map((tag) => (
              <Tag key={tag} color="blue" className="archive-item-tag">
                {tag}
              </Tag>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
