import { useMutation } from '@tanstack/react-query'
import { subscribeToNewsletter } from '../api/newsletter.api'

export function useNewsletterSignup() {
  return useMutation({
    mutationFn: subscribeToNewsletter,
  })
}
