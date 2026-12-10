import { z } from 'zod'

export const newsletterSignupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
})

export type NewsletterSignupValues = z.infer<typeof newsletterSignupSchema>
