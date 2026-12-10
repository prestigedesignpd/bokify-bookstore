import { z } from 'zod'
import { useAdminDataStore } from '@/features/admin/store/useAdminDataStore'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { blogPostSchema, type BlogPost } from '../types/blog.types'

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) {
    return useAdminDataStore.getState().blogPosts
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('blog_posts')
    .select(
      'id, slug, title, excerpt, category, read_time_minutes, cover_image_url, inset_image_url, content_intro, callout_quote, section_heading, section_body, highlights, closing_heading, closing_body, author_name, author_role, author_bio, author_avatar_url, is_featured, published_at',
    )
    .order('published_at', { ascending: false })

  if (error) {
    throw new Error(`Failed to load blog posts: ${error.message}`)
  }

  return z.array(blogPostSchema).parse(data ?? [])
}
