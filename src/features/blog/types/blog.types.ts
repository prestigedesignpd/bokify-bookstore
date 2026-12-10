import { z } from 'zod'

export const blogPostSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  category: z.string(),
  read_time_minutes: z.number(),
  cover_image_url: z.string(),
  inset_image_url: z.string().nullable(),
  content_intro: z.string(),
  callout_quote: z.string(),
  section_heading: z.string(),
  section_body: z.string(),
  highlights: z.array(z.string()),
  closing_heading: z.string(),
  closing_body: z.string(),
  author_name: z.string(),
  author_role: z.string(),
  author_bio: z.string(),
  author_avatar_url: z.string().nullable(),
  is_featured: z.boolean(),
  published_at: z.string(),
})

export type BlogPost = z.infer<typeof blogPostSchema>
