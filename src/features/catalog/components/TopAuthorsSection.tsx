import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { getAuthorDetailPath, routePaths } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatBookCount } from '@/lib/format'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { Author } from '../types/catalog.types'

type TopAuthorsSectionProps = {
  authors: Author[]
  bookCountByAuthorSlug?: Record<string, number>
  isLoading: boolean
  onSelectAuthor: (slug: string | null) => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function TopAuthorsSection({
  authors,
  bookCountByAuthorSlug,
  isLoading,
  onSelectAuthor,
}: TopAuthorsSectionProps) {
  const activeAuthorSlug = useCatalogFilterStore((state) => state.authorSlug)
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>(
    {},
  )

  return (
    <section id="authors" className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Top Author"
          action={
            <Button
              render={<Link to={routePaths.authors} />}
              className="h-9.5 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97"
            >
              All Authors
              <ArrowRight className="ml-1 size-4" />
            </Button>
          }
        />

        {isLoading ? (
          <div className="mt-10 grid grid-cols-2 gap-5 sm:gap-6 md:grid-cols-4 lg:gap-8">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="size-30 rounded-full sm:size-40 lg:size-46" />
                <Skeleton className="mt-4 h-3.5 w-20" />
                <Skeleton className="mt-2 h-5 w-32" />
              </div>
            ))}
          </div>
        ) : authors.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Featured authors will appear here once published.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-5 sm:gap-6 md:mt-12 md:grid-cols-4 lg:gap-8">
            {authors.map((author, index) => {
              const isSelected = activeAuthorSlug === author.slug
              const showImage =
                Boolean(author.avatar_url) && !failedImageIds[author.id]

              return (
                <motion.button
                  key={author.id}
                  type="button"
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{
                    duration: 0.48,
                    delay: index * 0.07,
                    ease: EDITORIAL_EASE,
                  }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    onSelectAuthor(isSelected ? null : author.slug)
                  }
                  className="group flex cursor-pointer flex-col items-center text-center"
                >
                  <div className="relative">
                    {isSelected ? (
                      <motion.span
                        layoutId="active-author-ring"
                        transition={tactileSpring}
                        className="pointer-events-none absolute -inset-1.5 rounded-full ring-2 ring-primary"
                      />
                    ) : null}

                    <div
                      className={cn(
                        'relative size-30 overflow-hidden rounded-full bg-surface-tinted shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:shadow-md sm:size-40 lg:size-46',
                        'ring-1 ring-black/8 group-hover:ring-2 group-hover:ring-primary/60',
                      )}
                    >
                      {showImage ? (
                        <img
                          src={author.avatar_url ?? undefined}
                          alt={author.name}
                          onError={() =>
                            setFailedImageIds((prev) => ({
                              ...prev,
                              [author.id]: true,
                            }))
                          }
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1110] to-[#0E7C4D] text-white">
                          <span className="font-heading text-2xl font-semibold tracking-tight sm:text-4xl">
                            {getInitials(author.name)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="mt-3.5 text-xs font-medium text-muted-foreground sm:mt-4">
                    {formatBookCount(
                      bookCountByAuthorSlug?.[author.slug] ?? author.book_count,
                    )}
                  </span>
                  <Link
                    to={getAuthorDetailPath(author.slug)}
                    onClick={(event) => {
                      event.stopPropagation()
                      window.scrollTo({ top: 0 })
                    }}
                    className="mt-1 font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary hover:underline sm:text-lg"
                  >
                    {author.name}
                  </Link>
                </motion.button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
