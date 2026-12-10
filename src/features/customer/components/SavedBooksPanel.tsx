import { ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBookDetailPath, routePaths } from '@/app/router/paths'
import { EditorialIllustration } from '@/components/shared/EditorialIllustration'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'
import type { BookWithRelations } from '@/features/catalog/types/catalog.types'
import { formatUsdPrice } from '@/lib/format'
import {
  useCustomerDashboard,
  useToggleSavedBook,
} from '../hooks/useCustomerDashboard'

export function SavedBooksPanel() {
  const { data: dashboard } = useCustomerDashboard()
  const { data: catalog } = useShopCatalog()
  const { mutate: toggleSave } = useToggleSavedBook()
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  const savedIds = new Set(dashboard?.savedBookIds ?? [])
  const savedBooks = (catalog?.allBooks ?? []).filter((book) =>
    savedIds.has(book.id),
  )

  const handleMoveToCart = (book: BookWithRelations) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    openCart()
    toast.success(`Added "${book.title}" to cart`)
  }

  const handleRemove = (book: BookWithRelations) => {
    toggleSave(book.id, {
      onSuccess: () => toast.success(`Removed "${book.title}" from saved`),
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
          Saved Books
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your personal reading wishlist synced across Bokify.
        </p>
      </div>

      {savedBooks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-10">
          <EditorialIllustration variant="saved" className="mx-auto w-36" />
          <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
            No saved books yet
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap the heart icon on any book to save it for later reading.
          </p>
          <div className="mt-5">
            <Button
              render={<Link to={routePaths.shop} />}
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              Explore Books
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedBooks.map((book) => (
            <article
              key={book.id}
              className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card p-3.5"
            >
              <div className="flex gap-3.5">
                <Link
                  to={getBookDetailPath(book.slug)}
                  className="h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-tinted"
                >
                  <img
                    src={book.cover_image_url}
                    alt={book.title}
                    className="h-full w-full object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold tracking-wider text-primary uppercase">
                    {book.category.name}
                  </p>
                  <Link to={getBookDetailPath(book.slug)}>
                    <h2 className="mt-0.5 line-clamp-2 font-heading text-base font-semibold text-foreground hover:text-primary">
                      {book.title}
                    </h2>
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {book.author.name}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-foreground tabular-nums">
                    {formatUsdPrice(book.price_cents)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleMoveToCart(book)}
                  className="h-8.5 flex-1 rounded-full bg-primary text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover"
                >
                  <ShoppingBag className="mr-1.5 size-3.5" />
                  Add to Cart
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(book)}
                  aria-label={`Remove ${book.title}`}
                  className="size-8.5 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
