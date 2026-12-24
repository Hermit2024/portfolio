# 林澈 · 个人作品集

基于 **React 19 + TypeScript + Vite 8 + Tailwind CSS 4** 构建的深色个人作品集网站，包含 Hero 首屏与 Projects 项目展示。

## 快速开始

环境要求：Node.js 20.19+（推荐 22 LTS 或更高版本）。

```bash
npm install
npm run dev      # 启动本地开发服务器
npm run build    # 类型检查并构建生产版本
npm run preview  # 预览构建结果
npm run lint     # 使用 oxlint 检查代码
```

## 页面内容

- **Hero**：大标题、个人简介、核心数据、行动按钮、插画头像与渐变描边卡片。
- **Projects**：项目卡片列表，每张卡片包含截图、标题、描述、技术栈标签和项目链接。
- **Footer**：联系入口、邮箱、GitHub 与 LinkedIn。

## 设计说明

- 深色主题：背景 `#0a0a0a`，正文 `#ffffff`，辅以紫 / 粉 / 青渐变强调色。
- 使用 Framer Motion 实现进入视口时的错峰淡入上移动画，并遵循 `prefers-reduced-motion`。
- 使用 IntersectionObserver（`whileInView`）触发滚动动画，CSS 同时启用平滑滚动。
- 移动端单列布局、桌面端两列布局，所有交互元素均有键盘焦点样式。
- 头像与项目截图均为本地 SVG 资源，项目截图使用 `loading="lazy"` 懒加载。

## 目录结构

```text
public/
  avatar.svg              # 头像插画
  favicon.svg
  projects/               # 项目截图 (lumen / pulse / atlas / frame)
src/
  components/
    Header.tsx
    Hero.tsx
    Projects.tsx
    Footer.tsx
    Reveal.tsx            # 可复用的滚动入场动画容器
  data/
    projects.ts           # 项目数据（数组驱动）
  App.tsx
  index.css               # Tailwind 主题、字体与全局样式
  main.tsx
```

## 自定义

- **项目内容**：编辑 `src/data/projects.ts` 中的 `projects` 数组，即可增删项目、修改描述与技术栈。
- **项目链接**：示例数据中的 `link` 字段目前指向 GitHub 首页，请替换为真实项目地址。
- **头像**：替换 `public/avatar.svg`，或把 `src/components/Hero.tsx` 中的图片路径改为你的照片。
- **个人信息**：在 `src/components/Hero.tsx`、`Header.tsx`、`Footer.tsx` 中替换姓名、简介、邮箱与社交链接。
- **主题**：在 `src/index.css` 的 `@theme` 和 `.text-gradient` 中调整字体、基础色与渐变。