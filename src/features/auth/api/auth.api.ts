import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  forgotPasswordSchema,
  signInSchema,
  signUpSchema,
  type ForgotPasswordValues,
  type SignInValues,
  type SignUpValues,
} from '../schemas/auth.schema'
import type { AuthUser } from '../store/useAuthStore'

export type AuthResult = {
  user: AuthUser
  requiresEmailConfirmation: boolean
}

export async function signInWithEmail(values: SignInValues): Promise<AuthResult> {
  const parsed = signInSchema.parse(values)
  const normalizedEmail = parsed.email.toLowerCase()

  if (!isSupabaseConfigured()) {
    const derivedName = normalizedEmail.split('@')[0] || 'Reader'
    return {
      user: {
        id: `preview-${normalizedEmail}`,
        email: normalizedEmail,
        username: derivedName,
        isPreview: true,
      },
      requiresEmailConfirmation: false,
    }
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password: parsed.password,
  })

  if (error) {
    throw new Error(error.message)
  }

  const authUser = data.user
  const metadata = authUser.user_metadata as Record<string, unknown> | undefined
  const username =
    typeof metadata?.username === 'string' && metadata.username.trim()
      ? metadata.username
      : (authUser.email?.split('@')[0] ?? 'Reader')

  return {
    user: {
      id: authUser.id,
      email: authUser.email ?? normalizedEmail,
      username,
      isPreview: false,
    },
    requiresEmailConfirmation: false,
  }
}

export async function signUpWithEmail(values: SignUpValues): Promise<AuthResult> {
  const parsed = signUpSchema.parse(values)
  const normalizedEmail = parsed.email.toLowerCase()

  if (!isSupabaseConfigured()) {
    return {
      user: {
        id: `preview-${normalizedEmail}`,
        email: normalizedEmail,
        username: parsed.username,
        isPreview: true,
      },
      requiresEmailConfirmation: false,
    }
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password: parsed.password,
    options: {
      data: {
        username: parsed.username,
      },
    },
  })

  if (error) {
    throw new Error(error.message)
  }

  const authUser = data.user
  if (!authUser) {
    throw new Error('Account created, please check your email to verify.')
  }

  return {
    user: {
      id: authUser.id,
      email: authUser.email ?? normalizedEmail,
      username: parsed.username,
      isPreview: false,
    },
    requiresEmailConfirmation: !data.session,
  }
}

export async function requestPasswordReset(
  values: ForgotPasswordValues,
): Promise<{ email: string; isPreview: boolean }> {
  const parsed = forgotPasswordSchema.parse(values)
  const normalizedEmail = parsed.email.toLowerCase()

  if (!isSupabaseConfigured()) {
    return { email: normalizedEmail, isPreview: true }
  }

  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
    redirectTo: `${window.location.origin}/signin`,
  })

  if (error) {
    throw new Error(error.message)
  }

  return { email: normalizedEmail, isPreview: false }
}

export async function signOutUser(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient()
    const { error } = await supabase.auth.signOut()
    if (error) {
      throw new Error(error.message)
    }
  }
}
