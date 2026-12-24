import { ArrowUpRight } from 'lucide-react'
import { projects, type Project } from '../data/projects'
import { Reveal } from './Reveal'

/** 单个项目卡片：截图、标题、描述、技术栈标签与项目链接 */
function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="group flex h-full flex-col rounded-[28px] border border-white/10 bg-white/[0.025] p-2.5 transition duration-500 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.04] hover:shadow-[0_32px_80px_-42px_rgba(0,0,0,0.95)] sm:p-3">
      {/* 项目截图 */}
      <div className="relative overflow-hidden rounded-[20px] bg-[#0d0d10]">
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`查看 ${project.title} 项目（在新标签页打开）`}
          className="group/image block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fuchsia-300"
        >
          <img
            src={project.image}
            alt={project.imageAlt}
            width={1200}
            height={750}
            loading="lazy"
            decoding="async"
            className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 via-black/0 to-black/0 opacity-70 transition-opacity duration-500 group-hover:opacity-90"
          />
          <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center rounded-full border border-white/15 bg-black/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85 backdrop-blur-md">
            {project.year}
          </span>
          <span className="pointer-events-none absolute right-4 top-4 grid size-10 place-items-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur-md transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#0a0a0a]">
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </a>
      </div>

      {/* 项目信息 */}
      <div className="flex flex-1 flex-col px-3 pb-4 pt-6 sm:px-4 sm:pb-5">
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: project.accentColor }}
            />
            {project.category}
          </p>
          <span aria-hidden="true" className="font-mono text-[10px] text-zinc-500">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <h3 className="mt-3.5 font-display text-[1.35rem] font-semibold leading-snug tracking-[-0.02em] text-white sm:text-2xl">
          {project.title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-zinc-400">{project.description}</p>

        {/* 技术栈标签 */}
        <ul aria-label={`${project.title} 使用的技术栈`} className="mt-5 flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
            >
              {tech}
            </li>
          ))}
        </ul>

        {/* 项目链接固定在卡片底部 */}
        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between border-t border-white/[0.08] pt-5">
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex items-center gap-2 rounded-lg text-sm font-medium text-white transition-colors duration-300 hover:text-fuchsia-200"
            >
              查看项目
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
              />
              <span className="sr-only">（在新标签页打开）</span>
            </a>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              Design · Build
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

/**
 * 项目展示区域。
 * 项目列表由 src/data/projects.ts 驱动，新增项目时无需改动此组件。
 */
export function Projects() {
  const total = String(projects.length).padStart(2, '0')

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative isolate overflow-hidden py-24 sm:py-28 lg:py-32"
    >
      {/* 背景装饰 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute left-1/2 top-16 size-[36rem] -translate-x-1/2 rounded-full bg-violet-600/[0.07] blur-[130px]" />
        <div className="absolute -bottom-40 -right-32 size-[28rem] rounded-full bg-cyan-500/[0.05] blur-[120px]" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* 区域标题 */}
        <Reveal>
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0 max-w-2xl">
              <p className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-linear-to-r from-fuchsia-400 to-violet-400"
                />
                Selected Work
              </p>
              <h2
                id="projects-heading"
                className="mt-6 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]"
              >
                一些最近的作品<span className="text-gradient">。</span>
              </h2>
              <p className="mt-5 max-w-xl text-[15px] leading-8 text-zinc-400 sm:text-base">
                从知识管理、数据看板到多人协作，每个项目都从真实问题出发，由我完成产品设计、界面与前端实现。
              </p>
            </div>

            {/* 项目数量装饰 */}
            <div className="flex shrink-0 items-center gap-4 md:pb-1" aria-hidden="true">
              <span className="font-display text-5xl font-semibold leading-none tracking-tight text-white/[0.08] sm:text-6xl">
                {total}
              </span>
              <div className="whitespace-nowrap text-xs leading-5 text-zinc-400">
                <p className="font-medium text-zinc-300">精选项目</p>
                <p>{projects.length} 个 · 2024—2026</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 项目卡片网格 */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-16 lg:gap-7">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={index * 0.08} className="h-full">
              <ProjectCard project={project} index={index} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}