import { z } from 'zod'

export const contactFormSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required.')
    .max(60),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required.')
    .max(60),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Please enter a valid email address.'),
  subject: z
    .string()
    .trim()
    .min(2, 'Please enter a subject.')
    .max(120),
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters.')
    .max(2000),
})

export type ContactFormValues = z.infer<typeof contactFormSchema>
