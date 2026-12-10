import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Plus,
  ShoppingCart,
  Star,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  getBlogDetailPath,
  getBookDetailPath,
  routePaths,
} from '@/app/router/paths'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import type { BlogPost } from '@/features/blog/types/blog.types'
import { useCartStore } from '@/features/cart/store/useCartStore'
import type {
  Author,
  BookWithRelations,
} from '@/features/catalog/types/catalog.types'
import { SaveBookButton } from '@/features/customer/components/SaveBookButton'
import {
  useCustomerDashboard,
  useToggleAuthorFollow,
} from '@/features/customer/hooks/useCustomerDashboard'
import { formatBookCount, formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

type AuthorProfileSectionProps = {
  author: Author
  books: BookWithRelations[]
  articles: BlogPost[]
}

export function AuthorProfileSection({
  author,
  books,
  articles,
}: AuthorProfileSectionProps) {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: toggleFollow, isPending: isFollowPending } =
    useToggleAuthorFollow()

  const isFollowing = Boolean(
    dashboard?.followedAuthorIds.includes(author.id),
  )

  const handleFollowToggle = () => {
    if (!user) {
      toast.info('Sign in to follow authors and receive release updates.')
      navigate(routePaths.signIn)
      return
    }
    toggleFollow(
      { authorId: author.id, authorName: author.name },
      {
        onSuccess: ({ following }) => {
          toast.success(
            following
              ? `Following ${author.name}`
              : `Unfollowed ${author.name}`,
          )
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : 'Could not update follow status.',
          )
        },
      },
    )
  }

  const handleAddToCart = (book: BookWithRelations) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    openCart()
  }

  return (
    <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to={routePaths.home} className="transition-colors hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={routePaths.authors}
            className="transition-colors hover:text-primary"
          >
            Authors
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground">{author.name}</span>
        </nav>

        {/* Author Editorial Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-border/70 bg-surface-tinted p-6 sm:p-8 lg:grid-cols-12 lg:p-10"
        >
          <div className="flex justify-center lg:col-span-4">
            <div className="relative size-44 overflow-hidden rounded-full bg-card shadow-md ring-4 ring-white sm:size-52">
              {author.avatar_url ? (
                <img
                  src={author.avatar_url}
                  alt={author.name}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary font-heading text-5xl font-semibold text-primary-foreground">
                  {author.name[0]}
                </div>
              )}
            </div>
          </div>

          <div className="text-center lg:col-span-8 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary shadow-2xs">
              <Award className="size-3.5" />
              <span>Featured Bokify Author</span>
            </div>

            <h1 className="mt-3.5 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              {author.name}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
              {author.bio ??
                'Contemporary author crafting immersive stories published in Bokify hardcover and digital editions.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-foreground/85 lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-primary" />
                {formatBookCount(books.length)} in Catalog
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                {books.length > 0
                  ? (
                      books.reduce((sum, b) => sum + b.rating, 0) / books.length
                    ).toFixed(1)
                  : '4.9'}{' '}
                Reader Rating
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Button
                type="button"
                onClick={handleFollowToggle}
                disabled={isFollowPending}
                className={
                  isFollowing
                    ? 'h-10 rounded-full border border-primary/30 bg-card px-5 text-sm font-medium text-primary hover:bg-card/80'
                    : 'h-10 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover'
                }
              >
                {isFollowing ? (
                  <>
                    <Check className="mr-1.5 size-4" />
                    Following
                  </>
                ) : (
                  <>
                    <Plus className="mr-1.5 size-4" />
                    Follow Author
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                render={
                  <Link
                    to={routePaths.authors}
                    onClick={() => window.scrollTo({ top: 0 })}
                  />
                }
                className="h-10 rounded-full bg-card px-5 text-sm font-medium"
              >
                <ArrowLeft className="mr-1.5 size-4" />
                All Authors
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Published Books by Author */}
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              Books by {author.name}
            </h2>
            <Link
              to={routePaths.shop}
              onClick={() => window.scrollTo({ top: 0 })}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              Browse full catalog
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {books.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
              New editions by {author.name} will appear here soon.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
              {books.map((book, index) => (
                <motion.article
                  key={book.id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={defaultViewport}
                  transition={{
                    duration: 0.42,
                    delay: index * 0.04,
                    ease: EDITORIAL_EASE,
                    layout: tactileSpring,
                  }}
                  className="group flex flex-col text-center"
                >
                  <div className="relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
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

                    <SaveBookButton
                      bookId={book.id}
                      bookTitle={book.title}
                      className="absolute top-2.5 right-2.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
                    />

                    <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 justify-center opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
                      <Button
                        size="sm"
                        onClick={() => handleAddToCart(book)}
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
            </div>
          )}
        </div>

        {/* Author Literary Dispatches */}
        {articles.length > 0 ? (
          <div className="mt-14 border-t border-border/70 pt-10">
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-[1.75rem]">
              Dispatches &amp; Essays by {author.name}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="group overflow-hidden rounded-2xl border border-border/70 bg-card p-2.5 transition-shadow hover:shadow-md"
                >
                  <Link
                    to={getBlogDetailPath(article.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="block aspect-[16/10] overflow-hidden rounded-xl bg-surface-tinted"
                  >
                    <img
                      src={article.cover_image_url}
                      alt={article.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="p-3">
                    <p className="text-xs font-medium text-primary">
                      {article.category} · {article.read_time_minutes} min read
                    </p>
                    <Link
                      to={getBlogDetailPath(article.slug)}
                      onClick={() => window.scrollTo({ top: 0 })}
                    >
                      <h3 className="mt-1 line-clamp-2 font-heading text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                        {article.title}
                      </h3>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
