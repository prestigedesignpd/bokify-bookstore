import type { BlogPost } from '@/features/blog/types/blog.types'
import {
  AVAILABLE_COUPONS,
  type CouponDefinition,
} from '@/features/cart/utils/coupons'
import type {
  Author,
  BookWithRelations,
  Category,
} from '@/features/catalog/types/catalog.types'
import type {
  OrderItem,
  OrderStatus,
} from '@/features/customer/types/customer.types'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  useAdminDataStore,
  type AdminOrderSummary,
  type AdminReviewRecord,
} from '../store/useAdminDataStore'
import type {
  HomepageContent,
  PaymentRecord,
  PaymentStatus,
  Publisher,
  SiteSettings,
} from '../types/admin.types'

export type NewsletterSubscriberRecord = {
  id: string
  email: string
  created_at: string
}

export type AdminOrderWithDetails = AdminOrderSummary & {
  user_id?: string
  shipping_address?: string
  coupon_code?: string | null
  items: OrderItem[]
}

export type AdminWorkspaceData = {
  books: BookWithRelations[]
  authors: Author[]
  categories: Category[]
  publishers: Publisher[]
  blogPosts: BlogPost[]
  orders: AdminOrderWithDetails[]
  payments: PaymentRecord[]
  reviews: AdminReviewRecord[]
  newsletterSubscribers: NewsletterSubscriberRecord[]
  coupons: CouponDefinition[]
  liveUsers: {
    id: string
    username: string
    email: string
    bio: string
    updated_at: string
  }[]
  siteSettings: SiteSettings
  homepageContent: HomepageContent
}

export async function fetchAdminWorkspace(): Promise<AdminWorkspaceData> {
  const local = useAdminDataStore.getState()

  if (!isSupabaseConfigured()) {
    return {
      books: local.books,
      authors: local.authors,
      categories: local.categories,
      publishers: local.publishers,
      blogPosts: local.blogPosts,
      orders: local.orders.map((o) => ({ ...o, items: [] })),
      payments: local.payments,
      reviews: local.reviews,
      newsletterSubscribers: [],
      coupons: Object.values(AVAILABLE_COUPONS),
      liveUsers: [],
      siteSettings: local.siteSettings,
      homepageContent: local.homepageContent,
    }
  }

  const supabase = getSupabaseClient()

  const [
    booksRes,
    authorsRes,
    categoriesRes,
    publishersRes,
    blogRes,
    ordersRes,
    orderItemsRes,
    paymentsRes,
    reviewsRes,
    newsletterRes,
    couponsRes,
    profilesRes,
    settingsRes,
    homeRes,
  ] = await Promise.all([
    supabase
      .from('books')
      .select(
        `*, author:authors!books_author_id_fkey(*), category:categories!books_category_id_fkey(*)`,
      )
      .order('display_order', { ascending: true }),
    supabase
      .from('authors')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase.from('publishers').select('*').order('name', { ascending: true }),
    supabase
      .from('blog_posts')
      .select('*')
      .order('published_at', { ascending: false }),
    supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase.from('order_items').select('*'),
    supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('book_reviews')
      .select('*, book:books!book_reviews_book_id_fkey(title)')
      .order('created_at', { ascending: false }),
    supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase.from('coupons').select('*').order('created_at', { ascending: false }),
    supabase
      .from('customer_profiles')
      .select('user_id, display_name, email, bio, updated_at'),
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('homepage_content').select('*').eq('id', 1).maybeSingle(),
  ])

  const books = (booksRes.data ?? []) as unknown as BookWithRelations[]
  const authors = (authorsRes.data ?? []) as Author[]
  const categories = (categoriesRes.data ?? []) as Category[]
  const publishers =
    (publishersRes.data ?? []).length > 0
      ? (publishersRes.data as Publisher[])
      : local.publishers
  const blogPosts = (blogRes.data ?? []).map((row) => ({
    ...row,
    highlights: Array.isArray(row.highlights)
      ? (row.highlights as string[])
      : [],
  })) as BlogPost[]

  const itemsByOrder = new Map<string, OrderItem[]>()
  for (const rawItem of orderItemsRes.data ?? []) {
    const item = rawItem as unknown as OrderItem
    const list = itemsByOrder.get(item.order_id) ?? []
    list.push(item)
    itemsByOrder.set(item.order_id, list)
  }

  const orders: AdminOrderWithDetails[] = (ordersRes.data ?? []).map((row) => {
    const extra = row as unknown as {
      customer_name?: string
      customer_email?: string
      shipping_address?: string
      coupon_code?: string | null
    }
    const items = itemsByOrder.get(row.id) ?? []
    return {
      id: row.id,
      user_id: row.user_id,
      order_number: row.order_number,
      customer_name: extra.customer_name || 'Reader',
      customer_email: extra.customer_email || row.user_id.slice(0, 8),
      shipping_address: extra.shipping_address || '',
      coupon_code: extra.coupon_code ?? null,
      status: row.status as OrderStatus,
      total_cents: row.total_cents,
      items_count: items.reduce((sum, it) => sum + it.quantity, 0) || 1,
      created_at: row.created_at,
      items,
    }
  })

  const payments = (paymentsRes.data ?? []) as PaymentRecord[]

  const reviews: AdminReviewRecord[] = (reviewsRes.data ?? []).map((row) => ({
    id: row.id,
    book_id: row.book_id,
    book_title:
      (row.book as { title?: string } | null)?.title ?? 'Book Edition',
    reviewer_name: row.reviewer_name,
    rating: row.rating,
    comment: row.comment,
    status: row.is_approved === false ? 'hidden' : 'approved',
    created_at: row.created_at,
  }))

  const newsletterSubscribers = (newsletterRes.data ??
    []) as NewsletterSubscriberRecord[]

  const coupons: CouponDefinition[] = (couponsRes.data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    label: row.label,
    type: row.type as CouponDefinition['type'],
    value: row.value,
    is_active: row.is_active,
  }))

  const liveUsers = (profilesRes.data ?? []).map((row) => ({
    id: row.user_id,
    username: row.display_name,
    email: row.email || '',
    bio: row.bio,
    updated_at: row.updated_at,
  }))

  return {
    books,
    authors,
    categories,
    publishers,
    blogPosts,
    orders,
    payments,
    reviews,
    newsletterSubscribers,
    coupons,
    liveUsers,
    siteSettings: settingsRes.data
      ? {
          store_name: settingsRes.data.store_name,
          support_email: settingsRes.data.support_email,
          support_phone: settingsRes.data.support_phone,
          store_address: settingsRes.data.store_address,
          free_shipping_threshold_cents:
            settingsRes.data.free_shipping_threshold_cents,
          standard_shipping_cents: settingsRes.data.standard_shipping_cents,
        }
      : local.siteSettings,
    homepageContent: homeRes.data
      ? {
          hero_badge: homeRes.data.hero_badge,
          hero_title: homeRes.data.hero_title,
          hero_cta_label: homeRes.data.hero_cta_label,
          promo_left_title: homeRes.data.promo_left_title,
          promo_right_title: homeRes.data.promo_right_title,
          newsletter_title: homeRes.data.newsletter_title,
          newsletter_subtitle: homeRes.data.newsletter_subtitle,
        }
      : local.homepageContent,
  }
}

export async function uploadBookCoverFile(file: File): Promise<string> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseClient()
    const ext = file.name.split('.').pop() || 'jpg'
    const filePath = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage
      .from('book-covers')
      .upload(filePath, file, { upsert: true })

    if (!error) {
      const { data } = supabase.storage
        .from('book-covers')
        .getPublicUrl(filePath)
      if (data?.publicUrl) return data.publicUrl
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Could not read image file.'))
      }
    }
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.readAsDataURL(file)
  })
}

export async function saveBookToDb(
  book: BookWithRelations,
  isNew: boolean,
): Promise<void> {
  useAdminDataStore.getState().upsertBook(book)
  if (!isSupabaseConfigured()) return

  const supabase = getSupabaseClient()
  const payload = {
    slug: book.slug,
    title: book.title,
    subtitle: book.subtitle,
    description: book.description,
    author_id: book.author_id,
    category_id: book.category_id,
    cover_image_url: book.cover_image_url,
    price_cents: book.price_cents,
    compare_at_price_cents: book.compare_at_price_cents,
    rating: book.rating,
    is_featured: book.is_featured,
    is_top_weekly: book.is_top_weekly,
    is_bestseller: book.is_bestseller,
    badge_text: book.badge_text,
    published_year: book.published_year,
    display_order: book.display_order,
  }

  const { error } = isNew
    ? await supabase.from('books').insert(payload)
    : await supabase.from('books').update(payload).eq('id', book.id)

  if (error) throw new Error(error.message)
}

export async function deleteBookFromDb(bookId: string): Promise<void> {
  useAdminDataStore.getState().deleteBook(bookId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('books').delete().eq('id', bookId)
  if (error) throw new Error(error.message)
}

export async function toggleBookFlagInDb(
  bookId: string,
  flag: 'is_featured' | 'is_top_weekly' | 'is_bestseller',
  nextValue: boolean,
): Promise<void> {
  useAdminDataStore.getState().toggleBookFlag(bookId, flag)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const patch =
    flag === 'is_featured'
      ? { is_featured: nextValue }
      : flag === 'is_top_weekly'
        ? { is_top_weekly: nextValue }
        : { is_bestseller: nextValue }
  const { error } = await supabase.from('books').update(patch).eq('id', bookId)
  if (error) throw new Error(error.message)
}

export async function saveAuthorToDb(
  author: Author,
  isNew: boolean,
): Promise<void> {
  useAdminDataStore.getState().upsertAuthor(author)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const payload = {
    slug: author.slug,
    name: author.name,
    bio: author.bio,
    avatar_url: author.avatar_url,
    book_count: author.book_count,
    is_featured: author.is_featured,
    display_order: author.display_order,
  }
  const { error } = isNew
    ? await supabase.from('authors').insert(payload)
    : await supabase.from('authors').update(payload).eq('id', author.id)
  if (error) throw new Error(error.message)
}

export async function deleteAuthorFromDb(authorId: string): Promise<void> {
  useAdminDataStore.getState().deleteAuthor(authorId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('authors').delete().eq('id', authorId)
  if (error) throw new Error(error.message)
}

export async function saveCategoryToDb(
  category: Category,
  isNew: boolean,
): Promise<void> {
  useAdminDataStore.getState().upsertCategory(category)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const payload = {
    slug: category.slug,
    name: category.name,
    description: category.description,
    tint_color: category.tint_color,
    cover_image_url: category.cover_image_url,
    display_order: category.display_order,
    is_featured: category.is_featured,
  }
  const { error } = isNew
    ? await supabase.from('categories').insert(payload)
    : await supabase.from('categories').update(payload).eq('id', category.id)
  if (error) throw new Error(error.message)
}

export async function deleteCategoryFromDb(categoryId: string): Promise<void> {
  useAdminDataStore.getState().deleteCategory(categoryId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
  if (error) throw new Error(error.message)
}

export async function savePublisherToDb(publisher: Publisher): Promise<void> {
  useAdminDataStore.getState().upsertPublisher(publisher)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('publishers').insert({
    name: publisher.name,
    country: publisher.country,
    website: publisher.website,
    is_active: publisher.is_active,
  })
  if (error) throw new Error(error.message)
}

export async function deletePublisherFromDb(
  publisherId: string,
): Promise<void> {
  useAdminDataStore.getState().deletePublisher(publisherId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('publishers')
    .delete()
    .eq('id', publisherId)
  if (error) throw new Error(error.message)
}

export async function saveBlogPostToDb(
  post: BlogPost,
  isNew: boolean,
): Promise<void> {
  useAdminDataStore.getState().upsertBlogPost(post)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const payload = {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    read_time_minutes: post.read_time_minutes,
    cover_image_url: post.cover_image_url,
    inset_image_url: post.inset_image_url,
    content_intro: post.content_intro,
    callout_quote: post.callout_quote,
    section_heading: post.section_heading,
    section_body: post.section_body,
    highlights: post.highlights,
    closing_heading: post.closing_heading,
    closing_body: post.closing_body,
    author_name: post.author_name,
    author_role: post.author_role,
    author_bio: post.author_bio,
    author_avatar_url: post.author_avatar_url,
    is_featured: post.is_featured,
    published_at: post.published_at,
  }
  const { error } = isNew
    ? await supabase.from('blog_posts').insert(payload)
    : await supabase.from('blog_posts').update(payload).eq('id', post.id)
  if (error) throw new Error(error.message)
}

export async function deleteBlogPostFromDb(postId: string): Promise<void> {
  useAdminDataStore.getState().deleteBlogPost(postId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('blog_posts').delete().eq('id', postId)
  if (error) throw new Error(error.message)
}

export async function updateOrderStatusInDb(
  orderId: string,
  orderNumber: string,
  status: OrderStatus,
  userId?: string,
): Promise<void> {
  useAdminDataStore.getState().updateOrderStatus(orderId, status)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId)
  if (error) throw new Error(error.message)

  if (userId) {
    await supabase.from('customer_notifications').insert({
      user_id: userId,
      title: `Order ${orderNumber} is now ${status}`,
      body: `Your order status was updated to ${status}.`,
      kind: 'order',
      action_path: '/account/orders',
    })
  }
}

export async function updatePaymentStatusInDb(
  paymentId: string,
  status: PaymentStatus,
): Promise<void> {
  useAdminDataStore.getState().updatePaymentStatus(paymentId, status)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('payments')
    .update({ status })
    .eq('id', paymentId)
  if (error) throw new Error(error.message)
}

export async function toggleReviewApprovalInDb(
  reviewId: string,
  isApproved: boolean,
): Promise<void> {
  useAdminDataStore
    .getState()
    .updateReviewStatus(reviewId, isApproved ? 'approved' : 'hidden')
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('book_reviews')
    .update({ is_approved: isApproved })
    .eq('id', reviewId)
  if (error) throw new Error(error.message)
}

export async function saveCouponToDb(coupon: CouponDefinition): Promise<void> {
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('coupons').insert({
    code: coupon.code.trim().toUpperCase(),
    label: coupon.label.trim(),
    type: coupon.type,
    value: coupon.value,
    is_active: true,
  })
  if (error) throw new Error(error.message)
}

export async function toggleCouponActiveInDb(
  id: string,
  isActive: boolean,
): Promise<void> {
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('coupons')
    .update({ is_active: isActive })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteCouponFromDb(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteReviewFromDb(reviewId: string): Promise<void> {
  useAdminDataStore.getState().deleteReview(reviewId)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('book_reviews')
    .delete()
    .eq('id', reviewId)
  if (error) throw new Error(error.message)
}

export async function deleteNewsletterFromDb(id: string): Promise<void> {
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('newsletter_subscribers')
    .delete()
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function saveHomepageContentToDb(
  content: HomepageContent,
): Promise<void> {
  useAdminDataStore.getState().updateHomepageContent(content)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('homepage_content')
    .upsert({ id: 1, ...content, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}

export async function saveSiteSettingsToDb(
  settings: SiteSettings,
): Promise<void> {
  useAdminDataStore.getState().updateSiteSettings(settings)
  if (!isSupabaseConfigured()) return
  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 1, ...settings, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}
