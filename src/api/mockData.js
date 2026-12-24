/**
 * src/api/mockData.js
 * ------------------------------------------------------------------
 * 本地模拟数据（Mock 数据）集中定义处：
 *   1. defaultAboutInfoTemplate —— 用户个人资料默认模板（注册新用户时补全字段）
 *   2. mockUsers                 —— 演示用户，接口不可用时作为登录/注册的离线兜底数据
 *   3. mockPosts                 —— 演示文章，接口不可用时作为离线文章数据
 *   4. categoryOptions           —— 文章分类下拉选项
 *
 * 说明：当配置了 mockAPI（VITE_API_BASE_URL）且接口可用时，页面读取的是云端 mockAPI
 * 的数据；只有在未配置接口或网络不可用时，才会退回到这里的本地数据（离线演示模式）。
 */

/** 个人资料默认模板（与《考查要求》3.1 节一致） */
export const defaultAboutInfoTemplate = {
  name: '未设置昵称',
  avatar: 'https://tu.tuhenmei.com/zb_users/upload/2023/06/202306131686617233591030.jpg',
  intro: '这个人很神秘，什么也没留下。',
  details: '欢迎来到我的博客！请登陆后完善您的个人信息！',
  email: '未设置邮箱',
  techStack: '暂无',
  interests: '暂无',
  github: '#',
  linkedin: '#',
  personalHomepage: '#',
};

/** 文章分类选项 */
export const categoryOptions = [
  { label: '前端', value: '前端' },
  { label: 'React', value: 'React' },
  { label: '算法', value: '算法' },
  { label: '工程实践', value: '工程实践' },
  { label: '生活随笔', value: '生活随笔' },
  { label: '未分类', value: '未分类' },
];

/** 演示用户（离线模式或 mockAPI users 为空时使用） */
export const mockUsers = [
  {
    id: '1',
    username: 'teacher',
    password: 'demo123456',
    aboutInfo: {
      name: '肖老师',
      avatar: 'https://tu.tuhenmei.com/zb_users/upload/2023-06-202306131686617233591030.jpg',
      intro: 'React 课程演示账号',
      details: '欢迎来到我的博客！这是用于期末演示的账号，负责管理与批阅文章。',
      email: 'teacher@gmail.com',
      techStack: 'React / Ant Design / 前端工程化',
      interests: '前端开发、教学、读书',
      github: 'https://github.com/',
      linkedin: '#',
      personalHomepage: '#',
    },
  },
  {
    id: '2',
    username: 'demo_student',
    password: 'demo123456',
    aboutInfo: {
      name: '演示同学',
      avatar: 'https://avatars.githubusercontent.com/u/78365856',
      intro: '热爱前端的大二学生',
      details: '正在学习 React，希望把课程设计做成一个真正好用的博客。',
      email: 'demo_student@example.com',
      techStack: 'JavaScript / React / Vite',
      interests: '前端、摄影、篮球',
      github: 'https://github.com/',
      linkedin: '#',
      personalHomepage: '#',
    },
  },
];

/** 演示文章（离线模式下的初始文章，也是 mockAPI posts 的种子参考） */
export const mockPosts = [
  {
    id: '1001',
    title: 'React Hooks 入门：useState 与 useEffect 详解',
    author: 'teacher',
    date: '2026-12-10 10:30:00',
    category: 'React',
    tags: ['React', 'Hooks'],
    summary:
      '从零理解 React 最常用的两个 Hook，掌握函数组件的状态管理与副作用处理，并给出博客项目中的真实用法。',
    content: `## 为什么需要 Hooks？

在 React 16.8 之前，只有类组件才能管理状态。Hooks 让函数组件也能拥有状态和生命周期。

### useState

\`useState\` 返回一个状态值和更新函数：

\`\`\`jsx
const [count, setCount] = useState(0);
\`\`\`

更新状态时不要直接修改原值，而是传入新值或基于旧值的函数：

\`\`\`jsx
setCount(count + 1);
setCount((prev) => prev + 1);
\`\`\`

### useEffect

\`useEffect\` 用来处理副作用，例如请求数据、订阅事件、操作 DOM：

\`\`\`jsx
useEffect(() => {
  loadInitialData();
}, []);
\`\`\`

> 依赖数组为空表示只在组件挂载时执行一次；省略依赖数组则每次渲染都会执行。

### 本博客中的用法

- 登录状态保存在 \`UserContext\` 中，持久化到 localStorage
- 文章列表在 \`PostsContext\` 中通过 \`useEffect\` 初始化读取
- 发布、编辑、删除文章后同步更新状态，页面即时刷新

合理使用 Hooks，可以让代码更简洁、逻辑更内聚。`,
  },
  {
    id: '1002',
    title: 'React Router 7 路由配置与权限守卫实战',
    author: 'teacher',
    date: '2026-11-25 14:00:00',
    category: 'React',
    tags: ['React Router', '权限控制'],
    summary:
      '介绍 BrowserRouter、Routes、Route、Navigate 的基本用法，以及如何实现未登录时重定向并回跳原页面的 PrivateRoute。',
    content: `## 路由的基本结构

本项目使用 **React Router 7** 的声明式路由：

\`\`\`jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/post/:id" element={<PostDetail />} />
  <Route path="/write" element={<WritePost />} />
  <Route path="/archive" element={<Archive />} />
  <Route path="/about" element={<About />} />
  <Route path="/auth" element={<Auth />} />
  <Route path="*" element={<NotFound />} />
</Routes>
\`\`\`

## 路由守卫 PrivateRoute

需要登录才能访问的页面，用 \`PrivateRoute\` 包裹：

\`\`\`jsx
function PrivateRoute({ children }) {
  const { user } = useUser();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }
  return children;
}
\`\`\`

登录成功后从 \`location.state.from\` 取出原访问地址，实现“重定向回原访问页面”：

\`\`\`jsx
const target = location.state?.from?.pathname || '/';
navigate(target, { replace: true });
\`\`\`

## 小提示

1. 刷新子页面出现 404，需要在托管平台配置 SPA 回退
2. 详情页参数通过 \`useParams()\` 获取，注意类型是字符串
3. 未登录用户直接输入 /write 会被跳转到登录页`,
  },
  {
    id: '1003',
    title: 'Ant Design 6 布局组件实战：打造响应式博客界面',
    author: 'demo_student',
    date: '2026-11-08 09:15:00',
    category: '前端',
    tags: ['Ant Design', '响应式'],
    summary:
      '使用 Layout、Header、Content、Footer、Grid、Card 等组件搭建适配移动端与桌面端的博客界面。',
    content: `## 整体布局

博客使用经典的“页眉 - 内容 - 页脚”布局：

\`\`\`jsx
<Layout className="app-layout">
  <Header />
  <Content>
    <Outlet />
  </Content>
  <Footer />
</Layout>
\`\`\`

## 响应式栅格

文章卡片列表使用 \`Row\` 与 \`Col\` 的断点配置：

| 屏幕宽度 | 每行卡片数 |
| --- | --- |
| < 576px | 1 |
| 576 ~ 992px | 2 |
| >= 992px | 2 ~ 3 |

\`\`\`jsx
<Row gutter={[16, 16]}>
  {posts.map((post) => (
    <Col xs={24} md={12} xl={8} key={post.id}>
      <PostCard post={post} />
    </Col>
  ))}
</Row>
\`\`\`

## 暗色主题

通过 \`ConfigProvider\` 的 \`theme.algorithm\` 切换 \`defaultAlgorithm\` 与 \`darkAlgorithm\`，并把选择结果保存在 localStorage 中。`,
  },
  {
    id: '1004',
    title: '前端数据 Mock 的三种方案对比',
    author: 'teacher',
    date: '2026-10-05 16:40:00',
    category: '工程实践',
    tags: ['Mock', '接口'],
    summary:
      '对比本地 JSON 文件、本地开发服务器与 mockAPI 在线接口三种方案，说明如何用 fetch 完成真实的 HTTP 请求。',
    content: `## 三种常见方案

1. **本地 JSON / JS 对象**：实现最快，但没有真实网络请求，刷新后写入数据丢失
2. **本地开发服务器**：可以做增删改查与持久化，但需要自己维护接口
3. **mockAPI 在线接口**：自动提供 REST 接口，数据云端保存，适合课程演示

## 本项目采用的方案

本项目使用 **mockAPI** 提供的在线 REST 接口，\`src/api/blogApi.js\` 统一封装：

\`\`\`js
export function fetchPosts() {
  return request('/posts');
}

export function createPost(post) {
  return request('/posts', {
    method: 'POST',
    body: JSON.stringify(post),
  });
}
\`\`\`

## 检查链

- GET /posts 返回数组
- POST /posts 返回带云端 id 的对象
- PUT /users/:id 返回更新后的用户

> res.ok 只代表 HTTP 成功，还需要检查 tags 等字段类型是否正确。`,
  },
  {
    id: '1005',
    title: '从零部署：把 React 博客发布到公网',
    author: 'demo_student',
    date: '2026-09-18 11:20:00',
    category: '工程实践',
    tags: ['部署', 'Vite'],
    summary:
      '打包构建 -> 上传 build 文件夹 -> 配置 SPA 路由回退 -> 线上验收，完整记录博客上线流程。',
    content: `## 构建

\`\`\`bash
npm run build
\`\`\`

构建完成后会在项目根目录生成 \`build/\` 文件夹，里面是浏览器可以直接加载的 HTML、CSS 和 JS。

## 上传

- **Netlify**：把 build 文件夹拖到 Netlify Drop 区域
- **Cloudflare Pages**：Pages → Direct Upload → 上传 build
- **Qoder CN 站点**：用站点任务完成构建与发布

## SPA 路由回退

本项目使用 BrowserRouter，直接刷新 \`/about\` 时，托管服务器需要把请求交给 \`index.html\`：

- Netlify：\`public/_redirects\` 中写入 \`/* /index.html 200\`
- Cloudflare Pages：没有根级 404.html 时默认回退
- 本地预览：\`npx serve -s build\`

## 验收清单

1. 线上地址在无痕窗口能打开
2. 刷新 /about 不出现 404
3. Network 中能看到 mockAPI 的请求
4. 发布文章后 mockAPI 的 Data 页面出现新记录`,
  },
  {
    id: '1006',
    title: 'React 开发环境搭建：Node.js 与 Vite 入门',
    author: 'teacher',
    date: '2026-08-22 08:00:00',
    category: '前端',
    tags: ['Node.js', 'Vite', '入门'],
    summary:
      '从安装 Node.js 到用 Vite 创建 React 项目，介绍 package.json、依赖安装与常用脚本。',
    content: `## 安装 Node.js

从官网下载 LTS 版本，安装后在终端检查：

\`\`\`bash
node -v
npm -v
\`\`\`

## 创建项目

\`\`\`bash
npm create vite@latest my-blog-app -- --template react
cd my-blog-app
npm install
npm start
\`\`\`

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| npm start | 启动开发服务器 |
| npm run build | 打包到 build 目录 |
| npm run preview | 本地预览构建产物 |

## 目录结构

- src/components：公共组件
- src/pages：页面组件
- src/api：接口与模拟数据
- src/contexts：全局状态`,
  },
  {
    id: '1007',
    title: '武汉美食打卡全攻略：在烟火气里吃透江湖味',
    author: 'demo_student',
    date: '2025-12-26 15:53:42',
    category: '生活随笔',
    tags: ['武汉', '美食', '攻略'],
    summary:
      '热干面的芝麻酱香、糊汤粉的鲜气、小龙虾的麻辣——从清晨“过早”到深夜排档，吃透武汉的专属味道。',
    content: `## 过早：唤醒清晨的碳水狂欢

武汉的早晨，是从一碗**热干面**开始的。芝麻酱、萝卜丁、葱花、酸豆角，再配一碗蛋酒，简单又满足。

- 热干面：蔡林记、罗氏热干面
- 豆皮：老通城、三镇民生甜食馆
- 糊汤粉：配油条是灵魂

## 正餐：江湖气十足的鄂菜

| 菜品 | 特点 | 推荐去处 |
| --- | --- | --- |
| 清蒸武昌鱼 | 鲜嫩清淡 | 湖锦酒楼 |
| 排骨藕汤 | 粉糯拉丝 | 老妈蹄花 |
| 油焖大虾 | 麻辣鲜香 | 靓靓蒸虾 |

## 夜宵：江边的烟火气

夏夜的排档里，小龙虾配冰啤酒，是武汉人的夏天。

> 武汉的美食，从来都藏在市井烟火里。`,
  },
  {
    id: '1008',
    title: '二分查找的边界问题：从循环不变量说起',
    author: 'demo_student',
    date: '2025-11-03 20:10:00',
    category: '算法',
    tags: ['算法', '二分查找'],
    summary:
      '用循环不变量理解二分查找的区间定义，彻底解决 left < right 还是 left <= right 的困惑。',
    content: `## 两种区间写法

### 左闭右闭 [left, right]

\`\`\`js
function search(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + ((right - left) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}
\`\`\`

### 左闭右开 [left, right)

\`\`\`js
function search(nums, target) {
  let left = 0;
  let right = nums.length;
  while (left < right) {
    const mid = left + ((right - left) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid;
  }
  return -1;
}
\`\`\`

## 关键点

1. 先确定区间含义，再决定循环条件与更新方式
2. 循环不变量：区间外一定不包含目标值
3. 注意中点溢出：\`left + ((right - left) >> 1)\``,
  },
];
