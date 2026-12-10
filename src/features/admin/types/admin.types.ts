export type AdminRoleKey =
  | 'super_admin'
  | 'catalog_editor'
  | 'order_support'
  | 'customer'

export type AdminPermission =
  | 'view_analytics'
  | 'manage_catalog'
  | 'manage_content'
  | 'manage_orders'
  | 'manage_community'
  | 'manage_roles'

export type Publisher = {
  id: string
  name: string
  country: string
  website: string
  is_active: boolean
}

export type PaymentStatus = 'paid' | 'pending' | 'refunded'
export type PaymentMethod = 'card' | 'express' | 'cod'

export type PaymentRecord = {
  id: string
  order_id: string
  order_number: string
  customer_email: string
  method: PaymentMethod
  status: PaymentStatus
  amount_cents: number
  coupon_code: string | null
  created_at: string
}

export type AdminUserRecord = {
  id: string
  username: string
  email: string
  role: AdminRoleKey
  status: 'active' | 'suspended'
  orders_count: number
  joined_at: string
}

export type SiteSettings = {
  store_name: string
  support_email: string
  support_phone: string
  store_address: string
  free_shipping_threshold_cents: number
  standard_shipping_cents: number
}

export type HomepageContent = {
  hero_badge: string
  hero_title: string
  hero_cta_label: string
  promo_left_title: string
  promo_right_title: string
  newsletter_title: string
  newsletter_subtitle: string
}

export const ROLE_DEFINITIONS: Record<
  Exclude<AdminRoleKey, 'customer'>,
  { label: string; description: string; permissions: AdminPermission[] }
> = {
  super_admin: {
    label: 'Super Admin',
    description: 'Full access to catalog, blog CMS, orders, users, settings, and roles.',
    permissions: [
      'view_analytics',
      'manage_catalog',
      'manage_content',
      'manage_orders',
      'manage_community',
      'manage_roles',
    ],
  },
  catalog_editor: {
    label: 'Catalog & Blog Editor',
    description: 'Manage books, covers, authors, categories, publishers, and blog posts.',
    permissions: ['view_analytics', 'manage_catalog', 'manage_content'],
  },
  order_support: {
    label: 'Order & Support Lead',
    description: 'Manage customer orders, payments, refunds, and review moderation.',
    permissions: ['view_analytics', 'manage_orders', 'manage_community'],
  },
}
