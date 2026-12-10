import { motion } from 'framer-motion'
import { ArrowRight, Award, BookMarked, Store } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { routePaths } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

export function OurMissionSection() {
  const navigate = useNavigate()

  const missionCards = [
    {
      icon: BookMarked,
      title: 'Best Bookstore',
      description:
        'Books Explore More: your go-to destination for a curated treasure trove of reading wonders.',
      onClick: () => {
        navigate(routePaths.shop)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      },
      ariaLabel: 'Browse Best Bookstore catalog',
    },
    {
      icon: Award,
      title: 'Trusted Seller',
      description:
        'Quality editions with confidence, knowing you are shopping with a trusted independent seller.',
      onClick: () => {
        navigate(routePaths.home)
        setTimeout(() => {
          document
            .querySelector('#top-sales')
            ?.scrollIntoView({ behavior: 'smooth' })
        }, 80)
      },
      ariaLabel: 'View Top Sales This Week',
    },
    {
      icon: Store,
      title: 'Expand Store',
      description:
        'Thoughtfully expanding our shelves and local reading rooms to serve curious readers everywhere.',
      onClick: () => {
        navigate(routePaths.contact)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      },
      ariaLabel: 'Visit our bookstore locations',
    },
  ]

  return (
    <section className="py-10 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Our Mission" />

        <div className="mt-9 grid grid-cols-1 gap-5 md:mt-10 md:grid-cols-3 md:gap-6">
          {missionCards.map(
            ({ icon: Icon, title, description, onClick, ariaLabel }, index) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{
                  duration: 0.45,
                  delay: index * 0.08,
                  ease: EDITORIAL_EASE,
                }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-tinted p-6 text-center transition-colors hover:bg-accent/55 sm:p-7 md:text-left"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <div>
                  <Icon
                    className="mx-auto size-10 text-foreground transition-transform duration-300 group-hover:-translate-y-1 group-hover:text-primary md:mx-0"
                    strokeWidth={1.45}
                  />
                  <h3 className="mt-4 font-heading text-xl font-semibold text-foreground sm:mt-5">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>

                <div className="mt-6 flex justify-center md:justify-start">
                  <button
                    type="button"
                    onClick={onClick}
                    aria-label={ariaLabel}
                    className="inline-flex h-9 w-12 cursor-pointer items-center justify-center rounded-md bg-white text-foreground shadow-2xs ring-1 ring-border/70 transition-all group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary"
                  >
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </motion.div>
            ),
          )}
        </div>
      </div>
    </section>
  )
}
