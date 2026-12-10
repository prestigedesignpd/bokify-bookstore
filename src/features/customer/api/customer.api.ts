import type { AuthUser } from '@/features/auth/store/useAuthStore'
import type { CartItem } from '@/features/cart/types/cart.types'
import { MOCK_BOOKS } from '@/features/catalog/data/mockCatalog'
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client'
import {
  customerNotificationSchema,
  customerOrderSchema,
  customerProfileSchema,
  profileUpdateSchema,
  type CustomerDashboardData,
  type CustomerNotification,
  type CustomerOrder,
  type CustomerProfile,
  type ProfileUpdateValues,
  type ReadingStatus,
} from '../types/customer.types'

function getStorageKey(userId: string): string {
  return `bokify-customer-v1:${userId}`
}

function shouldUseLocalMode(user: AuthUser): boolean {
  return user.isPreview || !isSupabaseConfigured()
}

function createInitialLocalState(user: AuthUser): CustomerDashboardData {
  const now = new Date().toISOString()
  const deliveredDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString()
  const processingDate = new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()

  const soldierBook = MOCK_BOOKS[0]
  const echoesBook = MOCK_BOOKS[1]
  const castleBook = MOCK_BOOKS[3]

  const sampleOrders: CustomerOrder[] = []

  if (soldierBook) {
    sampleOrders.push({
      id: `ord-${user.id}-1`,
      user_id: user.id,
      order_number: 'BKF-1042',
      status: 'delivered',
      total_cents: soldierBook.price_cents,
      cancel_reason: null,
      created_at: deliveredDate,
      updated_at: deliveredDate,
      items: [
        {
          id: `item-${user.id}-1`,
          order_id: `ord-${user.id}-1`,
          book_id: soldierBook.id,
          title: soldierBook.title,
          slug: soldierBook.slug,
          author_name: soldierBook.author.name,
          cover_image_url: soldierBook.cover_image_url,
          quantity: 1,
          unit_price_cents: soldierBook.price_cents,
          reading_status: 'reading',
        },
      ],
    })
  }

  if (echoesBook) {
    sampleOrders.unshift({
      id: `ord-${user.id}-2`,
      user_id: user.id,
      order_number: 'BKF-1089',
      status: 'processing',
      total_cents: echoesBook.price_cents,
      cancel_reason: null,
      created_at: processingDate,
      updated_at: processingDate,
      items: [
        {
          id: `item-${user.id}-2`,
          order_id: `ord-${user.id}-2`,
          book_id: echoesBook.id,
          title: echoesBook.title,
          slug: echoesBook.slug,
          author_name: echoesBook.author.name,
          cover_image_url: echoesBook.cover_image_url,
          quantity: 1,
          unit_price_cents: echoesBook.price_cents,
          reading_status: 'to_read',
        },
      ],
    })
  }

  return {
    profile: {
      user_id: user.id,
      display_name: user.username,
      bio: 'Curating a quiet personal library of contemporary fiction and hardcover editions.',
      favorite_genres: ['Fiction & Contemporary', 'Fantasy'],
      avatar_url: null,
      saved_address: '',
      saved_city: '',
      saved_postal_code: '',
      saved_country: 'United States',
      updated_at: now,
    },
    savedBookIds: castleBook ? [castleBook.id] : [],
    followedAuthorIds: [],
    orders: sampleOrders,
    notifications: [
      {
        id: `notif-${user.id}-1`,
        user_id: user.id,
        title: 'Order BKF-1089 is being prepared',
        body: 'Your hardcover edition is currently being packed at our New York studio.',
        kind: 'order',
        is_read: false,
        action_path: '/account/orders',
        created_at: processingDate,
      },
      {
        id: `notif-${user.id}-2`,
        user_id: user.id,
        title: 'Welcome to your Bokify Library',
        body: 'Save favorite titles, follow authors, and track every reading milestone in one place.',
        kind: 'promo',
        is_read: false,
        action_path: '/shop',
        created_at: deliveredDate,
      },
    ],
  }
}

function readLocalState(user: AuthUser): CustomerDashboardData {
  try {
    const raw = window.localStorage.getItem(getStorageKey(user.id))
    if (!raw) {
      const initial = createInitialLocalState(user)
      writeLocalState(user.id, initial)
      return initial
    }
    return JSON.parse(raw) as CustomerDashboardData
  } catch {
    return createInitialLocalState(user)
  }
}

function writeLocalState(userId: string, state: CustomerDashboardData): void {
  try {
    window.localStorage.setItem(getStorageKey(userId), JSON.stringify(state))
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export async function fetchCustomerDashboard(
  user: AuthUser,
): Promise<CustomerDashboardData> {
  if (shouldUseLocalMode(user)) {
    return readLocalState(user)
  }

  const supabase = getSupabaseClient()

  const [profileRes, savedRes, followsRes, ordersRes, notificationsRes] =
    await Promise.all([
      supabase
        .from('customer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase.from('saved_books').select('book_id').eq('user_id', user.id),
      supabase
        .from('author_follows')
        .select('author_id')
        .eq('user_id', user.id),
      supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('customer_notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
    ])

  let profile: CustomerProfile
  if (profileRes.data) {
    profile = customerProfileSchema.parse(profileRes.data)
  } else {
    const fallbackProfile = {
      user_id: user.id,
      display_name: user.username,
      email: user.email,
      bio: '',
      favorite_genres: [],
      avatar_url: null,
      saved_address: '',
      saved_city: '',
      saved_postal_code: '',
      saved_country: 'United States',
      updated_at: new Date().toISOString(),
    }
    await supabase.from('customer_profiles').upsert(fallbackProfile)
    profile = fallbackProfile
  }

  const orders = (ordersRes.data ?? []).map((row) =>
    customerOrderSchema.parse(row),
  )
  const notifications = (notificationsRes.data ?? []).map((row) =>
    customerNotificationSchema.parse(row),
  )

  return {
    profile,
    savedBookIds: (savedRes.data ?? []).map((row) => row.book_id),
    followedAuthorIds: (followsRes.data ?? []).map((row) => row.author_id),
    orders,
    notifications,
  }
}

export async function uploadUserAvatar(
  user: AuthUser,
  file: File,
): Promise<string> {
  if (!shouldUseLocalMode(user)) {
    const supabase = getSupabaseClient()
    const ext = file.name.split('.').pop() || 'jpg'
    const filePath = `${user.id}/avatar-${Date.now()}.${ext}`
    const { error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true })

    if (!error) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath)
      if (data?.publicUrl) return data.publicUrl
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read avatar image.'))
    }
    reader.onerror = () => reject(new Error('Could not read avatar image.'))
    reader.readAsDataURL(file)
  })
}

export async function changeCustomerPassword(
  user: AuthUser,
  newPassword: string,
): Promise<void> {
  if (newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }
  if (shouldUseLocalMode(user)) {
    return
  }
  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) {
    throw new Error(`Could not update password: ${error.message}`)
  }
}

export async function updateCustomerProfile(
  user: AuthUser,
  values: ProfileUpdateValues,
): Promise<CustomerProfile> {
  const parsed = profileUpdateSchema.parse(values)
  const now = new Date().toISOString()

  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const updated: CustomerProfile = {
      ...state.profile,
      display_name: parsed.display_name,
      bio: parsed.bio,
      favorite_genres: parsed.favorite_genres,
      avatar_url: parsed.avatar_url ?? state.profile.avatar_url,
      saved_address: parsed.saved_address,
      saved_city: parsed.saved_city,
      saved_postal_code: parsed.saved_postal_code,
      saved_country: parsed.saved_country,
      updated_at: now,
    }
    writeLocalState(user.id, { ...state, profile: updated })
    return updated
  }

  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('customer_profiles')
    .upsert({
      user_id: user.id,
      display_name: parsed.display_name,
      email: user.email,
      bio: parsed.bio,
      favorite_genres: parsed.favorite_genres,
      avatar_url: parsed.avatar_url ?? null,
      saved_address: parsed.saved_address,
      saved_city: parsed.saved_city,
      saved_postal_code: parsed.saved_postal_code,
      saved_country: parsed.saved_country,
      updated_at: now,
    })
    .select()
    .single()

  if (error) {
    throw new Error(`Could not update profile: ${error.message}`)
  }

  return customerProfileSchema.parse(data)
}

export async function toggleSavedBook(
  user: AuthUser,
  bookId: string,
): Promise<{ saved: boolean }> {
  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const exists = state.savedBookIds.includes(bookId)
    const savedBookIds = exists
      ? state.savedBookIds.filter((id) => id !== bookId)
      : [bookId, ...state.savedBookIds]
    writeLocalState(user.id, { ...state, savedBookIds })
    return { saved: !exists }
  }

  const supabase = getSupabaseClient()
  const { data: existing } = await supabase
    .from('saved_books')
    .select('id')
    .eq('user_id', user.id)
    .eq('book_id', bookId)
    .maybeSingle()

  if (existing) {
    await supabase.from('saved_books').delete().eq('id', existing.id)
    return { saved: false }
  }

  const { error } = await supabase
    .from('saved_books')
    .insert({ user_id: user.id, book_id: bookId })
  if (error) {
    throw new Error(`Could not save book: ${error.message}`)
  }
  return { saved: true }
}

export async function toggleAuthorFollow(
  user: AuthUser,
  authorId: string,
  authorName: string,
): Promise<{ following: boolean }> {
  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const exists = state.followedAuthorIds.includes(authorId)
    const followedAuthorIds = exists
      ? state.followedAuthorIds.filter((id) => id !== authorId)
      : [authorId, ...state.followedAuthorIds]

    const notifications = exists
      ? state.notifications
      : [
          {
            id: `notif-${Date.now()}`,
            user_id: user.id,
            title: `Following ${authorName}`,
            body: `You will receive updates when ${authorName} releases a new edition.`,
            kind: 'author' as const,
            is_read: false,
            action_path: '/authors',
            created_at: new Date().toISOString(),
          },
          ...state.notifications,
        ]

    writeLocalState(user.id, { ...state, followedAuthorIds, notifications })
    return { following: !exists }
  }

  const supabase = getSupabaseClient()
  const { data: existing } = await supabase
    .from('author_follows')
    .select('id')
    .eq('user_id', user.id)
    .eq('author_id', authorId)
    .maybeSingle()

  if (existing) {
    await supabase.from('author_follows').delete().eq('id', existing.id)
    return { following: false }
  }

  const { error } = await supabase
    .from('author_follows')
    .insert({ user_id: user.id, author_id: authorId })
  if (error) {
    throw new Error(`Could not follow author: ${error.message}`)
  }
  return { following: true }
}

export type PlaceOrderMeta = {
  totalCents?: number
  customerName?: string
  customerEmail?: string
  shippingAddress?: string
  couponCode?: string | null
  paymentMethod?: 'card' | 'express' | 'cod'
}

export async function placeCustomerOrder(
  user: AuthUser,
  cartItems: CartItem[],
  overrideTotalOrMeta?: number | PlaceOrderMeta,
): Promise<CustomerOrder> {
  if (cartItems.length === 0) {
    throw new Error('Your cart is empty.')
  }

  const meta: PlaceOrderMeta =
    typeof overrideTotalOrMeta === 'number'
      ? { totalCents: overrideTotalOrMeta }
      : (overrideTotalOrMeta ?? {})

  const now = new Date().toISOString()
  const orderNumber = `BKF-${Math.floor(1100 + Math.random() * 8899)}`
  const rawSubtotalCents = cartItems.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0,
  )
  const totalCents =
    typeof meta.totalCents === 'number'
      ? Math.max(0, meta.totalCents)
      : rawSubtotalCents

  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const orderId = `ord-${Date.now()}`
    const newOrder: CustomerOrder = {
      id: orderId,
      user_id: user.id,
      order_number: orderNumber,
      status: 'processing',
      total_cents: totalCents,
      cancel_reason: null,
      created_at: now,
      updated_at: now,
      items: cartItems.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        order_id: orderId,
        book_id: item.bookId,
        title: item.title,
        slug: item.slug,
        author_name: item.authorName,
        cover_image_url: item.coverImageUrl,
        quantity: item.quantity,
        unit_price_cents: item.priceCents,
        reading_status: 'to_read',
      })),
    }

    const notification: CustomerNotification = {
      id: `notif-${Date.now()}`,
      user_id: user.id,
      title: `Order ${orderNumber} placed`,
      body: `${cartItems.length} ${cartItems.length === 1 ? 'edition' : 'editions'} added to your library and queued for dispatch.`,
      kind: 'order',
      is_read: false,
      action_path: '/account/orders',
      created_at: now,
    }

    writeLocalState(user.id, {
      ...state,
      orders: [newOrder, ...state.orders],
      notifications: [notification, ...state.notifications],
    })

    return newOrder
  }

  const supabase = getSupabaseClient()
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      order_number: orderNumber,
      status: 'processing',
      total_cents: totalCents,
      customer_name: meta.customerName || user.username,
      customer_email: meta.customerEmail || user.email,
      shipping_address: meta.shippingAddress || '',
      coupon_code: meta.couponCode ?? null,
    })
    .select()
    .single()

  if (orderError || !orderData) {
    throw new Error(`Could not place order: ${orderError?.message ?? 'Unknown error'}`)
  }

  const { data: itemsData, error: itemsError } = await supabase
    .from('order_items')
    .insert(
      cartItems.map((item) => ({
        order_id: orderData.id,
        book_id: item.bookId,
        title: item.title,
        slug: item.slug,
        author_name: item.authorName,
        cover_image_url: item.coverImageUrl,
        quantity: item.quantity,
        unit_price_cents: item.priceCents,
        reading_status: 'to_read',
      })),
    )
    .select()

  if (itemsError) {
    throw new Error(`Could not record order items: ${itemsError.message}`)
  }

  await supabase.from('payments').insert({
    order_id: orderData.id,
    order_number: orderNumber,
    customer_email: meta.customerEmail || user.email,
    method: meta.paymentMethod || 'card',
    status: meta.paymentMethod === 'cod' ? 'pending' : 'paid',
    amount_cents: totalCents,
    coupon_code: meta.couponCode ?? null,
  })

  await supabase.from('customer_notifications').insert({
    user_id: user.id,
    title: `Order ${orderNumber} placed`,
    body: `Your order has been received and added to your library.`,
    kind: 'order',
    action_path: '/account/orders',
  })

  return customerOrderSchema.parse({
    ...orderData,
    items: itemsData ?? [],
  })
}

export async function cancelCustomerOrder(
  user: AuthUser,
  orderId: string,
  reason?: string,
): Promise<void> {
  const now = new Date().toISOString()

  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const target = state.orders.find((o) => o.id === orderId)
    if (!target) {
      throw new Error('Order not found.')
    }
    if (target.status !== 'processing') {
      throw new Error('Only processing orders can be cancelled.')
    }

    const orders = state.orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status: 'cancelled' as const,
            cancel_reason: reason?.trim() || 'Cancelled by customer',
            updated_at: now,
          }
        : order,
    )

    const notification: CustomerNotification = {
      id: `notif-${Date.now()}`,
      user_id: user.id,
      title: `Order ${target.order_number} cancelled`,
      body: 'Your order was cancelled and will not be dispatched.',
      kind: 'order',
      is_read: false,
      action_path: '/account/orders',
      created_at: now,
    }

    writeLocalState(user.id, {
      ...state,
      orders,
      notifications: [notification, ...state.notifications],
    })
    return
  }

  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('orders')
    .update({
      status: 'cancelled',
      cancel_reason: reason?.trim() || 'Cancelled by customer',
      updated_at: now,
    })
    .eq('id', orderId)
    .eq('user_id', user.id)
    .eq('status', 'processing')

  if (error) {
    throw new Error(`Unable to cancel order: ${error.message}`)
  }
}

export async function updateLibraryReadingStatus(
  user: AuthUser,
  orderItemId: string,
  readingStatus: ReadingStatus,
): Promise<void> {
  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const orders = state.orders.map((order) => ({
      ...order,
      items: order.items.map((item) =>
        item.id === orderItemId
          ? { ...item, reading_status: readingStatus }
          : item,
      ),
    }))
    writeLocalState(user.id, { ...state, orders })
    return
  }

  const supabase = getSupabaseClient()
  const { error } = await supabase
    .from('order_items')
    .update({ reading_status: readingStatus })
    .eq('id', orderItemId)

  if (error) {
    throw new Error(`Could not update reading status: ${error.message}`)
  }
}

export async function markNotificationRead(
  user: AuthUser,
  notificationId: string,
): Promise<void> {
  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const notifications = state.notifications.map((notif) =>
      notif.id === notificationId ? { ...notif, is_read: true } : notif,
    )
    writeLocalState(user.id, { ...state, notifications })
    return
  }

  const supabase = getSupabaseClient()
  await supabase
    .from('customer_notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('user_id', user.id)
}

export async function markAllNotificationsRead(user: AuthUser): Promise<void> {
  if (shouldUseLocalMode(user)) {
    const state = readLocalState(user)
    const notifications = state.notifications.map((notif) => ({
      ...notif,
      is_read: true,
    }))
    writeLocalState(user.id, { ...state, notifications })
    return
  }

  const supabase = getSupabaseClient()
  await supabase
    .from('customer_notifications')
    .update({ is_read: true })
    .eq('user_id', user.id)
}
