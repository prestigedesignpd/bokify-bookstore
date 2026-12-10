import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import nineElevenLogo from '@/assets/developer/9eleventech.png'
import { getBookDetailPath, routePaths } from '@/app/router/paths'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { StarRating } from '@/components/shared/StarRating'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { useHomeCatalog } from '@/features/catalog/hooks/useHomeCatalog'
import { useCatalogFilterStore } from '@/features/catalog/store/useCatalogFilterStore'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE } from '@/lib/motion'

const CURRENT_YEAR = new Date().getFullYear()

type SocialLinkItem = {
  label: string
  href: string
  icon: ReactNode
}

const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
      </svg>
    ),
  },
  {
    label: 'X (Twitter)',
    href: 'https://x.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
      </svg>
    ),
  },
]

export function SiteFooter() {
  const { data } = useHomeCatalog()
  const location = useLocation()
  const navigate = useNavigate()
  const openCart = useCartStore((state) => state.openCart)
  const clearFilters = useCatalogFilterStore((state) => state.clearFilters)
  const setDiscountedOnly = useCatalogFilterStore(
    (state) => state.setDiscountedOnly,
  )

  const bestsellers = (data?.bestsellers ?? []).slice(0, 2)

  const goToHomeSection = (hash: string) => {
    if (location.pathname !== routePaths.home) {
      navigate(routePaths.home)
      setTimeout(() => {
        if (hash === '#top') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
          return
        }
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
      }, 80)
      return
    }

    if (hash === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <footer id="footer-contact" className="bg-surface-dark text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.45, delay: 0, ease: EDITORIAL_EASE }}
          >
            <BrandLogo inverted />
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                <span>4965 Graystone Lakes, Milledgeville, NY</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-emerald-400" />
                <a
                  href="mailto:info@bokifybooks.com"
                  className="transition-colors hover:text-white"
                >
                  info@bokifybooks.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-emerald-400" />
                <a
                  href="tel:+00123456789"
                  className="transition-colors hover:text-white"
                >
                  +00 123 456 789
                </a>
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, icon }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  whileHover={{ y: -2, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className="flex size-8.5 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-primary hover:text-white"
                >
                  {icon}
                </motion.a>
              ))}
            </div>

            <Link
              to={routePaths.shop}
              onClick={() => {
                clearFilters()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="group mt-6 inline-flex items-center gap-2 text-xs font-medium text-white/80 transition-colors hover:text-emerald-400"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.45, delay: 0.08, ease: EDITORIAL_EASE }}
          >
            <h3 className="font-heading text-base font-semibold text-white">
              Main page
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              <li>
                <button
                  type="button"
                  onClick={() => goToHomeSection('#top')}
                  className="cursor-pointer transition-colors hover:text-emerald-400"
                >
                  Home Page
                </button>
              </li>
              <li>
                <Link
                  to={routePaths.about}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to={routePaths.shop}
                  onClick={() => {
                    clearFilters()
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="transition-colors hover:text-emerald-400"
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  to={routePaths.bestsellers}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Bestsellers
                </Link>
              </li>
              <li>
                <Link
                  to={routePaths.blog}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  to={getBookDetailPath('soldier-by-olivia-wilson')}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Single Product
                </Link>
              </li>
              <li>
                <Link
                  to={routePaths.contact}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.45, delay: 0.16, ease: EDITORIAL_EASE }}
          >
            <h3 className="font-heading text-base font-semibold text-white">
              Utility pages
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              <li>
                <Link
                  to={routePaths.signUp}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Register
                </Link>
              </li>
              <li>
                <Link
                  to={routePaths.signIn}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="transition-colors hover:text-emerald-400"
                >
                  Login
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setDiscountedOnly(true)
                    navigate(routePaths.shop)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="cursor-pointer transition-colors hover:text-emerald-400"
                >
                  Weekly Discounts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCart}
                  className="cursor-pointer transition-colors hover:text-emerald-400"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="cursor-pointer transition-colors hover:text-emerald-400"
                >
                  Back to Top
                </button>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={defaultViewport}
            transition={{ duration: 0.45, delay: 0.24, ease: EDITORIAL_EASE }}
          >
            <h3 className="font-heading text-base font-semibold text-white">
              Best sellers
            </h3>
            <div className="mt-4 space-y-4">
              {bestsellers.map((book) => (
                <Link
                  key={book.id}
                  to={getBookDetailPath(book.slug)}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="group flex w-full items-center gap-3 rounded-lg p-1.5 text-left transition-all duration-200 hover:translate-x-1 hover:bg-white/5"
                >
                  <img
                    src={book.cover_image_url}
                    alt={book.title}
                    className="h-16 w-12 shrink-0 rounded-sm object-contain transition-transform duration-200 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <StarRating rating={book.rating} />
                    <p className="mt-1 truncate text-sm font-medium text-white transition-colors group-hover:text-emerald-400">
                      {book.title}
                    </p>
                    <p className="mt-0.5 text-xs font-medium tabular-nums text-white/70">
                      {formatUsdPrice(book.price_cents)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-8">
          <p>Copyright &copy; {CURRENT_YEAR} Bokify. All rights reserved.</p>
        </div>
      </div>

      <a
        href="https://9eleventech.online"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Visit 9ElevenTech"
        className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-full border border-white/15 bg-brand-ink/95 px-3 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/50 hover:bg-brand-ink sm:bottom-5 sm:left-5"
      >
        <span className="text-[10px] font-medium text-white/60">Developed by</span>
        <img
          src={nineElevenLogo}
          alt="9ElevenTech — Engineering the Future"
          className="h-5 w-auto object-contain"
        />
      </a>
    </footer>
  )
}
