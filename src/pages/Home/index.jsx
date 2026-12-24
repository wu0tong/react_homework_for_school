/**
 * pages/Home/index.jsx
 * 首页：以多列文章卡片展示标题、摘要、作者、日期与标签；
 * 额外提供关键词搜索、分类 / 标签筛选、排序与分页
 */
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Input,
  Pagination,
  Row,
  Segmented,
  Select,
  Skeleton,
  Tag,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import PostCard from '../../components/PostCard';
import { usePosts } from '../../contexts/PostsContext';
import { buildPostStats, sortPostsByDate } from '../../utils/helpers';
import './index.css';

export default function Home() {
  const navigate = useNavigate();
  const { posts, loading, error, offline, refresh } = usePosts();

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState();
  const [tag, setTag] = useState();
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);

  // 筛选条件变化时回到第一页
  useEffect(() => {
    setPage(1);
  }, [keyword, category, tag, sort, pageSize]);

  const stats = useMemo(() => buildPostStats(posts), [posts]);

  const categoryFilterOptions = useMemo(
    () =>
      stats.categories
        .filter((item) => item.name)
        .map((item) => ({ label: `${item.name}（${item.value}）`, value: item.name })),
    [stats.categories]
  );

  const tagFilterOptions = useMemo(
    () => stats.tags.map((item) => ({ label: `#${item.name}（${item.value}）`, value: item.name })),
    [stats.tags]
  );

  const filteredPosts = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const list = posts.filter((post) => {
      if (category && (post.category || '未分类') !== category) return false;
      if (tag && !(post.tags || []).includes(tag)) return false;
      if (!kw) return true;
      const haystack = [
        post.title,
        post.summary,
        post.content,
        post.author,
        post.category,
        ...(post.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(kw);
    });
    return sortPostsByDate(list, sort);
  }, [posts, keyword, category, tag, sort]);

  const pagedPosts = filteredPosts.slice((page - 1) * pageSize, page * pageSize);
  const hasFilter = Boolean(keyword.trim() || category || tag);

  const resetFilters = () => {
    setKeyword('');
    setCategory(undefined);
    setTag(undefined);
    setSort('desc');
  };

  return (
    <div className="home-page">
      {offline && (
        <Alert
          type="info"
          showIcon
          message="离线演示模式"
          description="未配置 mockAPI（VITE_API_BASE_URL）或接口暂时不可用，当前读取与写入的是浏览器本地演示数据。配置接口地址后重新构建/启动即可使用云端数据。"
        />
      )}

      {error && (
        <Alert
          type="error"
          showIcon
          message="文章加载失败"
          description={error}
          action={
            <Button size="small" onClick={refresh}>
              重试
            </Button>
          }
        />
      )}

      {/* 搜索与筛选栏 */}
      <Card className="home-filter" styles={{ body: { padding: '14px 18px' } }}>
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="搜索标题、摘要、正文、作者或标签……"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </Col>
          <Col xs={12} md={6}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按分类筛选"
              value={category}
              onChange={setCategory}
              options={categoryFilterOptions}
            />
          </Col>
          <Col xs={12} md={5}>
            <Select
              allowClear
              style={{ width: '100%' }}
              placeholder="按标签筛选"
              value={tag}
              onChange={setTag}
              options={tagFilterOptions}
            />
          </Col>
          <Col xs={24} md={3}>
            <Segmented
              block
              value={sort}
              onChange={setSort}
              options={[
                { label: '最新', value: 'desc' },
                { label: '最早', value: 'asc' },
              ]}
            />
          </Col>
        </Row>

        <div className="home-filter-summary">
          <span>
            共找到 <b>{filteredPosts.length}</b> 篇文章
            {hasFilter && (
              <Tag color="processing" style={{ marginLeft: 8 }}>
                已应用筛选
              </Tag>
            )}
          </span>
          {hasFilter && (
            <Button type="link" size="small" onClick={resetFilters}>
              清空筛选条件
            </Button>
          )}
        </div>
      </Card>

      {/* 文章卡片列表 */}
      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4].map((item) => (
            <Col xs={24} md={12} xl={6} key={item}>
              <Card className="post-card-skeleton">
                <Skeleton active paragraph={{ rows: 4 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : pagedPosts.length === 0 ? (
        <Card className="home-empty">
          <Empty
            description={
              hasFilter
                ? '没有找到符合条件的文章，试试更换关键词或清空筛选条件'
                : '暂无文章'
            }
          >
            {hasFilter ? (
              <Button onClick={resetFilters}>清空筛选条件</Button>
            ) : (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/write')}>
                写文章
              </Button>
            )}
          </Empty>
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {pagedPosts.map((post, index) => (
            <Col xs={24} md={12} xl={6} key={post.id}>
              <PostCard post={post} index={index} />
            </Col>
          ))}
        </Row>
      )}

      {/* 分页 */}
      {!loading && filteredPosts.length > 0 && (
        <div className="home-pagination">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={filteredPosts.length}
            onChange={(nextPage, nextSize) => {
              setPage(nextPage);
              setPageSize(nextSize);
            }}
            showSizeChanger
            pageSizeOptions={[4, 8, 12]}
            showTotal={(total, range) => `第 ${range[0]}-${range[1]} 篇，共 ${total} 篇`}
          />
        </div>
      )}
    </div>
  );
}
