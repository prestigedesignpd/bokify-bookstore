import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { routePaths } from '@/app/router/paths'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    const previous = document.title
    document.title = title
      ? `${title} — Bokify`
      : 'Bokify — Curated Book Store'
    return () => {
      document.title = previous
    }
  }, [title])
}

export function useRouteDocumentTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    const routeTitles: Record<string, string> = {
      [routePaths.home]: 'Bokify',
      [routePaths.shop]: 'Shop Books',
      [routePaths.bestsellers]: 'Bestsellers',
      [routePaths.newArrivals]: 'New Arrivals',
      [routePaths.authors]: 'Authors',
      [routePaths.blog]: 'Book Blog',
      [routePaths.about]: 'About Us',
      [routePaths.contact]: 'Contact',
      [routePaths.signIn]: 'Sign In',
      [routePaths.signUp]: 'Create Account',
      [routePaths.checkout]: 'Checkout',
      [routePaths.accountProfile]: 'Personal Profile',
      [routePaths.accountLibrary]: 'My Library',
      [routePaths.accountOrders]: 'Orders & Purchases',
      [routePaths.accountSaved]: 'Saved Books',
      [routePaths.accountNotifications]: 'Notifications',
      [routePaths.adminLogin]: 'Admin Login',
      [routePaths.adminOverview]: 'Admin Overview',
      [routePaths.adminCatalog]: 'Book Catalog',
      [routePaths.adminContent]: 'Blog & CMS',
      [routePaths.adminOrders]: 'Orders',
      [routePaths.adminCommunity]: 'Users & Reviews',
    }

    let section = 'Bokify'
    let title = routeTitles[pathname]

    if (!title && pathname.startsWith('/authors/')) {
      title = 'Author'
      section = 'Authors'
    } else if (!title && pathname.startsWith('/books/')) {
      title = 'Book Details'
      section = 'Bokify'
    } else if (!title && pathname.startsWith('/blog/')) {
      title = 'Blog Article'
      section = 'Book Blog'
    } else if (!title && pathname.startsWith('/account/')) {
      section = 'My Account'
    } else if (!title && pathname.startsWith('/admin/')) {
      section = 'Admin'
    } else if (!title) {
      title = 'Page Not Found'
      section = 'Bokify'
    }

    if (pathname === routePaths.home) {
      document.title = 'Bokify — Curated Book Store'
    } else if (pathname.startsWith('/admin/')) {
      document.title = `${title ?? 'Admin'} — Bokify Admin`
    } else if (pathname.startsWith('/account/')) {
      document.title = `${title ?? 'My Account'} — Bokify`
    } else {
      document.title = `${title ?? section} — ${section === 'Bokify' ? 'Bokify' : `Bokify ${section}`}`
    }

    const descriptions: Record<string, string> = {
      [routePaths.home]: 'Discover curated books, bestselling editions, and new literary releases at Bokify.',
      [routePaths.shop]: 'Browse the full Bokify book catalog by category, author, price, and rating.',
      [routePaths.bestsellers]: 'Explore reader favorites and bestselling books from the Bokify collection.',
      [routePaths.newArrivals]: 'Discover newly published and recently added books at Bokify.',
      [routePaths.authors]: 'Explore authors and their books in the Bokify catalog.',
      [routePaths.blog]: 'Read thoughtful book reviews, reading guides, and stories from the Bokify community.',
      [routePaths.about]: 'Learn about Bokify and our curated approach to books and reading.',
      [routePaths.contact]: 'Get in touch with the Bokify team.',
    }

    const description =
      descriptions[pathname] ??
      'Bokify — Curated books, literary discoveries, and modern reading essentials.'
    let metaDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    )
    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.name = 'description'
      document.head.append(metaDescription)
    }
    metaDescription.content = description

    let fullTitle = document.title
    let ogTitle = document.querySelector<HTMLMetaElement>(
      'meta[property="og:title"]',
    )
    if (!ogTitle) {
      ogTitle = document.createElement('meta')
      ogTitle.setAttribute('property', 'og:title')
      document.head.append(ogTitle)
    }
    ogTitle.content = fullTitle

    let ogDescription = document.querySelector<HTMLMetaElement>(
      'meta[property="og:description"]',
    )
    if (!ogDescription) {
      ogDescription = document.createElement('meta')
      ogDescription.setAttribute('property', 'og:description')
      document.head.append(ogDescription)
    }
    ogDescription.content = description

    let twitterTitle = document.querySelector<HTMLMetaElement>(
      'meta[name="twitter:title"]',
    )
    if (!twitterTitle) {
      twitterTitle = document.createElement('meta')
      twitterTitle.name = 'twitter:title'
      document.head.append(twitterTitle)
    }
    twitterTitle.content = fullTitle

    let twitterDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="twitter:description"]',
    )
    if (!twitterDescription) {
      twitterDescription = document.createElement('meta')
      twitterDescription.name = 'twitter:description'
      document.head.append(twitterDescription)
    }
    twitterDescription.content = description

    document.documentElement.dataset.route = pathname
  }, [pathname])
}
