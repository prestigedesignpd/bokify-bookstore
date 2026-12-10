import { motion } from 'framer-motion'
import dawnTomorrowImg from '@/assets/books-images/Dawn tomorrow.jpg'
import forbiddenForestImg from '@/assets/books-images/forbidden-forest.jpg'
import writtenInStoryImg from '@/assets/books-images/written-in-the-story.jpg'
import { Button } from '@/components/ui/button'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

type PromoBannersProps = {
  onExploreDiscounts: () => void
  onExploreCategories: () => void
}

export function PromoBanners({
  onExploreDiscounts,
  onExploreCategories,
}: PromoBannersProps) {
  return (
    <section className="py-8 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="group relative flex flex-col-reverse items-center justify-between gap-5 overflow-hidden rounded-xl bg-[#EDF4F0] p-6 text-center transition-shadow duration-300 hover:shadow-md sm:min-h-56 sm:flex-row sm:p-8 sm:text-left"
          >
            <div className="relative z-10 sm:max-w-[58%]">
              <h3 className="font-heading text-xl leading-snug font-semibold text-foreground sm:text-2xl">
                Get 15% off For All new Book
              </h3>
              <Button
                onClick={onExploreDiscounts}
                className="mt-4 h-9 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97 sm:mt-5"
              >
                Shop now
              </Button>
            </div>
            <div className="relative z-10 shrink-0 overflow-hidden rounded-md bg-white shadow-[0_18px_36px_-10px_rgba(13,17,16,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:-rotate-3 group-hover:scale-[1.04]">
              <img
                src={forbiddenForestImg}
                alt="Forbidden Forest promotional edition"
                className="h-36 w-24 object-cover sm:h-44 sm:w-30"
                loading="lazy"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.5, delay: 0.1, ease: EDITORIAL_EASE }}
            className="group relative flex flex-col-reverse items-center justify-between gap-5 overflow-hidden rounded-xl bg-[#F3EFEA] p-6 text-center transition-shadow duration-300 hover:shadow-md sm:min-h-56 sm:flex-row sm:p-8 sm:text-left"
          >
            <div className="relative z-10 sm:max-w-[56%]">
              <h3 className="font-heading text-xl leading-snug font-semibold text-foreground sm:text-2xl">
                Find Book for All Ages
              </h3>
              <Button
                onClick={onExploreCategories}
                className="mt-4 h-9 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97 sm:mt-5"
              >
                Shop now
              </Button>
            </div>
            <div className="relative z-10 flex shrink-0 items-end">
              <div className="relative z-20 overflow-hidden rounded-md bg-white shadow-[0_18px_36px_-10px_rgba(13,17,16,0.32)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:-rotate-3">
                <img
                  src={dawnTomorrowImg}
                  alt="Dawn Tomorrow curated book"
                  className="h-36 w-24 object-cover sm:h-44 sm:w-30"
                  loading="lazy"
                />
              </div>
              <div className="relative z-10 -ml-5 rotate-12 overflow-hidden rounded-md bg-white shadow-lg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5 group-hover:-translate-y-1 group-hover:rotate-17 sm:-ml-6">
                <img
                  src={writtenInStoryImg}
                  alt="Written in the Story book"
                  className="h-32 w-22 object-cover sm:h-40 sm:w-26"
                  loading="lazy"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
