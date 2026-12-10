import { z } from 'zod'

export const categorySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  tint_color: z.string(),
  cover_image_url: z.string().nullable(),
  display_order: z.number(),
  is_featured: z.boolean(),
})

export const authorSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  bio: z.string().nullable(),
  avatar_url: z.string().nullable(),
  book_count: z.number(),
  is_featured: z.boolean(),
  display_order: z.number(),
})

export const bookWithRelationsSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  description: z.string(),
  author_id: z.string().uuid(),
  category_id: z.string().uuid(),
  cover_image_url: z.string(),
  price_cents: z.number(),
  compare_at_price_cents: z.number().nullable(),
  rating: z.coerce.number(),
  is_featured: z.boolean(),
  is_top_weekly: z.boolean(),
  is_bestseller: z.boolean(),
  badge_text: z.string().nullable(),
  published_year: z.number().nullable(),
  display_order: z.number(),
  created_at: z.string().optional(),
  author: authorSchema,
  category: categorySchema,
})

export type Category = z.infer<typeof categorySchema>
export type Author = z.infer<typeof authorSchema>
export type BookWithRelations = z.infer<typeof bookWithRelationsSchema>

export type HomeCatalogData = {
  categories: Category[]
  topWeeklyBooks: BookWithRelations[]
  featuredBooks: BookWithRelations[]
  allBooks: BookWithRelations[]
  bestsellers: BookWithRelations[]
  newArrivals: BookWithRelations[]
  topAuthors: Author[]
}
