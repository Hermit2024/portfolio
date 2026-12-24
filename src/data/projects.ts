/**
 * 项目数据类型：页面中的项目卡片由此数组驱动。
 * 增加或修改项目时，只需编辑下面的 projects 数组即可。
 */
export type Project = {
  /** 唯一标识，用于 React key 和无障碍标签 */
  id: string
  /** 项目名称 */
  title: string
  /** 项目分类，展示在卡片标题上方 */
  category: string
  /** 年份，展示在截图角标中 */
  year: string
  /** 一句话介绍项目解决的问题与价值 */
  description: string
  /** 项目截图，存放在 public/projects 下，避免运行时依赖外部图片 */
  image: string
  /** 截图的无障碍描述 */
  imageAlt: string
  /** 技术栈标签 */
  techStack: string[]
  /** 项目链接（示例数据暂指向 GitHub 首页，请替换为真实地址） */
  link: string
  /** 分类圆点使用的强调色 */
  accentColor: string
}

export const projects: Project[] = [
  {
    id: 'lumen',
    title: 'Lumen 灵感笔记',
    category: '知识管理工具',
    year: '2026',
    description:
      '为写作者与设计师打造的轻量知识库。用自然的编辑体验和克制的视觉语言，让灵感从收集到整理一气呵成。',
    image: '/projects/lumen.svg',
    imageAlt: 'Lumen 灵感笔记界面截图，展示笔记卡片、每周收集统计与最近编辑列表',
    techStack: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
    link: 'https://github.com/',
    accentColor: '#FB923C',
  },
  {
    id: 'pulse',
    title: 'Pulse 增长看板',
    category: '数据可视化',
    year: '2025',
    description:
      '面向独立产品团队的订阅数据看板，把收入、留存与方案分布浓缩成一页，让每次复盘都有据可依。',
    image: '/projects/pulse.svg',
    imageAlt: 'Pulse 数据看板界面截图，展示月度经常性收入、活跃订阅、流失率与收入走势图',
    techStack: ['React', 'TypeScript', 'D3.js', 'PostgreSQL'],
    link: 'https://github.com/',
    accentColor: '#34D399',
  },
  {
    id: 'atlas',
    title: 'Atlas 行程协作',
    category: '多人协作工具',
    year: '2025',
    description:
      '为多人旅行设计的轻量规划工具，把地图、日程与预算放在同一张画布上，让出发前的准备变得轻松。',
    image: '/projects/atlas.svg',
    imageAlt: 'Atlas 旅行协作界面截图，展示京都地图路线与每日行程时间线',
    techStack: ['Next.js', 'Mapbox GL', 'Prisma', 'Tailwind CSS'],
    link: 'https://github.com/',
    accentColor: '#38BDF8',
  },
  {
    id: 'frame',
    title: 'Frame AI 设计评审',
    category: 'AI 协作工具',
    year: '2024',
    description:
      '借助 AI 在设计稿上直接给出可执行的反馈，帮助团队在交付前发现对比度、层级与布局上的问题。',
    image: '/projects/frame.svg',
    imageAlt: 'Frame AI 设计评审界面截图，展示购物车与支付页面设计稿以及 AI 评审建议',
    techStack: ['React', 'Vite', 'OpenAI API', 'Tailwind CSS'],
    link: 'https://github.com/',
    accentColor: '#FB7185',
  },
]