import { z } from 'zod'

export const readingStatusSchema = z.enum(['to_read', 'reading', 'finished'])
export type ReadingStatus = z.infer<typeof readingStatusSchema>

export const orderStatusSchema = z.enum([
  'processing',
  'shipped',
  'delivered',
  'cancelled',
])
export type OrderStatus = z.infer<typeof orderStatusSchema>

export const notificationKindSchema = z.enum(['order', 'author', 'promo'])
export type NotificationKind = z.infer<typeof notificationKindSchema>

export const customerProfileSchema = z.object({
  user_id: z.string(),
  display_name: z.string().min(2, 'Display name must be at least 2 characters'),
  bio: z.string().max(320),
  favorite_genres: z.array(z.string()),
  avatar_url: z.string().nullable().optional(),
  saved_address: z.string().max(200).optional().default(''),
  saved_city: z.string().max(100).optional().default(''),
  saved_postal_code: z.string().max(40).optional().default(''),
  saved_country: z.string().max(100).optional().default('United States'),
  updated_at: z.string(),
})
export type CustomerProfile = z.infer<typeof customerProfileSchema>

export const profileUpdateSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters')
    .max(60, 'Display name must be 60 characters or fewer'),
  bio: z.string().trim().max(320, 'Bio must be 320 characters or fewer'),
  favorite_genres: z.array(z.string()),
  avatar_url: z.string().nullable().optional(),
  saved_address: z.string().trim().max(200),
  saved_city: z.string().trim().max(100),
  saved_postal_code: z.string().trim().max(40),
  saved_country: z.string().trim().max(100),
})
export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>

export const orderItemSchema = z.object({
  id: z.string(),
  order_id: z.string(),
  book_id: z.string(),
  title: z.string(),
  slug: z.string(),
  author_name: z.string(),
  cover_image_url: z.string(),
  quantity: z.number().int().positive(),
  unit_price_cents: z.number().int().nonnegative(),
  reading_status: readingStatusSchema,
})
export type OrderItem = z.infer<typeof orderItemSchema>

export const customerOrderSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  order_number: z.string(),
  status: orderStatusSchema,
  total_cents: z.number().int().nonnegative(),
  cancel_reason: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
  items: z.array(orderItemSchema),
})
export type CustomerOrder = z.infer<typeof customerOrderSchema>

export const customerNotificationSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  title: z.string(),
  body: z.string(),
  kind: notificationKindSchema,
  is_read: z.boolean(),
  action_path: z.string().nullable().optional(),
  created_at: z.string(),
})
export type CustomerNotification = z.infer<typeof customerNotificationSchema>

export type CustomerDashboardData = {
  profile: CustomerProfile
  savedBookIds: string[]
  followedAuthorIds: string[]
  orders: CustomerOrder[]
  notifications: CustomerNotification[]
}
