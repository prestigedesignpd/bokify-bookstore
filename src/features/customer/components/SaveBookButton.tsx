import { Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import {
  useCustomerDashboard,
  useToggleSavedBook,
} from '../hooks/useCustomerDashboard'

type SaveBookButtonProps = {
  bookId: string
  bookTitle: string
  className?: string
  size?: 'sm' | 'md'
}

export function SaveBookButton({
  bookId,
  bookTitle,
  className,
  size = 'sm',
}: SaveBookButtonProps) {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: toggleSave, isPending } = useToggleSavedBook()

  const isSaved = Boolean(dashboard?.savedBookIds.includes(bookId))

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()

    if (!user) {
      toast.info('Sign in to save books to your library.')
      navigate(routePaths.signIn)
      return
    }

    toggleSave(bookId, {
      onSuccess: ({ saved }) => {
        toast.success(
          saved
            ? `Saved "${bookTitle}" to your wishlist`
            : `Removed "${bookTitle}" from saved books`,
        )
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to save book.')
      },
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-label={isSaved ? `Remove ${bookTitle} from saved` : `Save ${bookTitle}`}
      aria-pressed={isSaved}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-full border transition-all duration-200 active:scale-95',
        size === 'sm' ? 'size-8' : 'size-9.5',
        isSaved
          ? 'border-primary/40 bg-primary text-primary-foreground shadow-xs'
          : 'border-border/80 bg-card/90 text-foreground/75 backdrop-blur-sm hover:border-primary/40 hover:text-primary',
        className,
      )}
    >
      <Heart
        className={cn(
          size === 'sm' ? 'size-3.5' : 'size-4',
          isSaved && 'fill-current',
        )}
      />
    </button>
  )
}
