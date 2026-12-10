import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { CheckCheck, Package, Sparkles, UserCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { EditorialIllustration } from '@/components/shared/EditorialIllustration'
import { Button } from '@/components/ui/button'
import {
  useCustomerDashboard,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from '../hooks/useCustomerDashboard'
import type { NotificationKind } from '../types/customer.types'

function getKindIcon(kind: NotificationKind) {
  if (kind === 'order') return Package
  if (kind === 'author') return UserCheck
  return Sparkles
}

export function NotificationsPanel() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const { data: dashboard } = useCustomerDashboard()
  const { mutate: markRead } = useMarkNotificationRead()
  const { mutate: markAllRead, isPending: isMarkingAll } =
    useMarkAllNotificationsRead()

  const notifications = dashboard?.notifications ?? []
  const unreadCount = notifications.filter((n) => !n.is_read).length
  const visible =
    filter === 'unread'
      ? notifications.filter((n) => !n.is_read)
      : notifications

  const handleMarkAll = () => {
    markAllRead(undefined, {
      onSuccess: () => toast.success('All notifications marked as read'),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Order updates, cancellations, and releases from followed authors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
              filter === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-tinted text-foreground/80',
            )}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
              filter === 'unread'
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-tinted text-foreground/80',
            )}
          >
            Unread ({unreadCount})
          </button>

          {unreadCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isMarkingAll}
              onClick={handleMarkAll}
              className="h-8 rounded-full px-3.5 text-xs font-medium"
            >
              <CheckCheck className="mr-1.5 size-3.5 text-primary" />
              Mark All Read
            </Button>
          ) : null}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center sm:p-10">
          <EditorialIllustration
            variant="notifications"
            className="mx-auto w-36"
          />
          <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
            You&rsquo;re all caught up
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New order updates and author alerts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((notif) => {
            const Icon = getKindIcon(notif.kind)
            return (
              <div
                key={notif.id}
                className={cn(
                  'flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-center',
                  notif.is_read
                    ? 'border-border/60 bg-card'
                    : 'border-primary/30 bg-surface-tinted/70',
                )}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={cn(
                      'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                      notif.is_read
                        ? 'bg-surface-tinted text-muted-foreground'
                        : 'bg-primary text-primary-foreground',
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-foreground">
                        {notif.title}
                      </h2>
                      {!notif.is_read ? (
                        <span className="size-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {notif.body}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDistanceToNow(new Date(notif.created_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                  {notif.action_path ? (
                    <Button
                      variant="outline"
                      size="sm"
                      render={<Link to={notif.action_path} />}
                      className="h-8 rounded-full px-3.5 text-xs"
                    >
                      View
                    </Button>
                  ) : null}
                  {!notif.is_read ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => markRead(notif.id)}
                      className="h-8 rounded-full px-3 text-xs text-primary"
                    >
                      Mark Read
                    </Button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
