import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Minus,
  Plus,
  Share2,
  ShoppingCart,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getAuthorDetailPath, routePaths } from '@/app/router/paths'
import { SaveBookButton } from '@/features/customer/components/SaveBookButton'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { getBookSpecs } from '../lib/bookSpecs'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { BookWithRelations } from '../types/catalog.types'

type BookDetailHeroProps = {
  book: BookWithRelations
  reviewCount: number
}

export function BookDetailHero({ book, reviewCount }: BookDetailHeroProps) {
  const [quantity, setQuantity] = useState(1)
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)
  const setCategorySlug = useCatalogFilterStore((state) => state.setCategorySlug)
  const specs = getBookSpecs(book)

  const handleAddToCart = () => {
    addItem(
      {
        bookId: book.id,
        slug: book.slug,
        title: book.title,
        authorName: book.author.name,
        coverImageUrl: book.cover_image_url,
        priceCents: book.price_cents,
      },
      quantity,
    )
    toast.success(
      `Added ${quantity} ${quantity === 1 ? 'copy' : 'copies'} of "${book.title}" to cart`,
    )
    openCart()
  }

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Book link copied to clipboard')
    } catch {
      toast.info(`Share link: ${window.location.href}`)
    }
  }

  const specItems = [
    { label: 'Format', value: specs.bookType },
    { label: 'Publisher', value: specs.publisher },
    { label: 'Language', value: specs.language },
    { label: 'Length', value: `${specs.pages} Pages` },
    { label: 'ISBN-10', value: specs.isbn10 },
    { label: 'Dimensions', value: specs.dimensions },
  ]

  return (
    <section className="pt-6 pb-12 sm:pt-8 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={routePaths.shop} className="transition-colors hover:text-primary">
            Products
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate font-medium text-foreground">
            {book.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Cover Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="lg:col-span-6"
          >
            <div className="flex items-center justify-center rounded-2xl bg-surface-tinted p-8 sm:p-12 lg:p-16">
              <motion.div
                whileHover={{ y: -4, rotate: -1.5 }}
                transition={tactileSpring}
                className="flex aspect-[2/3] w-56 items-center justify-center sm:w-68 lg:w-76"
              >
                <img
                  src={book.cover_image_url}
                  alt={book.title}
                  className="h-full w-full rounded-sm object-contain drop-shadow-[0_24px_36px_rgba(13,17,16,0.28)]"
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Right Book Details */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
            className="lg:col-span-6"
          >
            {/* Status & Category Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                In Stock
              </span>
              <Link
                to={routePaths.shop}
                onClick={() => setCategorySlug(book.category.slug)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {book.category.name}
              </Link>
            </div>

            <h1 className="mt-4 font-heading text-3xl leading-[1.1] font-semibold tracking-[-0.025em] text-foreground sm:text-4xl lg:text-[2.625rem]">
              {book.title}
            </h1>

            {/* Author Link directly beneath Title */}
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <Link
                to={getAuthorDetailPath(book.author.slug)}
                onClick={() => window.scrollTo({ top: 0 })}
                className="group inline-flex items-center gap-2.5 text-sm font-medium text-foreground/90 transition-colors hover:text-primary"
              >
                {book.author.avatar_url ? (
                  <img
                    src={book.author.avatar_url}
                    alt={book.author.name}
                    className="size-6 rounded-full object-cover object-top ring-1 ring-border"
                  />
                ) : (
                  <CheckCircle2 className="size-4 text-primary" />
                )}
                <span>By {book.author.name}</span>
              </Link>

              <span className="h-3.5 w-px bg-border" aria-hidden="true" />

              <div className="flex items-center gap-2">
                <StarRating rating={book.rating} size="sm" />
                <span className="text-xs font-medium text-muted-foreground">
                  {book.rating.toFixed(1)} ({reviewCount}{' '}
                  {reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            </div>

            {/* Price Row */}
            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-heading text-2xl font-bold tabular-nums text-foreground sm:text-3xl">
                {formatUsdPrice(book.price_cents)}
              </span>
              {book.compare_at_price_cents ? (
                <span className="text-base tabular-nums text-muted-foreground line-through">
                  {formatUsdPrice(book.compare_at_price_cents)}
                </span>
              ) : null}
            </div>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {book.description}
            </p>

            {/* Quantity Stepper + Add to Cart + Share */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-lg border border-border bg-card px-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="min-w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>

              <Button
                size="lg"
                onClick={handleAddToCart}
                className="h-11 rounded-lg bg-primary px-7 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:bg-brand-emerald-hover active:scale-97"
              >
                <ShoppingCart className="mr-2 size-4" />
                Add to Cart
              </Button>

              <SaveBookButton
                bookId={book.id}
                bookTitle={book.title}
                size="md"
                className="h-11 w-11 rounded-lg"
              />

              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                onClick={handleShare}
                aria-label="Share this book"
                className="h-11 w-11 rounded-lg border-border bg-card hover:border-primary/40 hover:text-primary"
              >
                <Share2 className="size-4" />
              </Button>
            </div>

            {/* Minimalist Edition Specs Grid */}
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-border/70 bg-surface-tinted/65 p-5 sm:grid-cols-3">
              {specItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
