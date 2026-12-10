import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ShopCatalogSection } from '@/features/catalog/components/ShopCatalogSection'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'

export function ShopPage() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useShopCatalog()

  return (
    <>
      {isError ? (
        <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Unable to Load Shop Catalog
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {error instanceof Error
                    ? error.message
                    : 'Please check your connection and try again.'}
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

      <ShopCatalogSection
        books={data?.allBooks ?? []}
        categories={data?.categories ?? []}
        authors={data?.topAuthors ?? []}
        isLoading={isLoading}
      />
    </>
  )
}
