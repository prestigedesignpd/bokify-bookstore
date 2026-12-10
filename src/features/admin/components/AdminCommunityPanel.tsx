import { useState } from 'react'
import { format } from 'date-fns'
import { ArrowRight, Check, EyeOff, Mail, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import {
  deleteNewsletterFromDb,
  deleteReviewFromDb,
  toggleReviewApprovalInDb,
} from '../api/admin.api'
import {
  useAdminWorkspace,
  useInvalidateAdminAndStorefront,
} from '../hooks/useAdminWorkspace'
import { useAdminDataStore } from '../store/useAdminDataStore'

export function AdminCommunityPanel() {
  const { data } = useAdminWorkspace()
  const invalidateAll = useInvalidateAdminAndStorefront()

  const [activeTab, setActiveTab] = useState<
    'users' | 'reviews' | 'newsletter'
  >('users')

  const reviews = data?.reviews ?? []
  const subscribers = data?.newsletterSubscribers ?? []
  const liveUsers = data?.liveUsers ?? []
  const localUsers = useAdminDataStore((state) => state.users)
  const updateUserRoleAndStatus = useAdminDataStore(
    (state) => state.updateUserRoleAndStatus,
  )

  const combinedUsersCount = liveUsers.length > 0 ? liveUsers.length : localUsers.length

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Users, Reviews &amp; Newsletter
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
          Inspect registered readers and their orders, moderate reviews, and
          manage newsletter subscribers.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
            activeTab === 'users'
              ? 'bg-primary text-primary-foreground'
              : 'bg-surface-tinted text-foreground/80',
          )}
        >
          Users ({combinedUsersCount})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('reviews')}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
            activeTab === 'reviews'
              ? 'bg-primary text-primary-foreground'
              : 'bg-surface-tinted text-foreground/80',
          )}
        >
          Reviews ({reviews.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('newsletter')}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
            activeTab === 'newsletter'
              ? 'bg-primary text-primary-foreground'
              : 'bg-surface-tinted text-foreground/80',
          )}
        >
          Newsletter ({subscribers.length})
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="space-y-3">
          {liveUsers.length > 0
            ? liveUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-white p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-tinted font-heading text-sm font-semibold text-primary">
                      {u.username[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-heading text-sm font-semibold text-foreground">
                        {u.username}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {u.email ? `${u.email} · ` : ''}
                        {u.bio || 'Registered Supabase Reader'}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    render={
                      <Link
                        to={`${routePaths.adminOrders}?search=${encodeURIComponent(u.id.slice(0, 8))}`}
                      />
                    }
                    className="h-8 rounded-full px-3.5 text-xs font-medium"
                  >
                    User Orders
                    <ArrowRight className="ml-1 size-3.5 text-primary" />
                  </Button>
                </div>
              ))
            : localUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-white p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-tinted font-heading text-sm font-semibold text-primary">
                      {user.username[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-heading text-sm font-semibold text-foreground">
                        {user.username}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user.email} · {user.orders_count} orders
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const nextStatus =
                          user.status === 'active' ? 'suspended' : 'active'
                        updateUserRoleAndStatus(user.id, user.role, nextStatus)
                        toast.success(`${user.username} marked ${nextStatus}`)
                      }}
                      className={cn(
                        'cursor-pointer rounded-full px-3 py-1 text-xs font-semibold capitalize',
                        user.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700',
                      )}
                    >
                      {user.status}
                    </button>

                    <Button
                      variant="outline"
                      size="sm"
                      render={
                        <Link
                          to={`${routePaths.adminOrders}?search=${encodeURIComponent(user.email)}`}
                        />
                      }
                      className="h-8 rounded-full px-3.5 text-xs font-medium"
                    >
                      User Orders
                      <ArrowRight className="ml-1 size-3.5 text-primary" />
                    </Button>
                  </div>
                </div>
              ))}
        </div>
      ) : null}

      {activeTab === 'reviews' ? (
        reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
            Reader reviews submitted on Book Detail pages will appear here.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((review) => (
              <div
                key={review.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border/60 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-sm font-semibold text-foreground">
                      {review.book_title}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-500">
                      <Star className="size-3.5 fill-current" />
                      {review.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    by {review.reviewer_name}: &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      const nextApproved = review.status !== 'approved'
                      await toggleReviewApprovalInDb(review.id, nextApproved)
                      invalidateAll()
                      toast.success(
                        nextApproved ? 'Review approved' : 'Review hidden',
                      )
                    }}
                    className="h-8 rounded-full px-3 text-xs"
                  >
                    {review.status === 'approved' ? (
                      <>
                        <EyeOff className="mr-1 size-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Check className="mr-1 size-3.5" />
                        Approve
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={async () => {
                      await deleteReviewFromDb(review.id)
                      invalidateAll()
                      toast.success('Review deleted')
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : null}

      {activeTab === 'newsletter' ? (
        subscribers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
            Newsletter subscribers from &ldquo;Join the community&rdquo; will
            appear here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-surface-tinted text-primary">
                    <Mail className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {sub.email}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Joined {format(new Date(sub.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={async () => {
                    await deleteNewsletterFromDb(sub.id)
                    invalidateAll()
                    toast.success('Subscriber removed')
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )
      ) : null}
    </div>
  )
}
