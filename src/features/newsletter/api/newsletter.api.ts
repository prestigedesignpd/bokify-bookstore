import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { newsletterSignupSchema } from '../schemas/newsletter.schema'

const LOCAL_SUBSCRIBERS_KEY = 'bokify_newsletter_subscribers'

export type NewsletterSubscribeResult = {
  status: 'subscribed' | 'already_subscribed' | 'preview_saved'
  email: string
}

function getLocalSubscribers(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SUBSCRIBERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

function saveLocalSubscriber(email: string): boolean {
  const existing = getLocalSubscribers()
  if (existing.includes(email)) {
    return false
  }
  try {
    window.localStorage.setItem(
      LOCAL_SUBSCRIBERS_KEY,
      JSON.stringify([...existing, email]),
    )
  } catch {
    // Ignore storage quota issues in private browsing.
  }
  return true
}

export async function subscribeToNewsletter(
  rawEmail: string,
): Promise<NewsletterSubscribeResult> {
  const parsed = newsletterSignupSchema.parse({ email: rawEmail })
  const normalizedEmail = parsed.email.toLowerCase()

  if (!isSupabaseConfigured()) {
    const added = saveLocalSubscriber(normalizedEmail)
    return {
      status: added ? 'preview_saved' : 'already_subscribed',
      email: normalizedEmail,
    }
  }

  const supabase = getSupabaseClient()

  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert({ email: normalizedEmail })

  if (error) {
    if (error.code === '23505') {
      return {
        status: 'already_subscribed',
        email: normalizedEmail,
      }
    }
    throw new Error(`Unable to subscribe right now: ${error.message}`)
  }

  return {
    status: 'subscribed',
    email: normalizedEmail,
  }
}
