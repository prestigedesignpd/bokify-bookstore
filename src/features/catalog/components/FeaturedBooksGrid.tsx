import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingCart, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StarRating } from '@/components/shared/StarRating'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { Author, BookWithRelations, Category } from '../types/catalog.types'

type FeaturedBooksGridProps = {
  allBooks: BookWithRelations[]
  featuredBooks: BookWithRelations[]
  categories: Category[]
  authors: Author[]
  isLoading: boolean
}

export function FeaturedBooksGrid({
  allBooks,
  featuredBooks,
  categories,
  authors,
  isLoading,
}: FeaturedBooksGridProps) {
  const searchQuery = useCatalogFilterStore((state) => state.searchQuery)
  const categorySlug = useCatalogFilterStore((state) => state.categorySlug)
  const authorSlug = useCatalogFilterStore((state) => state.authorSlug)
  const discountedOnly = useCatalogFilterStore((state) => state.discountedOnly)
  const clearFilters = useCatalogFilterStore((state) => state.clearFilters)

  const addItem = useCartStore((state) => state.addItem)

  const hasActiveFilters = Boolean(
    searchQuery.trim() || categorySlug || authorSlug || discountedOnly,
  )

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const displayedBooks = hasActiveFilters
    ? allBooks.filter((book) => {
        if (categorySlug && book.category.slug !== categorySlug) return false
        if (authorSlug && book.author.slug !== authorSlug) return false
        if (discountedOnly && !book.compare_at_price_cents) return false
        if (normalizedQuery) {
          const matchesTitle = book.title.toLowerCase().includes(normalizedQuery)
          const matchesAuthor = book.author.name
            .toLowerCase()
            .includes(normalizedQuery)
          const matchesCategory = book.category.name
            .toLowerCase()
            .includes(normalizedQuery)
          if (!matchesTitle && !matchesAuthor && !matchesCategory) return false
        }
        return true
      })
    : featuredBooks

  const activeCategoryName = categories.find(
    (category) => category.slug === categorySlug,
  )?.name
  const activeAuthorName = authors.find(
    (author) => author.slug === authorSlug,
  )?.name

  const handleQuickAdd = (book: BookWithRelations) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    toast.success(`Added "${book.title}" to cart`)
  }

  return (
    <section id="featured" className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Featured Product" />

        <AnimatePresence>
          {hasActiveFilters ? (
            <motion.div
              key="filter-chips"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="mt-5 flex flex-wrap items-center justify-center gap-2"
            >
              {activeCategoryName ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Category: {activeCategoryName}
                </Badge>
              ) : null}
              {activeAuthorName ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Author: {activeAuthorName}
                </Badge>
              ) : null}
              {discountedOnly ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  On Sale
                </Badge>
              ) : null}
              {searchQuery.trim() ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                </Badge>
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-7 gap-1 text-xs text-primary hover:text-brand-emerald-hover"
              >
                <X className="size-3.5" />
                Clear filters
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {isLoading ? (
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:mt-11 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="mt-4 h-3.5 w-24" />
                <Skeleton className="mt-2 h-5 w-36" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : displayedBooks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center"
          >
            <h3 className="font-heading text-lg font-semibold text-foreground">
              No matching books found
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Try clearing your search or choosing another category.
            </p>
            <Button
              variant="outline"
              onClick={clearFilters}
              className="mt-5 rounded-md"
            >
              Reset Filters
            </Button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12"
          >
            <AnimatePresence mode="popLayout">
              {displayedBooks.map((book, index) => (
                <motion.article
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  viewport={defaultViewport}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: EDITORIAL_EASE,
                    layout: tactileSpring,
                  }}
                  className="group flex h-full flex-col text-center"
                >
                  <div className="relative flex aspect-[2/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-card transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                    <Link
                      to={getBookDetailPath(book.slug)}
                      onClick={() => window.scrollTo({ top: 0 })}
                      className="flex h-full w-full items-center justify-center"
                      aria-label={`View details for ${book.title}`}
                    >
                      <img
                        src={book.cover_image_url}
                        alt={book.title}
                        decoding="async"
                        className="h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(13,17,16,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </Link>

                    <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 justify-center opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
                      <Button
                        size="sm"
                        onClick={() => handleQuickAdd(book)}
                        className="h-9 w-full rounded-md bg-foreground/95 text-xs font-medium text-background shadow-md backdrop-blur-xs transition-transform active:scale-97 hover:bg-primary hover:text-primary-foreground"
                      >
                        <ShoppingCart className="mr-1.5 size-3.5" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>

                  <p className="mt-3.5 text-[11px] font-medium text-muted-foreground sm:mt-4 sm:text-xs">
                    {book.author.name}
                  </p>

                  <Link
                    to={getBookDetailPath(book.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="mt-1 line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-[1.0625rem]"
                  >
                    {book.title}
                  </Link>

                  <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs tabular-nums sm:mt-1.5 sm:gap-2 sm:text-sm">
                    <span className="font-medium text-foreground">
                      {formatUsdPrice(book.price_cents)}
                    </span>
                    {book.compare_at_price_cents ? (
                      <span className="text-[11px] text-muted-foreground line-through sm:text-xs">
                        {formatUsdPrice(book.compare_at_price_cents)}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-1.5 flex justify-center sm:mt-2">
                    <StarRating rating={book.rating} />
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  )
}
