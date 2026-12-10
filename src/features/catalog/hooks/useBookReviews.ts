import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchBookReviews, submitBookReview } from '../api/reviews.api'
import type {
  BookReview,
  CreateBookReviewValues,
} from '../schemas/review.schema'

export function bookReviewsQueryKey(bookId: string) {
  return ['catalog', 'reviews', bookId] as const
}

export function useBookReviews(bookId: string | undefined) {
  return useQuery({
    queryKey: bookReviewsQueryKey(bookId ?? 'none'),
    queryFn: () => fetchBookReviews(bookId!),
    enabled: Boolean(bookId),
    staleTime: 1000 * 60 * 2,
  })
}

export function useSubmitBookReview(bookId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (values: CreateBookReviewValues) =>
      submitBookReview(bookId, values),
    onSuccess: (createdReview) => {
      queryClient.setQueryData<BookReview[]>(
        bookReviewsQueryKey(bookId),
        (previous = []) => [createdReview, ...previous],
      )
    },
  })
}
