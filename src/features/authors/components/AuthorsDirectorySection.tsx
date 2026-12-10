import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { getAuthorDetailPath, routePaths } from '@/app/router/paths'
import { Skeleton } from '@/components/ui/skeleton'
import type { Author } from '@/features/catalog/types/catalog.types'
import { formatBookCount } from '@/lib/format'
import { EDITORIAL_EASE } from '@/lib/motion'

type AuthorsDirectorySectionProps = {
  authors: Author[]
  bookCountByAuthorSlug: Record<string, number>
  isLoading: boolean
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function AuthorsDirectorySection({
  authors,
  bookCountByAuthorSlug,
  isLoading,
}: AuthorsDirectorySectionProps) {
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>(
    {},
  )

  return (
    <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center justify-center gap-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">Authors</span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-tinted px-3.5 py-1 text-[0.6875rem] font-semibold tracking-wider text-primary uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            All Authors
          </span>
        </motion.div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-2 gap-5 sm:gap-6 md:grid-cols-4 lg:gap-8">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="size-30 rounded-full sm:size-40 lg:size-46" />
                <Skeleton className="mt-4 h-3.5 w-20" />
                <Skeleton className="mt-2 h-5 w-32" />
              </div>
            ))}
          </div>
        ) : authors.length === 0 ? (
          <div className="mt-10 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Authors will appear here once published.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:mt-12 md:grid-cols-4 lg:gap-x-8 lg:gap-y-12">
            {authors.map((author, index) => {
              const showImage =
                Boolean(author.avatar_url) && !failedImageIds[author.id]

              return (
                <motion.div
                  key={author.id}
                  initial={{ opacity: 0, y: 18, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{
                    duration: 0.48,
                    delay: Math.min(index * 0.06, 0.24),
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <Link
                    to={getAuthorDetailPath(author.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="group flex flex-col items-center text-center"
                  >
                    <div className="relative size-30 overflow-hidden rounded-full bg-surface-tinted shadow-sm ring-1 ring-black/8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:shadow-md group-hover:ring-2 group-hover:ring-primary/60 sm:size-40 lg:size-46">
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

                    <span className="mt-3.5 text-xs font-medium text-muted-foreground sm:mt-4">
                      {formatBookCount(
                        bookCountByAuthorSlug[author.slug] ?? 0,
                      )}
                    </span>
                    <span className="mt-1 font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-primary sm:text-lg">
                      {author.name}
                    </span>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
