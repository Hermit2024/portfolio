import { ArrowUpRight } from 'lucide-react'
import { Reveal } from './Reveal'

/** 版权年份在模块加载时确定，避免在渲染期间调用非纯函数 */
const CURRENT_YEAR = new Date().getFullYear()

/**
 * 页面底部：联系入口与版权信息。
 * 作为 PRD 中的“联系方式”区域，提供邮箱、GitHub 与 LinkedIn 链接。
 */
export function Footer() {
  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate overflow-hidden border-t border-white/10"
    >
      {/* 背景柔光 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -bottom-48 left-1/2 h-[26rem] w-[42rem] -translate-x-1/2 rounded-full bg-fuchsia-600/[0.12] blur-[130px]" />
        <div className="absolute -right-20 top-10 size-80 rounded-full bg-cyan-500/[0.05] blur-[120px]" />
        <div className="bg-noise absolute inset-0 opacity-[0.03]" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-400">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-linear-to-r from-cyan-300 to-fuchsia-400"
                />
                Contact
              </p>
              <h2
                id="contact-heading"
                className="mt-6 font-display text-4xl font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem]"
              >
                有想法？
                <br />
                <span className="text-gradient">一起把它做成。</span>
              </h2>
              <p className="mt-6 max-w-xl text-[15px] leading-8 text-zinc-400 sm:text-base">
                无论是产品设计、前端开发，还是一个还不太清晰的点子，都欢迎来信。我通常会在 24 小时内回复。
              </p>
            </div>

            {/* 邮箱入口 */}
            <div className="flex flex-col items-start gap-5 lg:items-end">
              <a
                href="mailto:hello@linche.dev"
                className="group inline-flex h-14 items-center justify-center gap-3 rounded-full bg-white px-6 text-sm font-semibold text-[#0a0a0a] transition-colors duration-300 hover:bg-zinc-200 sm:px-7"
              >
                hello@linche.dev
                <span className="grid size-8 place-items-center rounded-full bg-[#0a0a0a] text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </span>
              </a>
              <p className="flex items-center gap-2 text-xs text-zinc-400">
                <span aria-hidden="true" className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                </span>
                目前可接新项目
              </p>
            </div>
          </div>
        </Reveal>

        {/* 底栏与社交链接 */}
        <div className="mt-16 flex flex-col gap-5 border-t border-white/10 pt-8 text-xs text-zinc-400 sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
          <p>© {CURRENT_YEAR} 林澈. 用 React、TypeScript 与 Tailwind CSS 构建。</p>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <a
                href="https://github.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md transition-colors duration-300 hover:text-white"
              >
                GitHub
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
                <span className="sr-only">（在新标签页打开）</span>
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md transition-colors duration-300 hover:text-white"
              >
                LinkedIn
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
                <span className="sr-only">（在新标签页打开）</span>
              </a>
            </li>
            <li>
              <a
                href="mailto:hello@linche.dev"
                className="inline-flex items-center gap-1.5 rounded-md transition-colors duration-300 hover:text-white"
              >
                Email
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}