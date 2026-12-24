/**
 * pages/Archive/index.jsx
 * 文章归档页面（需要登录）：
 *   - 主区域：按“年 + 月”分组，使用 Timeline + Card 展示月份与文章（组内按时间倒序）
 *   - 下方：归档统计数字与 Recharts 图表（加分项）
 */
import { useMemo } from 'react';
import {
  Card,
  Col,
  Empty,
  Row,
  Statistic,
  Tag,
  Timeline,
  Typography,
} from 'antd';
import {
  BarChartOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  FolderOutlined,
  PieChartOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ArchiveItem from '../../components/ArchiveItem';
import { usePosts } from '../../contexts/PostsContext';
import { useTheme } from '../../contexts/ThemeContext';
import { buildPostStats, groupPostsByYearMonth } from '../../utils/helpers';
import './index.css';

const { Title, Text } = Typography;

const PIE_COLORS = [
  '#1677ff',
  '#52c41a',
  '#faad14',
  '#eb2f96',
  '#722ed1',
  '#13c2c2',
  '#fa541c',
  '#2f54eb',
];

export default function Archive() {
  const { posts } = usePosts();
  const { isDark } = useTheme();

  const stats = useMemo(() => buildPostStats(posts), [posts]);
  const groups = useMemo(() => groupPostsByYearMonth(posts), [posts]);

  // 展开为“年-月”分组列表（已按时间倒序），供时间线逐月展示
  const monthGroups = useMemo(
    () =>
      groups.flatMap((group) =>
        group.months.map((month) => ({
          key: `${group.year}-${month.month}`,
          label: `${group.year}年${Number(month.month)}月`,
          posts: month.posts,
        }))
      ),
    [groups]
  );

  const axisColor = isDark ? '#a6adb4' : '#8c8c8c';
  const gridColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
  const tooltipStyle = {
    background: isDark ? '#1f1f1f' : '#fff',
    border: `1px solid ${gridColor}`,
    borderRadius: 8,
    color: isDark ? '#f0f0f0' : '#1f1f1f',
  };

  const monthData = stats.months.map((item) => ({
    month: item.month.replace('-', '/'),
    count: item.count,
  }));
  const tagData = stats.tags.slice(0, 8);

  return (
    <div className="archive-page fade-in-up">
      {/* 归档主区域：时间线 + 月份卡片 */}
      <Card className="archive-main-card" styles={{ body: { padding: '26px 30px 18px' } }}>
        <Title level={2} className="archive-title">
          文章归档
        </Title>

        {monthGroups.length === 0 ? (
          <Empty description="暂无文章" style={{ padding: '30px 0' }} />
        ) : (
          <Timeline
            className="archive-timeline"
            items={monthGroups.map((group) => ({
              key: group.key,
              color: 'blue',
              dot: <ClockCircleOutlined style={{ fontSize: 15 }} />,
              children: (
                <Card
                  size="small"
                  className="archive-month-card"
                  title={group.label}
                  styles={{ body: { padding: '14px 20px 4px' } }}
                >
                  {group.posts.map((post) => (
                    <ArchiveItem key={post.id} post={post} />
                  ))}
                </Card>
              ),
            }))}
          />
        )}
      </Card>

      {/* 归档统计（加分项：图表） */}
      <div className="archive-stats">
        <Title level={4} className="archive-stats-title">
          归档统计
        </Title>

        <Row gutter={[16, 16]}>
          <Col xs={12} md={6}>
            <Card className="archive-stat-card">
              <Statistic
                title="文章总数"
                value={stats.total}
                suffix="篇"
                prefix={<FolderOutlined />}
                valueStyle={{ color: '#1677ff' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card className="archive-stat-card">
              <Statistic
                title="归档年份"
                value={groups.length}
                suffix="年"
                prefix={<CalendarOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card className="archive-stat-card">
              <Statistic
                title="月份分组"
                value={monthGroups.length}
                suffix="个"
                prefix={<BarChartOutlined />}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={12} md={6}>
            <Card className="archive-stat-card">
              <Statistic
                title="标签总数"
                value={stats.tags.length}
                suffix="个"
                prefix={<TagsOutlined />}
                valueStyle={{ color: '#eb2f96' }}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={14}>
            <Card
              className="archive-chart-card"
              title={
                <span>
                  <BarChartOutlined /> 各月份文章数量
                </span>
              }
            >
              {monthData.length === 0 ? (
                <Empty description="暂无统计数据" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: axisColor, fontSize: 12 }} />
                    <ReTooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [`${value} 篇`, '文章数量']}
                      labelFormatter={(label) => `${label} 发文`}
                    />
                    <Bar dataKey="count" name="文章数量" fill="#1677ff" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Col>
          <Col xs={24} lg={10}>
            <Card
              className="archive-chart-card"
              title={
                <span>
                  <PieChartOutlined /> 文章标签分布
                </span>
              }
            >
              {tagData.length === 0 ? (
                <Empty description="暂无标签数据" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={tagData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={88}
                      paddingAngle={3}
                    >
                      {tagData.map((entry, index) => (
                        <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: 12, color: axisColor }} />
                    <ReTooltip
                      contentStyle={tooltipStyle}
                      formatter={(value) => [`${value} 篇`, '使用次数']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
          </Col>
        </Row>

        {stats.categories.length > 0 && (
          <Card
            className="archive-chart-card"
            title={
              <span>
                <FolderOutlined /> 文章分类分布
              </span>
            }
          >
            <div className="archive-category-tags">
              {stats.categories.map((item) => (
                <Tag key={item.name} color="processing" className="archive-category-tag">
                  {item.name} · {item.value} 篇
                </Tag>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
