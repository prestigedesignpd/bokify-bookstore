export const routePaths = {
  home: '/',
  shop: '/shop',
  bestsellers: '/bestsellers',
  newArrivals: '/new-arrivals',
  authors: '/authors',
  authorDetailPattern: '/authors/:slug',
  bookDetailPattern: '/books/:slug',
  blog: '/blog',
  blogDetailPattern: '/blog/:slug',
  about: '/about',
  contact: '/contact',
  signIn: '/signin',
  signUp: '/signup',
  checkout: '/checkout',
  account: '/account',
  accountProfile: '/account/profile',
  accountLibrary: '/account/library',
  accountOrders: '/account/orders',
  accountSaved: '/account/saved',
  accountNotifications: '/account/notifications',
  admin: '/admin',
  adminLogin: '/admin/login',
  adminOverview: '/admin/overview',
  adminCatalog: '/admin/catalog',
  adminContent: '/admin/content',
  adminOrders: '/admin/orders',
  adminCommunity: '/admin/community',
  notFound: '*',
} as const

export function getBookDetailPath(slug: string): string {
  return `/books/${encodeURIComponent(slug)}`
}

export function getBlogDetailPath(slug: string): string {
  return `/blog/${encodeURIComponent(slug)}`
}

export function getAuthorDetailPath(slug: string): string {
  return `/authors/${encodeURIComponent(slug)}`
}
