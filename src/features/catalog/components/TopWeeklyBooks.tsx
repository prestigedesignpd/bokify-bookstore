import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath } from '@/app/router/paths'
import { SectionHeader } from '@/components/shared/SectionHeader'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import type { BookWithRelations } from '../types/catalog.types'

type TopWeeklyBooksProps = {
  books: BookWithRelations[]
  isLoading: boolean
}

export function TopWeeklyBooks({ books, isLoading }: TopWeeklyBooksProps) {
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  const handleOrderNow = (book: BookWithRelations) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    toast.success(`Added "${book.title}" to your cart`)
    openCart()
  }

  return (
    <section id="top-sales" className="overflow-hidden py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader title="Top Sales This Week" />

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
            {Array.from({ length: 2 }, (_, index) => (
              <div
                key={index}
                className="flex flex-col items-center gap-6 sm:flex-row"
              >
                <Skeleton className="aspect-[2/3] w-44 shrink-0 rounded-md sm:w-50" />
                <div className="w-full flex-1 space-y-3 py-2">
                  <Skeleton className="mx-auto h-6 w-3/4 sm:mx-0" />
                  <Skeleton className="mx-auto h-7 w-1/3 sm:mx-0" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="mx-auto h-10 w-32 sm:mx-0" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Weekly spotlight books will appear here once published.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 md:mt-12 lg:grid-cols-2 lg:gap-14">
            {books.map((book, index) => (
              <motion.article
                key={book.id}
                initial={{ opacity: 0, x: index % 2 === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={defaultViewport}
                transition={{
                  duration: 0.55,
                  delay: index * 0.1,
                  ease: EDITORIAL_EASE,
                }}
                className="group flex h-full flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-7 sm:text-left"
              >
                <motion.div
                  whileHover={{ y: -5, rotate: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={tactileSpring}
                  className="h-[264px] w-44 shrink-0 sm:h-[288px] sm:w-48 md:h-[312px] md:w-52"
                >
                  <Link
                    to={getBookDetailPath(book.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="flex h-full w-full items-center justify-center overflow-hidden"
                    aria-label={`View details for ${book.title}`}
                  >
                    <img
                      src={book.cover_image_url}
                      alt={book.title}
                      className="h-full w-full rounded-sm object-contain drop-shadow-[0_14px_24px_rgba(13,17,16,0.2)]"
                      loading="lazy"
                    />
                  </Link>
                </motion.div>

                <div className="flex min-w-0 flex-1 flex-col items-center sm:items-start">
                  <Link
                    to={getBookDetailPath(book.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                  >
                    <h3 className="h-14 font-heading text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-[1.375rem]">
                      {book.title}
                    </h3>
                  </Link>

                  <p className="mt-1.5 text-xl font-bold tabular-nums text-foreground sm:text-2xl">
                    {formatUsdPrice(book.price_cents)}
                  </p>

                  <p className="mt-3 line-clamp-3 h-16 max-w-md text-sm leading-relaxed text-muted-foreground">
                    {book.description}
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-foreground/85 sm:justify-start sm:text-[0.8125rem]">
                    <CheckCircle2 className="size-4 shrink-0 text-primary transition-transform duration-200 group-hover:scale-110" />
                    <span>{book.title}</span>
                  </div>

                  <div className="mt-5 w-full sm:w-auto">
                    <Button
                      onClick={() => handleOrderNow(book)}
                      className="h-10 w-full max-w-[220px] rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-brand-emerald-hover hover:shadow-md active:translate-y-0 sm:w-auto"
                    >
                      Order now
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
