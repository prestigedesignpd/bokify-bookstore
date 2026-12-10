import { useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion'
import { ArrowUp } from 'lucide-react'
import { tactileSpring } from '@/lib/motion'

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setVisible(latest > 340)
  })

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          key="scroll-to-top"
          type="button"
          aria-label="Go to top"
          initial={{ opacity: 0, scale: 0.75, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 14 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.92 }}
          transition={tactileSpring}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-4 bottom-20 z-30 flex size-11 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-lg transition-colors hover:bg-foreground/90 md:right-6 md:bottom-6 md:size-12"
        >
          <svg
            viewBox="0 0 48 48"
            className="pointer-events-none absolute inset-0 size-full -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r="21"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="2.5"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="21"
              fill="none"
              stroke="#22C57E"
              strokeWidth="2.5"
              strokeLinecap="round"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          <ArrowUp className="relative z-10 size-4.5" />
        </motion.button>
      ) : null}
    </AnimatePresence>
  )
}
