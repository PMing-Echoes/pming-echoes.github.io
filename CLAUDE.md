# CLAUDE.md

本文件为 Claude Code（claude.ai/code）在处理本仓库代码时提供指导。

## 项目概述

**PMing 的博客** — 基于 React + Firebase 的个人博客系统，托管于 GitHub Pages（`https://pming-echoes.github.io`）。

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 6 |
| 样式方案 | Tailwind CSS v4（暗色模式 `@variant dark`） |
| 路由 | React Router v7（`createBrowserRouter` + 懒加载） |
| 认证 | Firebase Auth（邮箱/密码 + Google OAuth） |
| 数据库 | Cloud Firestore |
| 离线缓存 | IndexedDB（`idb` 库） |
| Markdown | react-markdown + remark-gfm + rehype-highlight |
| 通知提示 | react-hot-toast |
| SEO | react-helmet-async |
| 日期处理 | date-fns（中文 locale） |
| 部署 | GitHub Actions → gh-pages 分支 |

## 项目结构

```
pming-echoes.github.io/
├── .github/workflows/deploy.yml          # CI/CD：构建并部署到 gh-pages
├── public/
│   ├── 404.html                          # SPA 路由回退（GitHub Pages 404）
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── articles/                     # ArticleCard, ArticleEditor, ArticleList, MarkdownPreview
│   │   ├── auth/                         # LoginForm, RegisterForm, OAuthButtons, ProtectedRoute
│   │   ├── comments/                     # CommentForm, CommentItem, CommentSection
│   │   ├── layout/                       # Header, Footer, Layout
│   │   └── ui/                           # Button, Loading, ErrorMessage, Pagination, ThemeToggle, etc.
│   ├── contexts/                         # AuthContext, ThemeContext, BackupContext
│   ├── hooks/                            # useArticles, useAuth, useCategories, useComments, etc.
│   ├── lib/
│   │   ├── firebase.ts                   # Firebase 初始化 + 配置检查
│   │   ├── firestore.ts                  # Firestore CRUD 操作
│   │   ├── auth.ts                       # Firebase Auth 辅助函数
│   │   └── backup.ts                     # IndexedDB 离线缓存
│   ├── pages/                            # 9 个路由页面（懒加载）
│   ├── types/index.ts                    # TypeScript 接口定义
│   ├── utils/                            # constants, date, share, markdown
│   └── styles/index.css                  # Tailwind 入口 + 自定义样式
├── .env.example                          # Firebase 配置模板
├── firestore.rules                       # Firestore 安全规则
├── vite.config.ts                        # Vite + Tailwind + 路径别名(@/)
└── tsconfig.json                         # TypeScript 严格模式 + 路径映射
```

## 路由表

| 路径 | 页面 | 权限 |
|------|------|------|
| `/` | HomePage | 公开 |
| `/login` | LoginPage | 未登录 |
| `/register` | RegisterPage | 未登录 |
| `/profile` | ProfilePage | 已登录（全部角色） |
| `/articles/new` | ArticleCreatePage | author / admin |
| `/articles/:slug` | ArticleDetailPage | 公开 |
| `/articles/:slug/edit` | ArticleEditPage | 作者本人 / admin |
| `/categories/:slug` | CategoryPage | 公开 |
| `/*` | NotFoundPage | 公开 |

## 用户角色（3 级）

| 角色 | 标识 | 权限 |
|------|------|------|
| 管理员 | `admin` | 全部权限（管理文章/评论/分类/用户） |
| 作者 | `author` | 创建/编辑自己的文章 |
| 读者 | `reader` | 仅阅读 + 评论（新用户默认角色） |

## Firestore 数据模型

4 个集合：`users`、`articles`、`comments`、`categories`

- **articles**：slug = Firestore 文档 ID（短 UUID），authorName 反规范化存储
- **comments**：authorName 反规范化，parentId 预留嵌套回复
- **categories**：admin 可写，公开读
- 完整安全规则见 `firestore.rules`

## GitHub Pages 约束

- 仅支持静态内容（HTML/CSS/JS），无服务器端代码
- 推送到 `main` 分支 → GitHub Actions 构建 → 部署到 `gh-pages` 分支
- `.env` 不提交。Secrets 通过 GitHub Actions Secrets 注入
- SPA 路由回退：`public/404.html` + `main.tsx` sessionStorage 重定向

## 开发命令

```bash
npm install          # 安装依赖
npm run dev          # 本地开发服务器（需配置 .env）
npm run build        # TypeScript 检查 + Vite 构建
npm run preview      # 预览构建产物
```

## 本地开发要求

1. 复制 `.env.example` 为 `.env`
2. 从 Firebase Console → 项目设置 → Web 应用 获取 SDK 配置
3. 在 Firebase Console 中启用 Email/Password 和 Google 登录
4. 创建 Firestore 数据库，部署 `firestore.rules` 安全规则
5. 在 Firebase Auth 授权域名中添加 `localhost`

## 首次部署

1. 创建 Firebase 项目并获取配置
2. GitHub 仓库 Settings → Secrets → Actions 添加 6 个 `VITE_FIREBASE_*` secrets
3. GitHub 仓库 Settings → Pages → Source: `gh-pages` / `(root)`
4. 推送代码 → Actions 自动构建部署
5. 注册首个用户后在 Firestore `users/{uid}` 中将 `role` 改为 `admin`

## 项目约定

- UI 语言硬编码为中文（无 i18n）
- TypeScript 严格模式
- 组件使用默认导出，hooks/utils 使用命名导出
- 每次最终总结使用中文回应
- 每次最终总结输出 "Remember Mark"
