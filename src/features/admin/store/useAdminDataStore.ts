import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_BLOG_POSTS } from '@/features/blog/data/mockBlogPosts'
import type { BlogPost } from '@/features/blog/types/blog.types'
import {
  MOCK_AUTHORS,
  MOCK_BOOKS,
  MOCK_CATEGORIES,
} from '@/features/catalog/data/mockCatalog'
import type {
  Author,
  BookWithRelations,
  Category,
} from '@/features/catalog/types/catalog.types'
import type { OrderStatus } from '@/features/customer/types/customer.types'
import type {
  AdminRoleKey,
  AdminUserRecord,
  HomepageContent,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Publisher,
  SiteSettings,
} from '../types/admin.types'

export type AdminReviewRecord = {
  id: string
  book_id: string
  book_title: string
  reviewer_name: string
  rating: number
  comment: string
  status: 'approved' | 'hidden'
  created_at: string
}

export type AdminOrderSummary = {
  id: string
  order_number: string
  customer_name: string
  customer_email: string
  status: OrderStatus
  total_cents: number
  items_count: number
  created_at: string
}

type AdminDataState = {
  activeAdminRole: Exclude<AdminRoleKey, 'customer'>
  books: BookWithRelations[]
  authors: Author[]
  categories: Category[]
  publishers: Publisher[]
  blogPosts: BlogPost[]
  users: AdminUserRecord[]
  orders: AdminOrderSummary[]
  payments: PaymentRecord[]
  reviews: AdminReviewRecord[]
  siteSettings: SiteSettings
  homepageContent: HomepageContent

  setActiveAdminRole: (role: Exclude<AdminRoleKey, 'customer'>) => void

  upsertBook: (book: BookWithRelations) => void
  deleteBook: (bookId: string) => void
  toggleBookFlag: (
    bookId: string,
    flag: 'is_featured' | 'is_top_weekly' | 'is_bestseller',
  ) => void

  upsertAuthor: (author: Author) => void
  deleteAuthor: (authorId: string) => void

  upsertCategory: (category: Category) => void
  deleteCategory: (categoryId: string) => void

  upsertPublisher: (publisher: Publisher) => void
  deletePublisher: (publisherId: string) => void

  upsertBlogPost: (post: BlogPost) => void
  deleteBlogPost: (postId: string) => void

  updateOrderStatus: (orderId: string, status: OrderStatus) => void
  recordOrderAndPayment: (order: AdminOrderSummary, method: PaymentMethod, couponCode: string | null) => void
  updatePaymentStatus: (paymentId: string, status: PaymentStatus) => void

  updateReviewStatus: (reviewId: string, status: 'approved' | 'hidden') => void
  deleteReview: (reviewId: string) => void

  updateUserRoleAndStatus: (
    userId: string,
    role: AdminRoleKey,
    status: 'active' | 'suspended',
  ) => void

  updateSiteSettings: (settings: SiteSettings) => void
  updateHomepageContent: (content: HomepageContent) => void
}

const INITIAL_PUBLISHERS: Publisher[] = [
  {
    id: 'pub-1',
    name: 'Bokify Publishing',
    country: 'United States',
    website: 'https://bokify.example.com',
    is_active: true,
  },
  {
    id: 'pub-2',
    name: 'Emerald Press',
    country: 'United Kingdom',
    website: 'https://emeraldpress.example.com',
    is_active: true,
  },
  {
    id: 'pub-3',
    name: 'Northwind Literary',
    country: 'Canada',
    website: 'https://northwind.example.com',
    is_active: true,
  },
]

const INITIAL_USERS: AdminUserRecord[] = [
  {
    id: 'usr-admin-1',
    username: 'Bokify Admin',
    email: 'admin@bokifysitemail.com',
    role: 'super_admin',
    status: 'active',
    orders_count: 2,
    joined_at: '2026-01-12T10:00:00.000Z',
  },
  {
    id: 'usr-reader-1',
    username: 'Clara Vance',
    email: 'clara.vance@example.com',
    role: 'customer',
    status: 'active',
    orders_count: 4,
    joined_at: '2026-03-04T14:20:00.000Z',
  },
  {
    id: 'usr-editor-1',
    username: 'Marcus Reid',
    email: 'marcus.reid@bokifysitemail.com',
    role: 'catalog_editor',
    status: 'active',
    orders_count: 1,
    joined_at: '2026-04-19T09:15:00.000Z',
  },
]

const INITIAL_ORDERS: AdminOrderSummary[] = [
  {
    id: 'ord-adm-1',
    order_number: 'BKF-1042',
    customer_name: 'Clara Vance',
    customer_email: 'clara.vance@example.com',
    status: 'delivered',
    total_cents: 2900,
    items_count: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
  {
    id: 'ord-adm-2',
    order_number: 'BKF-1089',
    customer_name: 'Clara Vance',
    customer_email: 'clara.vance@example.com',
    status: 'processing',
    total_cents: 3200,
    items_count: 1,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
]

const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    order_id: 'ord-adm-1',
    order_number: 'BKF-1042',
    customer_email: 'clara.vance@example.com',
    method: 'card',
    status: 'paid',
    amount_cents: 2900,
    coupon_code: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6).toISOString(),
  },
  {
    id: 'pay-2',
    order_id: 'ord-adm-2',
    order_number: 'BKF-1089',
    customer_email: 'clara.vance@example.com',
    method: 'express',
    status: 'paid',
    amount_cents: 3200,
    coupon_code: 'BOKIFY15',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
]

const INITIAL_REVIEWS: AdminReviewRecord[] = [
  {
    id: 'rev-adm-1',
    book_id: MOCK_BOOKS[0]?.id ?? 'book-1',
    book_title: MOCK_BOOKS[0]?.title ?? 'Soldier by Olivia Wilson',
    reviewer_name: 'Elena Brooks',
    rating: 5,
    comment: 'Spare, luminous prose and a hardcover binding that feels built to last.',
    status: 'approved',
    created_at: '2026-06-18T11:30:00.000Z',
  },
  {
    id: 'rev-adm-2',
    book_id: MOCK_BOOKS[1]?.id ?? 'book-2',
    book_title: MOCK_BOOKS[1]?.title ?? 'Echoes of Your Soul',
    reviewer_name: 'Noah Sterling',
    rating: 5,
    comment: 'Every poem rewards a second quiet read.',
    status: 'approved',
    created_at: '2026-06-22T16:10:00.000Z',
  },
]

export const useAdminDataStore = create<AdminDataState>()(
  persist(
    (set) => ({
      activeAdminRole: 'super_admin',
      books: MOCK_BOOKS,
      authors: MOCK_AUTHORS,
      categories: MOCK_CATEGORIES,
      publishers: INITIAL_PUBLISHERS,
      blogPosts: MOCK_BLOG_POSTS,
      users: INITIAL_USERS,
      orders: INITIAL_ORDERS,
      payments: INITIAL_PAYMENTS,
      reviews: INITIAL_REVIEWS,
      siteSettings: {
        store_name: 'Bokify',
        support_email: 'info@bokifysitemail.com',
        support_phone: '+00 123 456 789',
        store_address: '4965 Graystone Lakes, Milledgeville, NY',
        free_shipping_threshold_cents: 3500,
        standard_shipping_cents: 595,
      },
      homepageContent: {
        hero_badge: 'Sale Up To 15% Off',
        hero_title: 'Peak 30 Books To Make It A Great Year',
        hero_cta_label: 'Shop Now',
        promo_left_title: 'Get 15% off For All new Book',
        promo_right_title: 'Find Book for All Ages',
        newsletter_title: 'Join the community',
        newsletter_subtitle: 'For newest books updates',
      },

      setActiveAdminRole: (activeAdminRole) => set({ activeAdminRole }),

      upsertBook: (book) =>
        set((state) => {
          const exists = state.books.some((item) => item.id === book.id)
          return {
            books: exists
              ? state.books.map((item) => (item.id === book.id ? book : item))
              : [book, ...state.books],
          }
        }),

      deleteBook: (bookId) =>
        set((state) => ({
          books: state.books.filter((item) => item.id !== bookId),
        })),

      toggleBookFlag: (bookId, flag) =>
        set((state) => ({
          books: state.books.map((item) =>
            item.id === bookId ? { ...item, [flag]: !item[flag] } : item,
          ),
        })),

      upsertAuthor: (author) =>
        set((state) => {
          const exists = state.authors.some((item) => item.id === author.id)
          const authors = exists
            ? state.authors.map((item) =>
                item.id === author.id ? author : item,
              )
            : [...state.authors, author]
          const books = state.books.map((book) =>
            book.author_id === author.id ? { ...book, author } : book,
          )
          return { authors, books }
        }),

      deleteAuthor: (authorId) =>
        set((state) => ({
          authors: state.authors.filter((item) => item.id !== authorId),
        })),

      upsertCategory: (category) =>
        set((state) => {
          const exists = state.categories.some(
            (item) => item.id === category.id,
          )
          const categories = exists
            ? state.categories.map((item) =>
                item.id === category.id ? category : item,
              )
            : [...state.categories, category]
          const books = state.books.map((book) =>
            book.category_id === category.id ? { ...book, category } : book,
          )
          return { categories, books }
        }),

      deleteCategory: (categoryId) =>
        set((state) => ({
          categories: state.categories.filter((item) => item.id !== categoryId),
        })),

      upsertPublisher: (publisher) =>
        set((state) => {
          const exists = state.publishers.some(
            (item) => item.id === publisher.id,
          )
          return {
            publishers: exists
              ? state.publishers.map((item) =>
                  item.id === publisher.id ? publisher : item,
                )
              : [publisher, ...state.publishers],
          }
        }),

      deletePublisher: (publisherId) =>
        set((state) => ({
          publishers: state.publishers.filter(
            (item) => item.id !== publisherId,
          ),
        })),

      upsertBlogPost: (post) =>
        set((state) => {
          const exists = state.blogPosts.some((item) => item.id === post.id)
          return {
            blogPosts: exists
              ? state.blogPosts.map((item) =>
                  item.id === post.id ? post : item,
                )
              : [post, ...state.blogPosts],
          }
        }),

      deleteBlogPost: (postId) =>
        set((state) => ({
          blogPosts: state.blogPosts.filter((item) => item.id !== postId),
        })),

      updateOrderStatus: (orderId, status) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === orderId ? { ...order, status } : order,
          ),
        })),

      recordOrderAndPayment: (order, method, couponCode) =>
        set((state) => ({
          orders: [order, ...state.orders],
          payments: [
            {
              id: `pay-${Date.now()}`,
              order_id: order.id,
              order_number: order.order_number,
              customer_email: order.customer_email,
              method,
              status: method === 'cod' ? 'pending' : 'paid',
              amount_cents: order.total_cents,
              coupon_code: couponCode,
              created_at: order.created_at,
            },
            ...state.payments,
          ],
        })),

      updatePaymentStatus: (paymentId, status) =>
        set((state) => ({
          payments: state.payments.map((payment) =>
            payment.id === paymentId ? { ...payment, status } : payment,
          ),
        })),

      updateReviewStatus: (reviewId, status) =>
        set((state) => ({
          reviews: state.reviews.map((review) =>
            review.id === reviewId ? { ...review, status } : review,
          ),
        })),

      deleteReview: (reviewId) =>
        set((state) => ({
          reviews: state.reviews.filter((review) => review.id !== reviewId),
        })),

      updateUserRoleAndStatus: (userId, role, status) =>
        set((state) => ({
          users: state.users.map((user) =>
            user.id === userId ? { ...user, role, status } : user,
          ),
        })),

      updateSiteSettings: (siteSettings) => set({ siteSettings }),

      updateHomepageContent: (homepageContent) => set({ homepageContent }),
    }),
    {
      name: 'bokify-admin-cms-v1',
    },
  ),
)
