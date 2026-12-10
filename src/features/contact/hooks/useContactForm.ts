import { useMutation } from '@tanstack/react-query'
import { submitContactMessage } from '../api/contact.api'

export function useContactForm() {
  return useMutation({
    mutationFn: submitContactMessage,
  })
}
