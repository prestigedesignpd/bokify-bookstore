import { z } from 'zod'

export const bookReviewSchema = z.object({
  id: z.string(),
  book_id: z.string(),
  reviewer_name: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string(),
  created_at: z.string(),
})

export const createBookReviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, 'Please select a star rating.')
    .max(5),
  reviewer_name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(80),
  reviewer_email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  comment: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters in your review.')
    .max(1000),
})

export type BookReview = z.infer<typeof bookReviewSchema>
export type CreateBookReviewValues = z.infer<typeof createBookReviewSchema>
