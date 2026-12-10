import { ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { StarRating } from '@/components/shared/StarRating'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import type { BookWithRelations } from '../types/catalog.types'

type BookDetailDialogProps = {
  book: BookWithRelations | null
  onClose: () => void
}

export function BookDetailDialog({ book, onClose }: BookDetailDialogProps) {
  const addItem = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  if (!book) {
    return null
  }

  const handleAdd = () => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    toast.success(`Added "${book.title}" to your cart`)
    onClose()
    openCart()
  }

  return (
    <Dialog open={Boolean(book)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <div className="flex aspect-[2/3] items-center justify-center overflow-hidden rounded-xl bg-secondary/40 p-2">
              <img
                src={book.cover_image_url}
                alt={book.title}
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between sm:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{book.category.name}</Badge>
                {book.badge_text ? (
                  <Badge className="bg-accent text-accent-foreground">
                    {book.badge_text}
                  </Badge>
                ) : null}
              </div>

              <DialogHeader className="mt-3 text-left">
                <DialogTitle className="font-heading text-2xl font-semibold tracking-tight">
                  {book.title}
                </DialogTitle>
                <DialogDescription className="text-sm font-medium text-foreground/80">
                  By {book.author.name}
                  {book.published_year ? ` · ${book.published_year}` : ''}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-3 flex items-center gap-2">
                <StarRating rating={book.rating} size="md" />
                <span className="text-xs font-medium text-muted-foreground">
                  ({book.rating.toFixed(1)})
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {formatUsdPrice(book.price_cents)}
                </span>
                {book.compare_at_price_cents ? (
                  <span className="text-sm tabular-nums text-muted-foreground line-through">
                    {formatUsdPrice(book.compare_at_price_cents)}
                  </span>
                ) : null}
              </div>

              {book.subtitle ? (
                <p className="mt-4 text-sm font-medium text-foreground">
                  {book.subtitle}
                </p>
              ) : null}
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {book.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-4">
              <Button
                onClick={handleAdd}
                className="h-10 flex-1 bg-primary text-primary-foreground hover:bg-brand-emerald-hover"
              >
                <ShoppingCart className="mr-2 size-4" />
                Add to Cart
              </Button>
              <Button variant="outline" onClick={onClose} className="h-10">
                Continue Browsing
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
