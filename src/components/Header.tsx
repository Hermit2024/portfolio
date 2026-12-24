import { ArrowUpRight } from 'lucide-react'
import { useEffect, useState } from 'react'

/**
 * 顶部固定导航。
 * 页面处于顶部时保持透明，滚动后切换为带模糊效果的深色背景，
 * 以免遮挡下方内容的同时保证导航始终清晰可读。
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-white/[0.08] bg-[#0a0a0a]/75 backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* 品牌标识 */}
        <a
          href="#home"
          aria-label="林澈的作品集首页"
          className="group inline-flex items-center gap-3 rounded-xl"
        >
          <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-linear-to-br from-fuchsia-400 via-violet-500 to-cyan-400 font-display text-[15px] font-bold text-[#0a0a0a] shadow-lg shadow-fuchsia-950/30">
            林
            <span className="absolute inset-0 bg-white/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-[15px] font-semibold leading-none tracking-tight text-white">
              林澈<span className="text-fuchsia-300">.</span>
            </span>
            <span className="mt-1.5 text-[9px] font-medium uppercase leading-none tracking-[0.22em] text-zinc-400">
              Design × Code
            </span>
          </span>
        </a>

        <nav aria-label="主导航" className="flex items-center gap-1.5 sm:gap-3">
          <a
            href="#projects"
            className="inline-flex h-10 items-center rounded-full px-3 text-sm text-zinc-400 transition-colors duration-300 hover:bg-white/[0.05] hover:text-white sm:px-4"
          >
            项目
          </a>
          <a
            href="#contact"
            className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-[#0a0a0a] transition-colors duration-300 hover:bg-zinc-200 sm:gap-2 sm:px-5"
          >
            联系我
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </nav>
      </div>
    </header>
  )
}