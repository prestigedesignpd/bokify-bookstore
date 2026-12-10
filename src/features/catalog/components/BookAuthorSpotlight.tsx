import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import jonathanAvatar from '@/assets/authors/jonathan-jackson.jpg'
import simonAvatar from '@/assets/authors/simon-chevallier.png'
import suzanneAvatar from '@/assets/authors/suzanne-den-broek.jpg'
import { routePaths } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { Author } from '../types/catalog.types'

type BookAuthorSpotlightProps = {
  author: Author
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function BookAuthorSpotlight({ author }: BookAuthorSpotlightProps) {
  const navigate = useNavigate()
  const setAuthorSlug = useCatalogFilterStore((state) => state.setAuthorSlug)
  const clearFilters = useCatalogFilterStore((state) => state.clearFilters)

  const handleViewAuthorBooks = () => {
    setAuthorSlug(author.slug)
    navigate(routePaths.shop)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBrowseAll = () => {
    clearFilters()
    navigate(routePaths.shop)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section id="about-author" className="py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="About Author" />

        <div className="mt-10 grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
          {/* Left Author Portrait + Overlapping Rating Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            className="relative mx-auto w-full max-w-md md:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl bg-surface-tinted shadow-md">
              {author.avatar_url ? (
                <img
                  src={author.avatar_url}
                  alt={author.name}
                  className="aspect-[4/4.3] w-full object-cover object-top"
                  loading="lazy"
                />
              ) : (
                <div className="flex aspect-[4/4.3] w-full items-center justify-center bg-gradient-to-br from-[#0D1110] to-[#0E7C4D] text-white">
                  <span className="font-heading text-6xl font-semibold tracking-tight">
                    {getInitials(author.name)}
                  </span>
                </div>
              )}

              <span className="absolute top-4 left-4 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-xs">
                No.1 Best Seller Author
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 shadow-lg sm:absolute sm:right-4 sm:-bottom-5 sm:mt-0">
              <div className="flex -space-x-2">
                {[simonAvatar, suzanneAvatar, jonathanAvatar].map(
                  (avatar, idx) => (
                    <img
                      key={idx}
                      src={avatar}
                      alt=""
                      className="size-8 rounded-full border-2 border-card object-cover object-top"
                      loading="lazy"
                    />
                  ),
                )}
              </div>
              <div>
                <StarRating rating={4.9} />
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                  Average Rating 4.9
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Bio & Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
            className="text-center md:col-span-6 md:text-left"
          >
            <span className="text-xs font-semibold tracking-wider text-primary uppercase">
              Meet the Author
            </span>
            <h3 className="mt-2 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              {author.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {author.bio ??
                'A storytelling powerhouse weaving atmospheric settings, memorable voices, and gripping emotional turns into every page.'}
            </p>

            <div className="mt-6 flex items-center justify-center gap-10 md:justify-start">
              <div>
                <p className="font-heading text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                  {author.book_count.toLocaleString('en-US')}
                </p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  Books Published
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                  09+
                </p>
                <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                  Best Seller Awards
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <Button
                onClick={handleViewAuthorBooks}
                className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
              >
                Author Books
              </Button>
              <Button
                variant="outline"
                onClick={handleBrowseAll}
                className="h-10 rounded-md px-6 text-sm font-medium"
              >
                Shop All
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
