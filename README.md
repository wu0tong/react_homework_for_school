# 我的博客 · React 博客系统（期末大作业）

一个使用 **React 19 + Ant Design 6 + React Router 7 + Vite** 构建的博客系统前端应用，数据通过 **mockAPI** 在线 REST 接口读写，完成用户管理、文章管理、归档统计等博客核心业务流程。

> 源码仓库：https://github.com/wu0tong/react_homework_for_school  
> 线上访问地址：https://react-blog-for-schoolwork.netlify.app  
> 演示账号：管理员 `teacher / demo123456`；普通用户 `demo_student / demo123456`

> 课程：软件开发基础课程设计（React）  
> 题目：博客系统的设计与开发

---

## 一、完成的功能（对照考查要求）

| 阶段 | 功能 | 实现位置 |
| --- | --- | --- |
| 阶段一 基础组件与页面结构 | Layout 页眉/内容/页脚布局、7 个页面、React Router 路由、Ant Design 6 界面 | `src/App.jsx`、`src/components/Header`、`Footer`、`src/pages/*` |
| 阶段二 状态管理与表单处理 | 登录/注册表单、Ant Design Form 校验、Context API 管理用户状态、localStorage 持久化 | `src/pages/Auth`、`src/contexts/UserContext.jsx`、`src/api/blogApi.js` |
| 阶段三 文章列表与详情 | 文章卡片（标题两行、摘要两行、标签、作者、日期、阅读全文）、关键词搜索、分类/标签筛选、分页、排序、Markdown 详情页（含返回顶部）、上一篇/下一篇 | `src/pages/Home`、`PostDetail`、`src/components/PostCard` |
| 阶段四 用户信息与文章归档 | 登录后访问“我的”页面展示与弹窗编辑资料；按年/月归档（Timeline + 月份卡片）；Recharts 柱状图/饼图统计 | `src/pages/About`、`src/pages/Archive`、`src/components/ArchiveItem` |
| 阶段五 文章发布与编辑 | 富文本编辑器（Markdown 工具栏 + 实时预览）、标题/摘要/标签/正文必填、分类可选、发布/编辑/删除、作者权限控制 | `src/pages/WritePost`、`src/components/RichTextEditor`、`src/components/PostContent` |
| 阶段六 路由守卫与权限控制 | `PrivateRoute` 保护首页、详情、写文章、归档、我的；未登录重定向到 `/auth` 并记录来源，登录后回跳原页面；所有未匹配的路径直接显示 404 页面；作者/管理员权限 | `src/components/PrivateRoute`、`src/utils/helpers.js` |
| 阶段七 项目文档 | 课程设计报告、任务书、答辩记录表（位于上级 `期末作业/文档/` 目录） | — |

## 二、与《博客项目功能演示》的对应关系

- 页眉：深色导航（首页 / 归档 / 写文章 / 我的）；未登录右上角“登录 / 注册”，登录后显示“欢迎，用户名”与账号菜单（个人主页 / 退出登录）
- 用户认证：`/auth` 单个卡片，标题“用户认证”，登录 / 注册两个标签页；注册校验用户名至少 3 个字符、密码至少 6 个字符、两次密码一致（提示“两次输入的密码不匹配!”），注册成功自动登录
- 首页 `/`：多列文章卡片（宽屏四列、窄屏单列），展示标题、两行摘要、标签、作者、日期和“阅读全文”；初始化按日期倒序，新增文章插入列表最前
- 文章详情 `/post/:id`：标题、作者、日期、分类、标签与 Markdown 正文；找不到记录给出提示；页面右下角提供返回顶部控件
- 文章归档 `/archive`：按“年 + 月”分组，Timeline + 月份卡片展示，月份与组内文章倒序，点击标题进入详情
- 撰写文章 `/write`：文章标题、文章摘要、标签、文章内容四项必填（摘要最多 200 字，标签可回车创建多个）；发布后提示“文章发布成功！”并回到首页，首页出现新文章卡片
- 我的 `/about`：需要登录后访问（未登录会重定向到 /auth，登录后回跳）；展示头像、“Hi, 我是 xxx!”、简介、详细介绍、邮箱、技术栈、兴趣爱好；“编辑个人信息”打开弹窗，头像 URL、姓名、个人简介、更详细的介绍、联系邮箱必填，邮箱做格式校验，保存后提示“个人信息更新成功！”并调用 PUT /users/:id
- 异常路径：所有未匹配的路径（不存在的页面 / 路由）都直接显示 404 页面与“返回首页”入口

## 三、加分项

- **响应式设计**：Ant Design 栅格断点 + 移动端抽屉导航，适配手机与桌面（`Header`、`Home`、`Auth` 均有媒体查询）
- **暗色主题**：ConfigProvider 切换 `defaultAlgorithm` / `darkAlgorithm`，选择结果保存在 localStorage
- **图表统计**：Recharts 展示各月份文章数量柱状图、标签分布环形饼图、分类分布标签
- **搜索优化**：标题/摘要/正文/作者/标签全文搜索 + 分类筛选 + 标签筛选 + 排序 + 分页
- **动画效果**：页面与卡片淡入上移动画、卡片悬浮上移、图片按钮过渡
- **附加**：管理员角色（`teacher`）可管理全部文章，普通用户仅可管理自己的文章

## 四、技术栈

| 类别 | 选型 |
| --- | --- |
| 前端框架 | React 19（函数组件 + Hooks） |
| 开发语言 | JavaScript（ES6+ / JSX） |
| UI 组件库 | Ant Design 6 + @ant-design/icons |
| 状态管理 | React Context API + useState |
| 路由 | React Router 7（BrowserRouter） |
| 构建工具 | Vite 8（构建产物输出到 `build/`） |
| 图表 | Recharts |
| Markdown | react-markdown + remark-gfm |
| Mock 接口 | mockAPI（mockapi.io）在线 REST 接口 |
| 本地存储 | localStorage（登录状态、主题、离线演示数据） |

## 五、项目结构

```
my-blog-app/
├── build/                      # npm run build 生成的构建产物（部署时上传此目录）
├── public/
│   └── _redirects              # Netlify SPA 路由回退规则（/* /index.html 200）
├── seeds/
│   ├── posts.seed.json         # 可粘贴到 mockAPI posts → Data 的初始文章
│   └── users.seed.json         # 可粘贴到 mockAPI users → Data 的初始用户
├── tools/
│   ├── mock-server.mjs         # 本地 mockAPI 模拟服务器（npm run mock，端口 4010）
│   └── export-seeds.mjs        # 导出 seeds/*.json（npm run seeds）
├── src/
│   ├── api/
│   │   ├── blogApi.js          # mockAPI 接口封装：fetchPosts/createPost/updatePost/deletePost/fetchUsers/createUser/updateUser
│   │   ├── mockData.js         # 默认资料模板、演示用户、演示文章、分类选项
│   │   └── offlineStore.js     # 离线演示模式下的 localStorage 数据存储
│   ├── components/
│   │   ├── ArchiveItem/        # 归档项
│   │   ├── Footer/             # 页脚
│   │   ├── Header/             # 页眉（导航、主题切换、用户菜单、移动端抽屉）
│   │   ├── PostCard/           # 文章卡片
│   │   ├── PostContent/        # Markdown 正文渲染
│   │   ├── PrivateRoute/       # 路由守卫
│   │   └── RichTextEditor/     # 富文本编辑器
│   ├── contexts/
│   │   ├── UserContext.jsx     # 用户状态（登录/注册/退出/更新资料）
│   │   ├── PostsContext.jsx    # 文章状态（读取/新增/编辑/删除）
│   │   └── ThemeContext.jsx    # 主题状态
│   ├── pages/
│   │   ├── About/              # “我的”页面
│   │   ├── Archive/            # “归档”页面
│   │   ├── Auth/               # 登录 / 注册
│   │   ├── Home/               # 首页
│   │   ├── NotFound/           # 404
│   │   ├── PostDetail/         # 文章详情
│   │   └── WritePost/          # 写文章 / 编辑文章
│   ├── utils/helpers.js        # 时间格式化、排序、归档分组、权限判断、统计
│   ├── App.jsx                 # 根组件：主题 + 全局状态 + 路由 + 布局
│   ├── main.jsx                # 入口
│   ├── index.css / App.css     # 全局样式与主题变量
├── .env.example                # 环境变量示例（VITE_API_BASE_URL）
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 六、快速开始（本地运行）

环境要求：Node.js 18+（建议 LTS）、npm。

```bash
# 1. 安装依赖
npm install

# 2. 配置 mockAPI 根地址（二选一）
#    A. 使用自己的 mockAPI 在线项目：复制 .env.example 为 .env.local，填入根地址
#       VITE_API_BASE_URL=https://你的项目ID.mockapi.io
#    B. 使用本地模拟服务器：另开终端执行 npm run mock，
#       并在 .env.local 中写 VITE_API_BASE_URL=http://localhost:4010

# 3. 启动开发服务器（默认 http://localhost:3000）
npm start

# 4. 构建生产版本（输出到 build/）
npm run build

# 5. 本地预览生产产物（SPA 回退）
npx serve -s build
```

> 说明：`.env.local` 不会提交到 Git；修改 `VITE_API_BASE_URL` 后需要**重新构建**，线上 JS 中的接口地址才会更新。

### 离线演示模式

如果未配置 `VITE_API_BASE_URL`，或接口发生网络错误（非 HTTP 4xx/5xx），应用会自动切换到 `offlineStore.js` 的本地演示数据（`src/api/mockData.js` 中的 8 篇演示文章 + 2 个演示账号），页面会显示“离线演示模式”提示。此时的新增/编辑/删除只保存在当前浏览器 localStorage，**不会**同步到云端。正常提交作业前请务必配置自己的 mockAPI 地址并确认 Network 中请求成功。

## 七、mockAPI 配置

1. 登录 https://mockapi.io ，创建项目，记录项目根地址（如 `https://xxxx.mockapi.io`，如项目有 `/api/v1` 前缀需一并保留，末尾不要加 `/`）。
2. 新建资源 `posts`，字段：

| 字段名 | 类型 | 说明 |
| --- | --- | --- |
| id | String（系统 id） | 文章编号，新增时不手工传 |
| title | String | 标题 |
| author | String | 作者用户名 |
| date | String | 格式 `YYYY-MM-DD HH:mm:ss` |
| category | String | 分类（**本项目新增字段，需在 mockAPI 中同步添加**，否则云端会忽略该字段，页面显示“未分类”） |
| tags | Array（字符串） | 标签数组，例如 `["React","接口练习"]` |
| summary | String | 摘要 |
| content | String | Markdown 正文 |

3. 新建资源 `users`，字段：`id`（系统 id）、`username`（String）、`password`（String）、`aboutInfo`（Object，含 `name/avatar/intro/details/email/techStack/interests/github/linkedin/personalHomepage`）。
4. 把 `seeds/posts.seed.json` 的内容粘贴到 posts → Data 保存；把 `seeds/users.seed.json` 粘贴到 users → Data 保存（已有数据请先备份）。也可以直接在注册页注册新账号。
5. 在 `.env.local` 中填入根地址后重新 `npm start` / `npm run build`。

### 演示账号（离线模式与 seeds 中均包含）

| 用户名 | 密码 | 角色 |
| --- | --- | --- |
| teacher | demo123456 | 管理员（可管理全部文章） |
| demo_student | demo123456 | 普通用户（仅管理自己的文章） |

> 密码为明文模拟数据，仅用于课程演示，不具备生产级安全性。

## 八、部署上线指南（摘要）

1. `npm run build` 生成 `build/`；上传的是 **整个 build 文件夹**，不要上传 `node_modules`、源码或 Word 文档。
2. **Netlify**：把 `build` 文件夹拖到 Netlify Drop；`public/_redirects` 已写好 `/* /index.html 200`，会一起进入 `build/_redirects`，用于 SPA 路由回退。
3. **Cloudflare Pages**：Direct Upload 上传 `build`（项目没有根级 404.html，Pages 默认回退到 index.html）。若用 Workers Static Assets，需配置 `assets.not_found_handling: "single-page-application"`。
4. 上线后验收：无痕窗口打开 → 直接访问 `/archive` 并刷新不 404 → Network 中 `/posts` 请求返回 JSON → 用演示账号登录 → 发布文章后到 mockAPI Data 页面确认出现新记录。
5. 线上页面的登录状态与本地 localStorage 互相独立，上线后需重新登录；修改接口地址或源码后必须重新构建并发布。
