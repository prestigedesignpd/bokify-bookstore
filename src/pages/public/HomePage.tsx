import { AlertCircle, RefreshCw } from 'lucide-react'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { FeaturedBooksGrid } from '@/features/catalog/components/FeaturedBooksGrid'
import { HeroSection } from '@/features/catalog/components/HeroSection'
import { HomeBookShowcaseSection } from '@/features/catalog/components/HomeBookShowcaseSection'
import { PromoBanners } from '@/features/catalog/components/PromoBanners'
import { TopAuthorsSection } from '@/features/catalog/components/TopAuthorsSection'
import { ValuePropsStrip } from '@/features/catalog/components/ValuePropsStrip'
import { useHomeCatalog } from '@/features/catalog/hooks/useHomeCatalog'
import { useCatalogFilterStore } from '@/features/catalog/store/useCatalogFilterStore'
import { NewsletterBanner } from '@/features/newsletter/components/NewsletterBanner'

function scrollToElement(selector: string) {
  document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
}

export function HomePage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useHomeCatalog()

  const setAuthorSlug = useCatalogFilterStore((state) => state.setAuthorSlug)
  const setDiscountedOnly = useCatalogFilterStore(
    (state) => state.setDiscountedOnly,
  )

  const handleSelectAuthor = (slug: string | null) => {
    setAuthorSlug(slug)
    scrollToElement('#featured')
  }

  const handleExploreDiscounts = () => {
    setDiscountedOnly(true)
    scrollToElement('#featured')
  }

  const bookCountByAuthorSlug: Record<string, number> = {}
  for (const book of data?.allBooks ?? []) {
    bookCountByAuthorSlug[book.author.slug] =
      (bookCountByAuthorSlug[book.author.slug] ?? 0) + 1
  }

  return (
    <>
      <HeroSection onShopNow={() => scrollToElement('#featured')} />

      {isError ? (
        <section className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Supabase Catalog Not Connected
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {error instanceof Error
                    ? error.message
                    : 'Unable to load books from Supabase.'}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Configure <code className="font-mono">.env.local</code> with{' '}
                  <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>, then
                  run{' '}
                  <code className="font-mono">
                    supabase/migrations/202612090001_initial_catalog.sql
                  </code>{' '}
                  and <code className="font-mono">supabase/seed.sql</code>.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              className="shrink-0"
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
      ) : null}

      <HomeBookShowcaseSection
        id="bestsellers"
        title="Bestsellers"
        ctaLabel="All Bestsellers"
        ctaTo={routePaths.bestsellers}
        books={data?.bestsellers ?? []}
        isLoading={isLoading}
        emptyMessage="Bestsellers will appear here as readers order or when marked in Admin."
      />

      <HomeBookShowcaseSection
        id="new-arrivals"
        title="New Arrivals"
        ctaLabel="All New Arrivals"
        ctaTo={routePaths.newArrivals}
        books={data?.newArrivals ?? []}
        isLoading={isLoading}
        emptyMessage="Newly added books will appear here."
      />

      <PromoBanners
        onExploreDiscounts={handleExploreDiscounts}
        onExploreCategories={() => scrollToElement('#new-arrivals')}
      />

      <FeaturedBooksGrid
        allBooks={data?.allBooks ?? []}
        featuredBooks={data?.featuredBooks ?? []}
        categories={data?.categories ?? []}
        authors={data?.topAuthors ?? []}
        isLoading={isLoading}
      />

      <ValuePropsStrip />

      <TopAuthorsSection
        authors={data?.topAuthors ?? []}
        bookCountByAuthorSlug={bookCountByAuthorSlug}
        isLoading={isLoading}
        onSelectAuthor={handleSelectAuthor}
      />

      <NewsletterBanner />
    </>
  )
}
