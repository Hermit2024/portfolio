import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, Mail, MapPin, Sparkles } from 'lucide-react'

/** 与页面其他入场动画保持一致的缓出曲线 */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** 首页展示的简短履历数据 */
const metrics = [
  { value: '6+', label: '年产品设计与开发' },
  { value: '30+', label: '个上线项目' },
  { value: '4', label: '个长期开源作品' },
]

/**
 * 首页 Hero 区域：大标题、个人简介、操作入口与插画头像。
 * 桌面端左右分栏，移动端按「文字 → 头像 → 数据」顺序自然堆叠。
 */
export function Hero() {
  const prefersReducedMotion = useReducedMotion()

  // 统一的入场动画参数；开启“减少动态效果”时直接显示最终状态
  const enter = (delay = 0) => ({
    initial: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: prefersReducedMotion ? 0 : 0.8,
      delay: prefersReducedMotion ? 0 : delay,
      ease: EASE,
    },
  })

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden pb-20 pt-32 sm:pb-24 sm:pt-36 lg:pb-28 lg:pt-40"
    >
      {/* 背景装饰：网格、柔光与颗粒纹理 */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-grid absolute inset-0 opacity-70" />
        <div className="absolute -right-32 -top-28 size-[34rem] rounded-full bg-fuchsia-600/[0.18] blur-[130px]" />
        <div className="absolute -left-48 top-1/3 size-[28rem] rounded-full bg-cyan-500/[0.09] blur-[120px]" />
        <div className="bg-noise absolute inset-0 opacity-[0.04]" />
        <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-y-12">
          {/* 文案区 */}
          <div className="lg:col-start-1 lg:row-start-1">
            <motion.p
              {...enter(0.05)}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-zinc-300 backdrop-blur-md"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-linear-to-r from-fuchsia-400 to-cyan-300"
              />
              独立开发者 / 界面设计师
            </motion.p>

            <motion.h1
              id="hero-heading"
              {...enter(0.12)}
              className="mt-7 font-display text-[2.8rem] font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-6xl lg:text-[3.75rem] xl:text-[4.75rem]"
            >
              <span className="block">把想法，</span>
              <span className="block">
                做成<span className="text-gradient">有温度</span>的
              </span>
              <span className="block">产品。</span>
            </motion.h1>

            <motion.p
              {...enter(0.2)}
              className="mt-7 max-w-[34rem] text-[15px] leading-8 text-zinc-400 sm:text-base lg:text-[16.5px]"
            >
              我是林澈，一名在<span className="text-zinc-200">设计与代码</span>
              之间来回走动的独立开发者。过去 6 年，我帮团队把模糊的想法，变成清晰、好用、让人愿意反复打开的数字产品。
            </motion.p>

            <motion.div {...enter(0.28)} className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#projects"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-linear-to-r from-fuchsia-500 via-violet-500 to-cyan-500 px-6 text-sm font-semibold text-white shadow-[0_14px_40px_-14px_rgba(217,70,239,0.8)] transition duration-300 hover:brightness-110"
              >
                查看精选项目
                <ArrowDown
                  aria-hidden="true"
                  className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>
              <a
                href="mailto:hello@linche.dev"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-6 text-sm font-medium text-zinc-200 backdrop-blur transition-colors duration-300 hover:border-white/25 hover:bg-white/[0.07] hover:text-white"
              >
                <Mail aria-hidden="true" className="size-4 text-zinc-400 transition-colors group-hover:text-white" />
                和我聊聊
              </a>
            </motion.div>
          </div>

          {/* 头像视觉区 */}
          <motion.div
            {...enter(0.24)}
            className="relative mx-auto w-full max-w-[350px] sm:max-w-[400px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[420px] lg:self-center"
          >
            {/* 背后的柔光与几何装饰 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-10 -z-10 h-[80%] rounded-full bg-linear-to-tr from-fuchsia-500/25 via-violet-500/10 to-cyan-400/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -left-7 top-24 -z-10 hidden size-24 rounded-full border border-white/10 lg:block"
            />
            <div
              aria-hidden="true"
              className="absolute -right-8 bottom-16 -z-10 hidden size-20 rounded-full border border-dashed border-white/15 sm:block"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-5 left-14 -z-10 h-px w-36 bg-linear-to-r from-transparent via-fuchsia-300/60 to-transparent"
            />

            {/* 渐变描边头像卡片 */}
            <div className="rounded-[2rem] bg-linear-to-br from-white/25 via-white/10 to-white/20 p-px shadow-[0_36px_90px_-32px_rgba(0,0,0,0.95)]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[calc(2rem-1px)] bg-[#101015]">
                <img
                  src="/avatar.svg"
                  alt="林澈的插画头像：戴眼镜的独立开发者"
                  width={800}
                  height={1000}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0a0a0a] via-[#0a0a0a]/15 to-transparent" />

                {/* 接项目状态 */}
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
                  <span className="relative flex size-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                  </span>
                  可接新项目
                </div>

                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-lg font-semibold tracking-tight text-white">
                      林澈
                      <span className="ml-1.5 font-sans text-sm font-normal tracking-normal text-white/65">
                        Lin Che
                      </span>
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-300">
                      <MapPin aria-hidden="true" className="size-3.5 text-zinc-400" />
                      上海 · 远程协作
                    </p>
                  </div>
                  <span className="hidden rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/75 backdrop-blur-md md:inline-flex">
                    UI · UX · FE
                  </span>
                </div>
              </div>
            </div>

            {/* 悬浮信息卡 */}
            <motion.div
              {...enter(0.44)}
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 top-20 z-20 hidden sm:block lg:-right-5"
            >
              <div className="animate-float flex items-center gap-3 rounded-2xl border border-white/12 bg-[#121218]/80 p-3 pr-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
                <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-fuchsia-400 to-violet-600 text-white shadow-lg shadow-fuchsia-950/40">
                  <Sparkles className="size-4" />
                </span>
                <span>
                  <span className="block font-display text-xs font-semibold tracking-tight text-white">
                    设计 × 代码
                  </span>
                  <span className="mt-1 block text-[11px] text-zinc-400">从界面到上线</span>
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* 数据概览 */}
          <motion.div {...enter(0.34)} className="lg:col-start-1 lg:row-start-2">
            <dl className="grid grid-cols-3 gap-5 border-t border-white/10 pt-7 sm:gap-8">
              {metrics.map((metric) => (
                <div key={metric.label} className="flex flex-col-reverse">
                  <dt className="mt-1.5 text-[11px] leading-5 text-zinc-400 sm:text-xs">
                    {metric.label}
                  </dt>
                  <dd className="font-display text-[1.75rem] font-semibold tracking-tight text-white sm:text-3xl">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  )
}