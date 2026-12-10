import { motion } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'
import type { BookWithRelations } from '../types/catalog.types'

type RelatedAuthorBooksProps = {
  books: BookWithRelations[]
  headingTitle: string
}

export function RelatedAuthorBooks({
  books,
  headingTitle,
}: RelatedAuthorBooksProps) {
  const addItem = useCartStore((state) => state.addItem)

  if (books.length === 0) {
    return null
  }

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
    <section className="py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title={headingTitle} />

        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
          {books.map((book, index) => (
            <motion.article
              key={book.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={defaultViewport}
              transition={{
                duration: 0.45,
                delay: index * 0.06,
                ease: EDITORIAL_EASE,
              }}
              className="group flex flex-col text-center"
            >
              <div className="relative flex aspect-[2/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-card transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                <Link
                  to={getBookDetailPath(book.slug)}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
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

                <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 justify-center opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
                  <Button
                    size="sm"
                    onClick={() => handleQuickAdd(book)}
                    className="h-9 w-full rounded-md bg-foreground/95 text-xs font-medium text-background shadow-md backdrop-blur-xs hover:bg-primary hover:text-primary-foreground"
                  >
                    <ShoppingCart className="mr-1.5 size-3.5" />
                    Add to Cart
                  </Button>
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <StarRating rating={book.rating} />
              </div>

              <Link
                to={getBookDetailPath(book.slug)}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="mt-1.5 line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-[1.0625rem]"
              >
                {book.title}
              </Link>

              <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs tabular-nums sm:text-sm">
                <span className="font-medium text-foreground">
                  {formatUsdPrice(book.price_cents)}
                </span>
                {book.compare_at_price_cents ? (
                  <span className="text-[11px] text-muted-foreground line-through sm:text-xs">
                    {formatUsdPrice(book.compare_at_price_cents)}
                  </span>
                ) : null}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
