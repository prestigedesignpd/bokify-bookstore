import type { BookReview } from '../schemas/review.schema'

export const DEFAULT_MOCK_REVIEWS: Omit<BookReview, 'book_id'>[] = [
  {
    id: 'rev-seed-1',
    reviewer_name: 'Jenny Wilson',
    rating: 5,
    comment:
      'Her words weave a deeply evocative tapestry of quiet wonder, resilience, and human warmth. The edition quality is gorgeous and every chapter lingered long after I finished.',
    created_at: '2026-06-21T10:00:00.000Z',
  },
  {
    id: 'rev-seed-2',
    reviewer_name: 'Joshua Vargas',
    rating: 5,
    comment:
      'Picked this up after seeing it featured this week and could not put it down. Crisp pacing, vivid atmosphere, and one of the strongest endings I have read all year.',
    created_at: '2026-08-26T15:30:00.000Z',
  },
]
