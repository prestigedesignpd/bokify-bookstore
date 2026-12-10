import { Star } from 'lucide-react'
import { cn } from 'cn'

type StarRatingProps = {
  rating: number
  className?: string
  size?: 'sm' | 'md'
}

export function StarRating({ rating, className, size = 'sm' }: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, rating))
  const fullStars = Math.round(clamped)
  const iconClass = size === 'sm' ? 'size-3.5' : 'size-4'

  return (
    <div
      className={cn('inline-flex items-center gap-0.5', className)}
      role="img"
      aria-label={`Rated ${clamped.toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const filled = index < fullStars
        return (
          <Star
            key={index}
            className={cn(
              iconClass,
              filled
                ? 'fill-star text-star'
                : 'fill-muted text-muted-foreground/40',
            )}
          />
        )
      })}
    </div>
  )
}
