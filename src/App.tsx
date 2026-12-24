import { MotionConfig } from 'framer-motion'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Projects } from './components/Projects'

/**
 * 应用入口组件：组合导航、Hero、项目展示与联系方式。
 * MotionConfig 会遵循系统的“减少动态效果”设置。
 */
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-ink text-white">
        {/* 键盘用户跳转入口 */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
        >
          跳到主要内容
        </a>

        <Header />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero />
          <Projects />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}

export default App