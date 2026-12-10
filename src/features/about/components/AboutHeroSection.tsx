import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { BookOpen, Play, Sparkles } from 'lucide-react'
import aboutFlatlayImg from '@/assets/about/about-flatlay.jpg'
import aboutReaderImg from '@/assets/about/about-reader.jpg'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

export function AboutHeroSection() {
  const [storyOpen, setStoryOpen] = useState(false)
  const heroRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start end', 'end start'],
  })

  const flatlayY = useTransform(scrollYProgress, [0, 1], [12, -24])
  const readerY = useTransform(scrollYProgress, [0, 1], [-8, 18])

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden pt-6 pb-12 sm:pt-12 sm:pb-18"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[54%] bg-surface-tinted"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heading + Tall Editorial Flatlay */}
          <div className="text-center lg:col-span-5 lg:text-left">
            <div>
              <div className="inline-flex flex-col items-center lg:items-start">
                <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                  About us
                </span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="mt-1 h-[2px] w-full origin-left rounded-full bg-primary"
                />
              </div>

              <div className="overflow-hidden">
                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.08,
                    ease: EDITORIAL_EASE,
                  }}
                  className="mx-auto mt-4 max-w-md font-heading text-[1.875rem] leading-[1.08] font-semibold tracking-[-0.025em] text-foreground sm:text-[2.5rem] lg:mx-0 lg:max-w-none lg:text-[2.625rem]"
                >
                  Bokify Is Best Choice For You
                </motion.h1>
              </div>
            </div>

            <motion.div
              style={{ y: flatlayY }}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14, ease: EDITORIAL_EASE }}
              className="relative mx-auto mt-7 max-w-sm overflow-hidden rounded-2xl bg-card shadow-lg ring-1 ring-black/5 sm:mt-8 lg:max-w-none"
            >
              <img
                src={aboutFlatlayImg}
                alt="Clothbound forest green book resting on oatmeal linen with morning coffee"
                className="aspect-[3/4] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
              <div className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-foreground/90 px-3.5 py-1.5 text-[11px] font-medium text-background backdrop-blur-xs">
                <span className="mr-1.5 inline-block size-1.5 rounded-full bg-emerald-400" />
                Curated Hardcover Editions
              </div>
            </motion.div>
          </div>

          {/* Right Column: Lifestyle Reading Photo + Story & Watch Video */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <motion.div
              style={{ y: readerY }}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EDITORIAL_EASE }}
              className="overflow-hidden rounded-2xl bg-card shadow-lg ring-1 ring-black/5"
            >
              <img
                src={aboutReaderImg}
                alt="Reader holding an open hardcover book in sunlit armchair"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: EDITORIAL_EASE }}
              className="mx-auto mt-7 max-w-xl sm:mt-8 lg:mx-0"
            >
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                Welcome! We&apos;re passionate about literature and committed to
                sharing the quiet magic of storytelling. Bokify is where you
                discover thoughtfully curated editions, connect with independent
                authors, and build a personal library worth keeping for decades.
              </p>

              <motion.button
                type="button"
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.97 }}
                transition={tactileSpring}
                onClick={() => setStoryOpen(true)}
                className="mt-6 inline-flex cursor-pointer items-center gap-3 text-sm font-semibold text-foreground transition-colors hover:text-primary"
              >
                <span className="relative flex size-11 items-center justify-center">
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0, 0.45] }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute inset-0 rounded-full bg-primary/25"
                  />
                  <span className="relative flex size-10 items-center justify-center rounded-full border-2 border-primary bg-accent text-primary shadow-xs">
                    <Play className="ml-0.5 size-4 fill-primary" />
                  </span>
                </span>
                <span>Watch Video</span>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Story Modal triggered by Watch Video */}
      <Dialog open={storyOpen} onOpenChange={setStoryOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-heading text-2xl">
              <BookOpen className="size-5 text-primary" />
              Inside the Bokify Story
            </DialogTitle>
            <DialogDescription>
              How an independent editorial shelf grew into a reader-first
              bookstore.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            <div className="relative overflow-hidden rounded-xl bg-surface-dark p-6 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                <Sparkles className="size-3.5" />
                Editorial Showcase
              </div>
              <p className="mt-3 font-heading text-xl font-semibold leading-snug">
                &ldquo;Every shelf is hand-curated for enduring prose, tactile
                bindings, and memorable voices.&rdquo;
              </p>
              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/15 pt-4 text-center">
                <div>
                  <p className="font-heading text-lg font-bold text-emerald-400">
                    30+
                  </p>
                  <p className="text-[11px] text-white/70">Annual Picks</p>
                </div>
                <div>
                  <p className="font-heading text-lg font-bold text-emerald-400">
                    1,000+
                  </p>
                  <p className="text-[11px] text-white/70">Author Works</p>
                </div>
                <div>
                  <p className="font-heading text-lg font-bold text-emerald-400">
                    3
                  </p>
                  <p className="text-[11px] text-white/70">Bookshops</p>
                </div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              From debut literary fiction to archival hardcovers, our editors
              read every volume on our shelves so you can discover your next
              favorite story with confidence.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
