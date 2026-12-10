import { z } from 'zod'
import { useAdminDataStore } from '@/features/admin/store/useAdminDataStore'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  authorSchema,
  bookWithRelationsSchema,
  categorySchema,
  type HomeCatalogData,
} from '../types/catalog.types'

export async function fetchHomeCatalog(): Promise<HomeCatalogData> {
  if (!isSupabaseConfigured()) {
    const state = useAdminDataStore.getState()
    const categories = state.categories.filter((c) => c.is_featured)
    const topAuthors = state.authors
      .filter((a) => a.is_featured)
      .slice(0, 4)
    const allBooks = state.books
    const bestsellers = [...allBooks]
      .sort(
        (a, b) =>
          Number(b.is_bestseller) - Number(a.is_bestseller) ||
          b.rating - a.rating,
      )
      .slice(0, 8)
    const newArrivals = [...allBooks].reverse().slice(0, 8)
    return {
      categories,
      topWeeklyBooks: allBooks.filter((b) => b.is_top_weekly).slice(0, 2),
      featuredBooks: allBooks.filter((b) => b.is_featured).slice(0, 8),
      allBooks,
      bestsellers,
      newArrivals,
      topAuthors,
    }
  }

  const supabase = getSupabaseClient()

  const [categoriesResult, authorsResult, booksResult, salesResult] =
    await Promise.all([
    supabase
      .from('categories')
      .select(
        'id, slug, name, description, tint_color, cover_image_url, display_order, is_featured',
      )
      .eq('is_featured', true)
      .order('display_order', { ascending: true }),
    supabase
      .from('authors')
      .select(
        'id, slug, name, bio, avatar_url, book_count, is_featured, display_order',
      )
      .eq('is_featured', true)
      .order('display_order', { ascending: true })
      .limit(4),
    supabase
      .from('books')
      .select(
        `
        id,
        slug,
        title,
        subtitle,
        description,
        author_id,
        category_id,
        cover_image_url,
        price_cents,
        compare_at_price_cents,
        rating,
        is_featured,
        is_top_weekly,
        is_bestseller,
        badge_text,
        published_year,
        display_order,
        created_at,
        author:authors!books_author_id_fkey (
          id, slug, name, bio, avatar_url, book_count, is_featured, display_order
        ),
        category:categories!books_category_id_fkey (
          id, slug, name, description, tint_color, cover_image_url, display_order, is_featured
        )
      `,
      )
      .order('display_order', { ascending: true }),
    supabase.rpc('get_book_sales_counts' as never),
  ])

  if (categoriesResult.error) {
    throw new Error(
      `Failed to load categories: ${categoriesResult.error.message}`,
    )
  }
  if (authorsResult.error) {
    throw new Error(`Failed to load authors: ${authorsResult.error.message}`)
  }
  if (booksResult.error) {
    throw new Error(`Failed to load books: ${booksResult.error.message}`)
  }

  const categories = z.array(categorySchema).parse(categoriesResult.data ?? [])
  const topAuthors = z.array(authorSchema).parse(authorsResult.data ?? [])
  const allBooks = z
    .array(bookWithRelationsSchema)
    .parse(booksResult.data ?? [])

  const salesMap = new Map<string, number>()
  const salesRows = (salesResult.data ?? []) as {
    book_id: string
    units_sold: number
  }[]
  for (const row of salesRows) {
    salesMap.set(row.book_id, Number(row.units_sold) || 0)
  }

  const bestsellers = [...allBooks]
    .sort(
      (a, b) =>
        (Number(b.is_bestseller) * 1000 +
          (salesMap.get(b.id) ?? 0) * 10 +
          b.rating) -
        (Number(a.is_bestseller) * 1000 +
          (salesMap.get(a.id) ?? 0) * 10 +
          a.rating),
    )
    .slice(0, 8)

  const newArrivals = [...allBooks]
    .sort((a, b) => {
      const aTime = a.created_at ? Date.parse(a.created_at) : 0
      const bTime = b.created_at ? Date.parse(b.created_at) : 0
      if (bTime !== aTime) return bTime - aTime
      return b.display_order - a.display_order
    })
    .slice(0, 8)

  return {
    categories,
    topAuthors,
    allBooks,
    topWeeklyBooks: allBooks.filter((book) => book.is_top_weekly).slice(0, 2),
    featuredBooks: allBooks.filter((book) => book.is_featured).slice(0, 8),
    bestsellers,
    newArrivals,
  }
}
