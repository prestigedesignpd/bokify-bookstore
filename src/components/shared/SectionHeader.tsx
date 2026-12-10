import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from 'cn'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

type SectionHeaderProps = {
  title: string
  action?: ReactNode
  className?: string
}

export function SectionHeader({ title, action, className }: SectionHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={defaultViewport}
      transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
      className={cn('mx-auto max-w-2xl text-center', className)}
    >
      <h2 className="font-heading text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.02em] text-foreground sm:text-[2.125rem] lg:text-[2.5rem]">
        {title}
      </h2>
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={defaultViewport}
        transition={{ duration: 0.55, delay: 0.12, ease: EDITORIAL_EASE }}
        className="mx-auto mt-3 h-[2px] w-10 origin-center rounded-full bg-primary/70"
      />
      {action ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={defaultViewport}
          transition={{ duration: 0.4, delay: 0.14, ease: EDITORIAL_EASE }}
          className="mt-4 flex justify-center"
        >
          {action}
        </motion.div>
      ) : null}
    </motion.div>
  )
}
