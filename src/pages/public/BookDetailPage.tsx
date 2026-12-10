import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { BookAuthorSpotlight } from '@/features/catalog/components/BookAuthorSpotlight'
import { BookDetailHero } from '@/features/catalog/components/BookDetailHero'
import { BookReviewsAndDescription } from '@/features/catalog/components/BookReviewsAndDescription'
import { RelatedAuthorBooks } from '@/features/catalog/components/RelatedAuthorBooks'
import { useBookReviews } from '@/features/catalog/hooks/useBookReviews'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data, isLoading, isError, error, refetch, isFetching } =
    useShopCatalog()

  const allBooks = data?.allBooks ?? []
  const book = allBooks.find((entry) => entry.slug === slug)
  useDocumentTitle(book?.title ?? 'Book Details')

  const { data: reviews = [], isLoading: isLoadingReviews } = useBookReviews(
    book?.id,
  )

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-48" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[4/4.5] w-full rounded-2xl lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        </div>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h1 className="mt-3 font-heading text-xl font-semibold text-foreground">
            Unable to Load Book Details
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'Please check your connection and try again.'}
          </p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-5"
          >
            <RefreshCw
              className={
                isFetching ? 'mr-2 size-4 animate-spin' : 'mr-2 size-4'
              }
            />
            Retry
          </Button>
        </div>
      </section>
    )
  }

  if (!book) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-heading text-3xl font-semibold text-foreground">
          Book not found
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The book you are looking for may have moved or is no longer listed.
        </p>
        <Button
          render={<Link to={routePaths.shop} />}
          className="mt-6 h-10 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to Shop
        </Button>
      </section>
    )
  }

  const sameAuthorBooks = allBooks.filter(
    (entry) => entry.author_id === book.author_id && entry.id !== book.id,
  )
  const fallbackCategoryBooks = allBooks
    .filter(
      (entry) =>
        entry.category_id === book.category_id && entry.id !== book.id,
    )
    .slice(0, 4)

  const relatedBooks =
    sameAuthorBooks.length > 0 ? sameAuthorBooks : fallbackCategoryBooks
  const relatedHeading =
    sameAuthorBooks.length > 0
      ? 'More Books From The Author'
      : 'Similar Books You May Enjoy'

  return (
    <>
      <BookDetailHero book={book} reviewCount={reviews.length} />
      <BookReviewsAndDescription
        book={book}
        reviews={reviews}
        isLoadingReviews={isLoadingReviews}
      />
      <BookAuthorSpotlight author={book.author} />
      <RelatedAuthorBooks books={relatedBooks} headingTitle={relatedHeading} />
    </>
  )
}
