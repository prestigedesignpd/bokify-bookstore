import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Loader2, Star } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { cn } from 'cn'
import { StarRating } from '@/components/shared/StarRating'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useSubmitBookReview } from '../hooks/useBookReviews'
import { getBookSpecs } from '../lib/bookSpecs'
import {
  createBookReviewSchema,
  type BookReview,
  type CreateBookReviewValues,
} from '../schemas/review.schema'
import type { BookWithRelations } from '../types/catalog.types'

type BookReviewsAndDescriptionProps = {
  book: BookWithRelations
  reviews: BookReview[]
  isLoadingReviews: boolean
}

type DetailTab = 'description' | 'reviews'

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function formatReviewDate(isoDate: string): string {
  try {
    return format(new Date(isoDate), 'MMM d, yyyy')
  } catch {
    return isoDate
  }
}

export function BookReviewsAndDescription({
  book,
  reviews,
  isLoadingReviews,
}: BookReviewsAndDescriptionProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('reviews')
  const { mutate, isPending } = useSubmitBookReview(book.id)
  const specs = getBookSpecs(book)

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateBookReviewValues>({
    resolver: zodResolver(createBookReviewSchema),
    defaultValues: {
      rating: 5,
      reviewer_name: '',
      reviewer_email: '',
      comment: '',
    },
  })

  const selectedRating = useWatch({ control, name: 'rating' }) ?? 5

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
      : book.rating

  const onSubmit = (values: CreateBookReviewValues) => {
    mutate(values, {
      onSuccess: () => {
        toast.success('Thank you! Your review has been published.')
        reset({
          rating: 5,
          reviewer_name: '',
          reviewer_email: '',
          comment: '',
        })
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : 'Could not submit review.',
        )
      },
    })
  }

  return (
    <section className="border-y border-border/60 bg-background py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Underline Tab Switcher */}
        <div className="flex justify-center border-b border-border/70">
          <div className="flex items-center gap-8" role="tablist">
            {[
              { id: 'description' as const, label: 'Product Description' },
              { id: 'reviews' as const, label: `Reviews (${reviews.length})` },
            ].map((tab) => {
              const isSelected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative cursor-pointer pb-3.5 text-sm font-medium transition-colors sm:text-[0.9375rem]',
                    isSelected
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                  {isSelected ? (
                    <motion.span
                      layoutId="book-detail-tab-line"
                      transition={tactileSpring}
                      className="absolute right-0 -bottom-px left-0 h-[2px] rounded-full bg-primary"
                    />
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'description' ? (
            <motion.div
              key="tab-description"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12"
            >
              <div className="md:col-span-7">
                <h2 className="font-heading text-2xl font-semibold text-foreground">
                  About This Edition
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                  {book.description}
                </p>
                {book.subtitle ? (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                    {book.subtitle}. Printed on archival cream stock by{' '}
                    {specs.publisher} ({specs.pages} pages, {specs.dimensions}),
                    this {book.category.name.toLowerCase()} volume is crafted
                    for enduring comfort in the hand.
                  </p>
                ) : null}
              </div>

              <div className="rounded-2xl border border-border/70 bg-surface-tinted/60 p-6 md:col-span-5">
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                  Inside This Edition
                </p>
                <ul className="mt-4 space-y-3">
                  {[
                    `Written by ${book.author.name}`,
                    `${specs.bookType} · ${specs.pages} pages`,
                    `${book.category.name} curated shelf`,
                    'Eligible for 30-day money back guarantee',
                  ].map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-foreground/90"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tab-reviews"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
              className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
            >
              {/* Left: Reader Reviews */}
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-5 w-1 rounded-full bg-primary" />
                    <h2 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                      What Our Customers Say
                    </h2>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-surface-tinted px-3.5 py-1.5">
                    <StarRating rating={averageRating} />
                    <span className="text-xs font-semibold tabular-nums text-foreground">
                      {averageRating.toFixed(1)}
                    </span>
                  </div>
                </div>

                {isLoadingReviews ? (
                  <div className="mt-6 space-y-4">
                    {Array.from({ length: 2 }, (_, idx) => (
                      <div
                        key={idx}
                        className="flex gap-4 rounded-2xl border border-border/60 p-5"
                      >
                        <Skeleton className="size-10 shrink-0 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-14 w-full" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <p className="mt-6 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                    No reader reviews yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  <div className="mt-6 space-y-4">
                    <AnimatePresence initial={false}>
                      {reviews.map((review) => (
                        <motion.article
                          key={review.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                          className="rounded-2xl border border-border/70 bg-card p-5 transition-colors hover:border-border"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-tinted font-heading text-xs font-semibold text-primary ring-1 ring-border">
                                {getInitials(review.reviewer_name)}
                              </div>
                              <div>
                                <h3 className="text-sm font-semibold text-foreground">
                                  {review.reviewer_name}
                                </h3>
                                <div className="mt-0.5">
                                  <StarRating rating={review.rating} />
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatReviewDate(review.created_at)}
                            </span>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                            {review.comment}
                          </p>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Right: Minimalist Feedback Form Card */}
              <div className="rounded-2xl border border-border/80 bg-surface-tinted/55 p-6 sm:p-7 lg:col-span-5">
                <h3 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                  Write Your Feedback
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Share how this book resonated with you.
                </p>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="mt-5 space-y-4"
                  noValidate
                >
                  <div className="flex items-center justify-between rounded-xl bg-card px-3.5 py-2.5 ring-1 ring-border/70">
                    <span className="text-xs font-medium text-foreground">
                      Your Rating
                    </span>
                    <div
                      className="flex items-center gap-1"
                      role="radiogroup"
                      aria-label="Select rating"
                    >
                      {[1, 2, 3, 4, 5].map((value) => {
                        const active = value <= selectedRating
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() =>
                              setValue('rating', value, {
                                shouldValidate: true,
                              })
                            }
                            aria-label={`Rate ${value} out of 5 stars`}
                            className="cursor-pointer rounded p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={cn(
                                'size-4.5 transition-colors',
                                active
                                  ? 'fill-star text-star'
                                  : 'fill-muted text-muted-foreground/40',
                              )}
                            />
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  {errors.rating ? (
                    <p className="text-xs font-medium text-destructive">
                      {errors.rating.message}
                    </p>
                  ) : null}

                  <div>
                    <Input
                      placeholder="Your name"
                      aria-label="Your name"
                      aria-invalid={Boolean(errors.reviewer_name)}
                      className="h-10 rounded-lg border-border bg-card px-3.5 text-sm"
                      {...register('reviewer_name')}
                    />
                    {errors.reviewer_name ? (
                      <p className="mt-1.5 text-xs font-medium text-destructive">
                        {errors.reviewer_name.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <Input
                      type="email"
                      placeholder="Your email"
                      aria-label="Your email"
                      aria-invalid={Boolean(errors.reviewer_email)}
                      className="h-10 rounded-lg border-border bg-card px-3.5 text-sm"
                      {...register('reviewer_email')}
                    />
                    {errors.reviewer_email ? (
                      <p className="mt-1.5 text-xs font-medium text-destructive">
                        {errors.reviewer_email.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <Textarea
                      rows={4}
                      placeholder="Write your review..."
                      aria-label="Your review"
                      aria-invalid={Boolean(errors.comment)}
                      className="min-h-28 rounded-lg border-border bg-card p-3.5 text-sm"
                      {...register('comment')}
                    />
                    {errors.comment ? (
                      <p className="mt-1.5 text-xs font-medium text-destructive">
                        {errors.comment.message}
                      </p>
                    ) : null}
                  </div>

                  <Button
                    type="submit"
                    disabled={isPending}
                    className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Review'
                    )}
                  </Button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
