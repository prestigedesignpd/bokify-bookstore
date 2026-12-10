import { motion } from 'framer-motion'
import { ArrowRight, Flame, ShoppingCart, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  getAuthorDetailPath,
  getBookDetailPath,
  routePaths,
} from '@/app/router/paths'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { SaveBookButton } from '@/features/customer/components/SaveBookButton'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import type { BookWithRelations } from '../types/catalog.types'

type CollectionShowcaseSectionProps = {
  variant: 'bestsellers' | 'new-arrivals'
  books: BookWithRelations[]
  isLoading: boolean
}

export function CollectionShowcaseSection({
  variant,
  books,
  isLoading,
}: CollectionShowcaseSectionProps) {
  const addItem = useCartStore((state) => state.addItem)

  const isBestsellers = variant === 'bestsellers'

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
          <span className="font-medium text-foreground">
            {isBestsellers ? 'Bestsellers' : 'New Arrivals'}
          </span>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tinted px-3.5 py-1 text-[0.6875rem] font-semibold tracking-wider text-primary uppercase">
            {isBestsellers ? (
              <Flame className="size-3.5" />
            ) : (
              <Sparkles className="size-3.5" />
            )}
            {isBestsellers ? 'Most Loved Editions' : 'Fresh From The Press'}
          </span>
          <h1 className="mt-3.5 font-heading text-[2rem] leading-[1.08] font-semibold tracking-[-0.025em] text-foreground sm:text-[2.625rem] lg:text-[3.125rem]">
            {isBestsellers ? 'Bokify Bestsellers' : 'New Arrivals'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
            {isBestsellers
              ? 'Our highest-rated, most-collected hardcovers and paperbacks chosen by readers this season.'
              : 'Discover newly printed literary debuts, quiet poetry, and fresh collector editions.'}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="mt-4 h-3.5 w-24" />
                <Skeleton className="mt-2 h-5 w-36" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
            {books.map((book, index) => (
              <motion.article
                key={book.id}
                layout
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={defaultViewport}
                transition={{
                  duration: 0.42,
                  delay: Math.min(index * 0.04, 0.24),
                  ease: EDITORIAL_EASE,
                  layout: tactileSpring,
                }}
                className="group flex flex-col text-center"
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
                      className="h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(13,17,16,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </Link>

                  <span className="absolute top-2.5 left-2.5 rounded-full bg-card/95 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-primary shadow-xs backdrop-blur-xs">
                    {isBestsellers
                      ? `#${String(index + 1).padStart(2, '0')}`
                      : 'New'}
                  </span>

                  <SaveBookButton
                    bookId={book.id}
                    bookTitle={book.title}
                    className="absolute top-2.5 right-2.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                  />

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

                <Link
                  to={getAuthorDetailPath(book.author.slug)}
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="mt-3.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-primary sm:mt-4 sm:text-xs"
                >
                  {book.author.name}
                </Link>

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
          </div>
        )}

        <div className="mt-12 text-center">
          <Button
            variant="outline"
            render={
              <Link
                to={routePaths.shop}
                onClick={() => window.scrollTo({ top: 0 })}
              />
            }
            className="h-10 rounded-full px-6 text-sm font-medium"
          >
            Explore All Books in Shop
            <ArrowRight className="ml-1.5 size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
