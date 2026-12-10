import { motion } from 'framer-motion'
import { ArrowRight, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { SaveBookButton } from '@/features/customer/components/SaveBookButton'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import type { BookWithRelations } from '../types/catalog.types'

type HomeBookShowcaseSectionProps = {
  id: string
  title: string
  ctaLabel: string
  ctaTo: string
  books: BookWithRelations[]
  isLoading: boolean
  emptyMessage: string
}

export function HomeBookShowcaseSection({
  id,
  title,
  ctaLabel,
  ctaTo,
  books,
  isLoading,
  emptyMessage,
}: HomeBookShowcaseSectionProps) {
  const addItem = useCartStore((state) => state.addItem)
  const visibleBooks = books.slice(0, 4)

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
    <section id={id} className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title={title}
          action={
            <Button
              render={
                <Link
                  to={ctaTo}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                />
              }
              className="h-9.5 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97"
            >
              {ctaLabel}
              <ArrowRight className="ml-1 size-4" />
            </Button>
          }
        />

        {isLoading ? (
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-7 lg:overflow-visible lg:px-0 lg:py-0">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="flex w-[196px] shrink-0 snap-start flex-col items-center sm:w-[220px] lg:w-auto"
              >
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="mt-4 h-3.5 w-24" />
                <Skeleton className="mt-2 h-5 w-36" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : visibleBooks.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-7 lg:overflow-visible lg:px-0 lg:py-0">
            {visibleBooks.map((book, index) => (
              <motion.article
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{
                  duration: 0.45,
                  delay: (index % 4) * 0.06,
                  ease: EDITORIAL_EASE,
                }}
                className="group flex h-full w-[196px] shrink-0 snap-start flex-col items-center text-center sm:w-[220px] lg:w-auto"
              >
                <div className="relative aspect-[2/3] w-full shrink-0 overflow-hidden rounded-sm bg-card">
                  <Link
                    to={getBookDetailPath(book.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="flex h-full w-full items-center justify-center overflow-hidden rounded-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.03]"
                    aria-label={`View ${book.title}`}
                  >
                    <img
                      src={book.cover_image_url}
                      alt={book.title}
                      className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(13,17,16,0.16)]"
                      loading="lazy"
                    />
                  </Link>

                  <SaveBookButton
                    bookId={book.id}
                    bookTitle={book.title}
                    className="absolute top-2 right-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
                  />

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={tactileSpring}
                    onClick={() => handleQuickAdd(book)}
                    className="absolute inset-x-3 bottom-3 hidden cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-ink/90 py-2 text-xs font-medium text-white opacity-0 shadow-md backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 hover:bg-primary sm:flex"
                  >
                    <ShoppingCart className="size-3.5" />
                    Quick Add
                  </motion.button>
                </div>

                <p className="mt-4 h-4 text-xs font-medium text-muted-foreground">
                  {book.author.name}
                </p>

                <Link
                  to={getBookDetailPath(book.slug)}
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="mt-1 line-clamp-1 h-6 font-heading text-base font-semibold text-foreground transition-colors hover:text-primary"
                >
                  {book.title}
                </Link>

                <div className="mt-1 h-5 flex flex-wrap items-center justify-center gap-1.5 text-sm">
                  <span className="font-semibold tabular-nums text-foreground">
                    {formatUsdPrice(book.price_cents)}
                  </span>
                  {book.compare_at_price_cents ? (
                    <span className="text-xs tabular-nums text-muted-foreground line-through">
                      {formatUsdPrice(book.compare_at_price_cents)}
                    </span>
                  ) : null}
                </div>

                <StarRating rating={book.rating} className="mt-1.5" />
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
