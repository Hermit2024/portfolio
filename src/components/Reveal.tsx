import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

/** 与全站视觉节奏一致的缓出曲线 */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

type RevealProps = {
  children: ReactNode
  /** 额外样式，例如高度或网格布局 */
  className?: string
  /** 进入视口后的动画延迟（秒），用于列表错峰出现 */
  delay?: number
  /** 初始位移距离，默认 28px */
  y?: number
}

/**
 * 可复用的滚动入场动画容器。
 * 使用 IntersectionObserver（由 Framer Motion 的 whileInView 提供），
 * 仅在首次进入视口时播放，避免滚动时反复闪烁。
 */
export function Reveal({ children, className, delay = 0, y = 28 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2, margin: '0px 0px -80px 0px' }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.75,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  )
}