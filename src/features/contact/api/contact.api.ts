import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  contactFormSchema,
  type ContactFormValues,
} from '../schemas/contact.schema'

export type ContactSubmissionResult = {
  status: 'sent' | 'preview_sent'
  email: string
}

export async function submitContactMessage(
  values: ContactFormValues,
): Promise<ContactSubmissionResult> {
  const parsed = contactFormSchema.parse(values)
  const normalizedEmail = parsed.email.toLowerCase()

  if (!isSupabaseConfigured()) {
    return {
      status: 'preview_sent',
      email: normalizedEmail,
    }
  }

  const supabase = getSupabaseClient()
  const { error } = await supabase.from('contact_messages').insert({
    first_name: parsed.firstName,
    last_name: parsed.lastName,
    email: normalizedEmail,
    subject: parsed.subject,
    message: parsed.message,
  })

  if (error) {
    throw new Error(`Unable to send message: ${error.message}`)
  }

  return {
    status: 'sent',
    email: normalizedEmail,
  }
}
