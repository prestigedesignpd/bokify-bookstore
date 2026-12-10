import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { z } from 'zod'
import type { Database } from './database.types'

const supabaseEnvironmentSchema = z.object({
  VITE_SUPABASE_URL: z
    .string()
    .url()
    .regex(/^https?:\/\//i, {
      message: 'must use HTTP or HTTPS',
    })
    .refine((value) => !value.includes('your-project.supabase.co'), {
      message: 'replace placeholder URL in .env.local with your Supabase project URL',
    }),
  VITE_SUPABASE_ANON_KEY: z
    .string()
    .trim()
    .min(1)
    .refine((value) => value !== 'your-supabase-anon-key', {
      message: 'replace placeholder anon key in .env.local with your Supabase anon key',
    }),
})

let supabaseClient: SupabaseClient<Database> | undefined

export function isSupabaseConfigured(): boolean {
  return supabaseEnvironmentSchema.safeParse(import.meta.env).success
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (supabaseClient) {
    return supabaseClient
  }

  const result = supabaseEnvironmentSchema.safeParse(import.meta.env)

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
    throw new Error(`Invalid Supabase environment configuration: ${details}`)
  }

  supabaseClient = createClient<Database>(
    result.data.VITE_SUPABASE_URL,
    result.data.VITE_SUPABASE_ANON_KEY,
  )

  return supabaseClient
}
