import { z } from 'zod'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { DEFAULT_MOCK_REVIEWS } from '../data/mockReviews'
import {
  bookReviewSchema,
  createBookReviewSchema,
  type BookReview,
  type CreateBookReviewValues,
} from '../schemas/review.schema'

const previewReviewsByBookId = new Map<string, BookReview[]>()

function getSeededPreviewReviews(bookId: string): BookReview[] {
  const existing = previewReviewsByBookId.get(bookId)
  if (existing) {
    return existing
  }
  const seeded = DEFAULT_MOCK_REVIEWS.map((review, index) => ({
    ...review,
    id: `${review.id}-${bookId}-${index}`,
    book_id: bookId,
  }))
  previewReviewsByBookId.set(bookId, seeded)
  return seeded
}

export async function fetchBookReviews(bookId: string): Promise<BookReview[]> {
  if (!isSupabaseConfigured()) {
    return getSeededPreviewReviews(bookId)
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('book_reviews')
    .select('id, book_id, reviewer_name, rating, comment, created_at')
    .eq('book_id', bookId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to load reviews: ${error.message}`)
  }

  return z.array(bookReviewSchema).parse(data ?? [])
}

export async function submitBookReview(
  bookId: string,
  values: CreateBookReviewValues,
): Promise<BookReview> {
  const parsed = createBookReviewSchema.parse(values)

  if (!isSupabaseConfigured()) {
    const newReview: BookReview = {
      id: `rev-${Date.now()}`,
      book_id: bookId,
      reviewer_name: parsed.reviewer_name,
      rating: parsed.rating,
      comment: parsed.comment,
      created_at: new Date().toISOString(),
    }
    const existing = getSeededPreviewReviews(bookId)
    previewReviewsByBookId.set(bookId, [newReview, ...existing])
    return newReview
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('book_reviews')
    .insert({
      book_id: bookId,
      reviewer_name: parsed.reviewer_name,
      reviewer_email: parsed.reviewer_email.toLowerCase(),
      rating: parsed.rating,
      comment: parsed.comment,
    })
    .select('id, book_id, reviewer_name, rating, comment, created_at')
    .single()

  if (error) {
    throw new Error(`Unable to submit review: ${error.message}`)
  }

  return bookReviewSchema.parse(data)
}
