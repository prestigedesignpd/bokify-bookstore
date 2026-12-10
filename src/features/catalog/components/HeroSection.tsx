import type { MouseEvent } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion'
import lightToSuccessImg from '@/assets/books-images/light-to-success.jpg'
import mysteryAtCoveImg from '@/assets/books-images/mystery-at-cove-001.jpg'
import { Button } from '@/components/ui/button'
import { useStorefrontConfig } from '@/features/admin/hooks/useStorefrontConfig'
import { useAdminDataStore } from '@/features/admin/store/useAdminDataStore'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

type HeroSectionProps = {
  onShopNow: () => void
}

export function HeroSection({ onShopNow }: HeroSectionProps) {
  const localHomepage = useAdminDataStore((state) => state.homepageContent)
  const { data: storefrontConfig } = useStorefrontConfig()
  const homepageContent = storefrontConfig?.homepageContent ?? localHomepage
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20 })

  const backBookX = useTransform(smoothX, [-1, 1], [-10, 10])
  const backBookY = useTransform(smoothY, [-1, 1], [-8, 8])
  const backBookRotate = useTransform(smoothX, [-1, 1], [-15, -9])

  const frontBookX = useTransform(smoothX, [-1, 1], [12, -12])
  const frontBookY = useTransform(smoothY, [-1, 1], [8, -8])
  const frontBookRotate = useTransform(smoothX, [-1, 1], [7, 13])

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointerX.set(nx)
    pointerY.set(ny)
  }

  const handleMouseLeave = () => {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden bg-surface-tinted"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-primary/8 blur-3xl"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-6 pb-14 sm:px-6 md:pt-12 md:pb-20 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-14 lg:pb-24">
        <div className="text-center lg:col-span-6 lg:text-left">
          <div className="inline-flex items-center justify-center gap-2.5 text-xs font-medium tracking-wide text-foreground/80 sm:text-sm lg:justify-start">
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              className="h-[2px] w-6 origin-left rounded-full bg-primary"
            />
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: EDITORIAL_EASE }}
            >
              {homepageContent.hero_badge}
            </motion.span>
          </div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EDITORIAL_EASE }}
              className="mx-auto mt-4 max-w-xl font-heading text-[2.125rem] leading-[1.08] font-semibold tracking-[-0.03em] text-foreground sm:text-[3.25rem] lg:mx-0 lg:max-w-none lg:text-[4rem] xl:text-[4.375rem]"
            >
              {homepageContent.hero_title}
            </motion.h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.26, ease: EDITORIAL_EASE }}
            className="mt-7 flex justify-center sm:mt-8 lg:justify-start"
          >
            <Button
              size="lg"
              onClick={onShopNow}
              className="h-11 rounded-md bg-primary px-7 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-emerald-hover hover:shadow-md active:translate-y-0"
            >
              Shop Now
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.14, ease: EDITORIAL_EASE }}
          className="relative flex min-h-[250px] items-center justify-center sm:min-h-[350px] lg:col-span-6 lg:min-h-[410px]"
        >
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative flex items-center justify-center"
          >
            <motion.div
              style={{
                x: backBookX,
                y: backBookY,
                rotate: backBookRotate,
              }}
              whileHover={{ scale: 1.03, transition: tactileSpring }}
              className="relative z-10 -mr-8 translate-y-4 overflow-hidden rounded-md border border-black/10 bg-white shadow-[0_24px_48px_-12px_rgba(13,17,16,0.32)] sm:-mr-12 sm:translate-y-6"
            >
              <img
                src={lightToSuccessImg}
                alt="Light to Success book cover"
                decoding="async"
                fetchPriority="high"
                className="h-46 w-32 object-cover sm:h-72 sm:w-50 lg:h-82 lg:w-58"
              />
            </motion.div>

            <motion.div
              style={{
                x: frontBookX,
                y: frontBookY,
                rotate: frontBookRotate,
              }}
              whileHover={{ scale: 1.03, transition: tactileSpring }}
              className="relative z-20 -translate-y-3 overflow-hidden rounded-md border border-black/10 bg-white shadow-[0_28px_56px_-12px_rgba(13,17,16,0.38)] sm:-translate-y-4"
            >
              <img
                src={mysteryAtCoveImg}
                alt="Mystery at Cove book cover"
                decoding="async"
                fetchPriority="high"
                className="h-50 w-35 object-cover sm:h-76 sm:w-54 lg:h-86 lg:w-62"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
