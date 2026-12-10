import { Check, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { useAdminDataStore } from '../store/useAdminDataStore'
import {
  ROLE_DEFINITIONS,
  type AdminPermission,
  type AdminRoleKey,
} from '../types/admin.types'

const ALL_PERMISSIONS: { key: AdminPermission; label: string }[] = [
  { key: 'view_analytics', label: 'View Sales Analytics' },
  { key: 'manage_catalog', label: 'Books, Covers, Authors & Categories' },
  { key: 'manage_content', label: 'Blog, Homepage CMS & Settings' },
  { key: 'manage_orders', label: 'Orders & Payments' },
  { key: 'manage_community', label: 'Users & Reviews' },
  { key: 'manage_roles', label: 'Admin Roles & Permissions' },
]

export function AdminRolesPanel() {
  const activeRole = useAdminDataStore((state) => state.activeAdminRole)
  const setActiveAdminRole = useAdminDataStore(
    (state) => state.setActiveAdminRole,
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
          Admin Roles &amp; Permissions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review role capabilities and test role-based workspace access.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(
          Object.entries(ROLE_DEFINITIONS) as [
            Exclude<AdminRoleKey, 'customer'>,
            (typeof ROLE_DEFINITIONS)['super_admin'],
          ][]
        ).map(([roleKey, role]) => {
          const isCurrent = activeRole === roleKey
          return (
            <div
              key={roleKey}
              className={cn(
                'flex flex-col justify-between rounded-2xl border p-5 transition-colors',
                isCurrent
                  ? 'border-primary bg-surface-tinted/60'
                  : 'border-border/70 bg-card',
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-heading text-lg font-semibold text-foreground">
                    <ShieldCheck className="size-4 text-primary" />
                    {role.label}
                  </span>
                  {isCurrent ? (
                    <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      Active
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {role.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-border/60 pt-3">
                  {ALL_PERMISSIONS.map((perm) => {
                    const granted = role.permissions.includes(perm.key)
                    return (
                      <li
                        key={perm.key}
                        className={cn(
                          'flex items-center gap-2 text-xs',
                          granted
                            ? 'font-medium text-foreground'
                            : 'text-muted-foreground/50 line-through',
                        )}
                      >
                        <Check
                          className={cn(
                            'size-3.5 shrink-0',
                            granted ? 'text-primary' : 'opacity-30',
                          )}
                        />
                        {perm.label}
                      </li>
                    )
                  })}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActiveAdminRole(roleKey)
                  toast.success(`Switched preview role to ${role.label}`)
                }}
                className={cn(
                  'mt-5 h-9 w-full cursor-pointer rounded-full text-xs font-medium transition-colors',
                  isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-card text-foreground hover:border-primary/40',
                )}
              >
                {isCurrent ? 'Current Active Role' : `Switch to ${role.label}`}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
