import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  UserPlus,
  UserRound,
  X,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { getAuthorDetailPath, getBookDetailPath, routePaths } from '@/app/router/paths'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useSignOut } from '@/features/auth/hooks/useAuthMutations'
import { useAuthStore } from '@/features/auth/store/useAuthStore'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'
import { useCatalogFilterStore } from '@/features/catalog/store/useCatalogFilterStore'
import { useCustomerDashboard } from '@/features/customer/hooks/useCustomerDashboard'
import { formatUsdPrice } from '@/lib/format'
import { EDITORIAL_EASE, tactileSpring } from '@/lib/motion'

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const mobileSearchRef = useRef<HTMLInputElement>(null)
  const desktopSearchContainerRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const navigate = useNavigate()

  const isHome = location.pathname === routePaths.home
  const isShop = location.pathname === routePaths.shop
  const isBestsellers = location.pathname === routePaths.bestsellers
  const isNewArrivals = location.pathname === routePaths.newArrivals
  const isAuthors =
    location.pathname === routePaths.authors ||
    location.pathname.startsWith('/authors/')
  const isBlog =
    location.pathname === routePaths.blog ||
    location.pathname.startsWith('/blog/')
  const isAbout = location.pathname === routePaths.about
  const isContact = location.pathname === routePaths.contact

  const user = useAuthStore((state) => state.user)
  const { mutate: signOut } = useSignOut()
  const { data: dashboard } = useCustomerDashboard()
  const unreadNotifications = (dashboard?.notifications ?? []).filter(
    (n) => !n.is_read,
  ).length

  const searchQuery = useCatalogFilterStore((state) => state.searchQuery)
  const setSearchQuery = useCatalogFilterStore((state) => state.setSearchQuery)
  const clearFilters = useCatalogFilterStore((state) => state.clearFilters)
  const setDiscountedOnly = useCatalogFilterStore(
    (state) => state.setDiscountedOnly,
  )

  const { data: catalogData } = useShopCatalog()
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const matchingBooks = normalizedQuery
    ? (catalogData?.allBooks ?? [])
        .filter(
          (book) =>
            book.title.toLowerCase().includes(normalizedQuery) ||
            book.author.name.toLowerCase().includes(normalizedQuery) ||
            book.category.name.toLowerCase().includes(normalizedQuery),
        )
        .slice(0, 5)
    : []
  const matchingAuthors = normalizedQuery
    ? (catalogData?.topAuthors ?? [])
        .filter((author) =>
          author.name.toLowerCase().includes(normalizedQuery),
        )
        .slice(0, 2)
    : []

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        desktopSearchContainerRef.current &&
        !desktopSearchContainerRef.current.contains(event.target as Node)
      ) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  const items = useCartStore((state) => state.items)
  const openCart = useCartStore((state) => state.openCart)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const navigateAndScrollTop = (path: string) => {
    setMobileMenuOpen(false)
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToHomeSection = (hash: string) => {
    setMobileMenuOpen(false)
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

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    setMobileMenuOpen(false)
    setSearchFocused(false)
    if (!isShop) {
      navigate(routePaths.shop)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSelectBookResult = (slug: string) => {
    setMobileMenuOpen(false)
    setSearchFocused(false)
    navigate(getBookDetailPath(slug))
    window.scrollTo({ top: 0 })
  }

  const handleSelectAuthorResult = (slug: string) => {
    setSearchQuery('')
    setMobileMenuOpen(false)
    setSearchFocused(false)
    navigate(getAuthorDetailPath(slug))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleShopClick = () => {
    clearFilters()
    navigateAndScrollTop(routePaths.shop)
  }

  const handleSignOut = () => {
    setMobileMenuOpen(false)
    signOut(undefined, {
      onSuccess: () => {
        toast.success('Signed out successfully')
      },
      onError: (err) => {
        toast.error(err instanceof Error ? err.message : 'Unable to sign out.')
      },
    })
  }

  const openMobileSearch = () => {
    setMobileMenuOpen(true)
    setTimeout(() => {
      mobileSearchRef.current?.focus()
    }, 150)
  }

  const mobileNavLinkClass =
    'w-full cursor-pointer rounded-xl px-3 py-2.5 text-left font-heading text-lg font-medium text-foreground transition-colors hover:bg-surface-tinted hover:text-primary'

  const desktopLinkClass =
    'relative cursor-pointer py-1 text-[0.9375rem] font-medium tracking-[-0.01em] text-foreground/85 transition-colors hover:text-primary after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-200 hover:after:scale-x-100'

  return (
    <header className={isHome || isAbout ? 'bg-surface-tinted' : 'bg-background'}>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full lg:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-5" strokeWidth={1.85} />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-[86vw] max-w-xs flex-col gap-0 border-r border-border/60 bg-background p-0"
            >
              <SheetHeader className="px-5 pt-5 pb-4 text-left">
                <SheetTitle>
                  <BrandLogo />
                </SheetTitle>
              </SheetHeader>

              <motion.form
                key={mobileMenuOpen ? 'search-open' : 'search-closed'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.06, ease: EDITORIAL_EASE }}
                onSubmit={handleSearchSubmit}
                className="px-5 pb-4"
              >
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={mobileSearchRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search books, authors..."
                    aria-label="Search books or authors"
                    className="h-10 rounded-full border-border/70 bg-surface-tinted pr-9 pl-10 text-sm shadow-none focus-visible:border-primary"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  ) : null}
                </div>

                {normalizedQuery.length > 0 ? (
                  <div className="mt-2 max-h-60 overflow-y-auto rounded-xl border border-border/70 bg-card p-1.5 shadow-sm">
                    {matchingBooks.length === 0 && matchingAuthors.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-muted-foreground">
                        No matches found for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {matchingBooks.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => handleSelectBookResult(book.slug)}
                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-surface-tinted"
                          >
                            <img
                              src={book.cover_image_url}
                              alt=""
                              className="h-10 w-7.5 shrink-0 rounded object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-foreground">
                                {book.title}
                              </p>
                              <p className="truncate text-[0.6875rem] text-muted-foreground">
                                {book.author.name} · {formatUsdPrice(book.price_cents)}
                              </p>
                            </div>
                          </button>
                        ))}
                        {matchingAuthors.map((author) => (
                          <button
                            key={author.id}
                            type="button"
                            onClick={() => handleSelectAuthorResult(author.slug)}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-primary transition-colors hover:bg-surface-tinted"
                          >
                            <span>Author: {author.name}</span>
                            <ArrowRight className="size-3.5" />
                          </button>
                        ))}
                        <button
                          type="submit"
                          className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg border-t border-border/60 pt-2 pb-1 text-xs font-semibold text-primary hover:underline"
                        >
                          See all results in Shop
                          <ArrowRight className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : null}
              </motion.form>

              <nav
                key={mobileMenuOpen ? 'nav-open' : 'nav-closed'}
                aria-label="Mobile navigation"
                className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-2"
              >
                {[
                  {
                    label: 'Home',
                    onClick: () => scrollToHomeSection('#top'),
                    active: isHome,
                  },
                  {
                    label: 'Shop',
                    onClick: handleShopClick,
                    active: isShop,
                  },
                  {
                    label: 'Bestsellers',
                    onClick: () => navigateAndScrollTop(routePaths.bestsellers),
                    active: isBestsellers,
                  },
                  {
                    label: 'New Arrivals',
                    onClick: () => navigateAndScrollTop(routePaths.newArrivals),
                    active: isNewArrivals,
                  },
                  {
                    label: 'Authors',
                    onClick: () => navigateAndScrollTop(routePaths.authors),
                    active: isAuthors,
                  },
                  {
                    label: 'Blog',
                    onClick: () => navigateAndScrollTop(routePaths.blog),
                    active: isBlog,
                  },
                ].map((item, index) => (
                  <motion.button
                    key={item.label}
                    type="button"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.32,
                      delay: 0.08 + index * 0.045,
                      ease: EDITORIAL_EASE,
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={item.onClick}
                    className={cn(
                      mobileNavLinkClass,
                      item.active && 'text-primary',
                    )}
                  >
                    {item.label}
                  </motion.button>
                ))}

                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.32,
                    delay: 0.08 + 3 * 0.045,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setMobileResourcesOpen((prev) => !prev)}
                    aria-expanded={mobileResourcesOpen}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left font-heading text-lg font-medium text-foreground transition-colors hover:bg-surface-tinted hover:text-primary"
                  >
                    <span>Resources</span>
                    <ChevronDown
                      className={cn(
                        'size-4 text-muted-foreground transition-transform duration-200',
                        mobileResourcesOpen && 'rotate-180 text-primary',
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {mobileResourcesOpen ? (
                      <motion.div
                        key="mobile-resources"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                        className="relative ml-3 overflow-hidden pl-3"
                      >
                        <motion.span
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          exit={{ scaleY: 0 }}
                          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                          className="absolute top-1 bottom-1 left-0 w-[2px] origin-top rounded-full bg-primary/60"
                        />
                        <div className="flex flex-col gap-0.5 py-1">
                          {[
                            {
                              label: 'About Us',
                              onClick: () => navigateAndScrollTop(routePaths.about),
                            },
                            {
                              label: 'Special Offers',
                              onClick: () => {
                                setDiscountedOnly(true)
                                navigateAndScrollTop(routePaths.shop)
                              },
                            },
                            {
                              label: 'Top Authors',
                              onClick: () => scrollToHomeSection('#authors'),
                            },
                          ].map((sub, subIdx) => (
                            <motion.button
                              key={sub.label}
                              type="button"
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.22,
                                delay: subIdx * 0.035,
                                ease: EDITORIAL_EASE,
                              }}
                              onClick={sub.onClick}
                              className="cursor-pointer rounded-lg px-2.5 py-2 text-left text-sm text-muted-foreground transition-colors hover:text-primary"
                            >
                              {sub.label}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>

                <motion.button
                  type="button"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.32,
                    delay: 0.08 + 4 * 0.045,
                    ease: EDITORIAL_EASE,
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigateAndScrollTop(routePaths.contact)}
                  className={cn(
                    mobileNavLinkClass,
                    isContact && 'text-primary',
                  )}
                >
                  Contact
                </motion.button>
              </nav>

              <motion.div
                key={mobileMenuOpen ? 'dock-open' : 'dock-closed'}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.18, ease: EDITORIAL_EASE }}
                className="mt-auto border-t border-border/60 bg-surface-tinted/60 p-4"
              >
                <div className="flex items-center gap-2.5">
                  <Button
                    onClick={() => {
                      setMobileMenuOpen(false)
                      openCart()
                    }}
                    className="h-10 flex-1 rounded-full bg-primary text-xs font-medium text-primary-foreground transition-transform active:scale-97 hover:bg-brand-emerald-hover"
                  >
                    <ShoppingCart className="mr-1.5 size-4" />
                    Cart ({itemCount})
                  </Button>
                  {user ? (
                    <Button
                      variant="outline"
                      onClick={handleSignOut}
                      className="h-10 rounded-full px-4 text-xs font-medium transition-transform active:scale-97"
                    >
                      <LogOut className="mr-1.5 size-3.5" />
                      Sign out
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      onClick={() => navigateAndScrollTop(routePaths.signIn)}
                      className="h-10 rounded-full px-4 text-xs font-medium transition-transform active:scale-97"
                    >
                      <UserRound className="mr-1.5 size-3.5" />
                      Sign in
                    </Button>
                  )}
                </div>
              </motion.div>
            </SheetContent>
          </Sheet>

          <Link
            to={routePaths.home}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="shrink-0 transition-transform duration-200 hover:scale-[1.02]"
          >
            <BrandLogo />
          </Link>
        </div>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-6"
        >
          <button
            type="button"
            onClick={() => scrollToHomeSection('#top')}
            className={cn(
              desktopLinkClass,
              isHome && 'text-primary after:scale-x-100',
            )}
          >
            Home
          </button>

          <button
            type="button"
            onClick={handleShopClick}
            className={cn(
              desktopLinkClass,
              isShop && 'text-primary after:scale-x-100',
            )}
          >
            Shop
          </button>

          <button
            type="button"
            onClick={() => navigateAndScrollTop(routePaths.bestsellers)}
            className={cn(
              desktopLinkClass,
              isBestsellers && 'text-primary after:scale-x-100',
            )}
          >
            Bestsellers
          </button>

          <button
            type="button"
            onClick={() => navigateAndScrollTop(routePaths.newArrivals)}
            className={cn(
              desktopLinkClass,
              isNewArrivals && 'text-primary after:scale-x-100',
            )}
          >
            New Arrivals
          </button>

          <button
            type="button"
            onClick={() => navigateAndScrollTop(routePaths.authors)}
            className={cn(
              desktopLinkClass,
              isAuthors && 'text-primary after:scale-x-100',
            )}
          >
            Authors
          </button>

          <button
            type="button"
            onClick={() => navigateAndScrollTop(routePaths.blog)}
            className={cn(
              desktopLinkClass,
              isBlog && 'text-primary after:scale-x-100',
            )}
          >
            Blog
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                'group inline-flex cursor-pointer items-center gap-1 py-1 text-[0.9375rem] font-medium tracking-[-0.01em] text-foreground/85 outline-none transition-colors hover:text-primary',
                isAbout && 'text-primary',
              )}
            >
              <span>Resources</span>
              <ChevronDown className="size-3.5 opacity-70 transition-transform duration-200 group-data-popup-open:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" sideOffset={8} className="w-52 p-1.5">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Explore Bokify</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigateAndScrollTop(routePaths.about)}
                >
                  About Us
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setDiscountedOnly(true)
                    navigateAndScrollTop(routePaths.shop)
                  }}
                >
                  Special Offers (15%+ Off)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => scrollToHomeSection('#authors')}
                >
                  Top Authors
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={() => navigateAndScrollTop(routePaths.contact)}
            className={cn(
              desktopLinkClass,
              isContact && 'text-primary after:scale-x-100',
            )}
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={openMobileSearch}
            aria-label="Search books"
            className="inline-flex size-9.5 cursor-pointer items-center justify-center rounded-full text-foreground/85 transition-colors hover:bg-black/5 hover:text-primary md:hidden"
          >
            <Search className="size-5" strokeWidth={1.85} />
          </button>

          <div
            ref={desktopSearchContainerRef}
            className="relative hidden w-56 md:block lg:w-64"
          >
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setSearchFocused(true)
                }}
                placeholder="Search books, authors..."
                aria-label="Search books or authors"
                className={cn(
                  'h-9.5 rounded-full border-black/10 pr-9 pl-9.5 text-sm shadow-2xs transition-all placeholder:text-muted-foreground/80 focus-visible:border-primary focus-visible:ring-primary/20',
                  isHome || isAbout ? 'bg-white' : 'bg-surface-tinted/70',
                )}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </form>

            <AnimatePresence>
              {searchFocused && normalizedQuery.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                  className="absolute top-full right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-border/80 bg-card p-2 shadow-xl"
                >
                  {matchingBooks.length === 0 && matchingAuthors.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                      No books or authors match &ldquo;{searchQuery.trim()}&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {matchingBooks.map((book) => (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => handleSelectBookResult(book.slug)}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-surface-tinted"
                        >
                          <img
                            src={book.cover_image_url}
                            alt=""
                            className="h-11 w-8 shrink-0 rounded object-cover shadow-2xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {book.title}
                            </p>
                            <p className="truncate text-[0.6875rem] text-muted-foreground">
                              {book.author.name}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-primary tabular-nums">
                            {formatUsdPrice(book.price_cents)}
                          </span>
                        </button>
                      ))}

                      {matchingAuthors.length > 0 ? (
                        <div className="border-t border-border/50 pt-1">
                          {matchingAuthors.map((author) => (
                            <button
                              key={author.id}
                              type="button"
                              onClick={() =>
                                handleSelectAuthorResult(author.slug)
                              }
                              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-surface-tinted hover:text-primary"
                            >
                              <span>Author: {author.name}</span>
                              <ArrowRight className="size-3.5 text-primary" />
                            </button>
                          ))}
                        </div>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => {
                          setSearchFocused(false)
                          if (!isShop) {
                            navigate(routePaths.shop)
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }
                        }}
                        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-t border-border/60 bg-surface-tinted/60 py-2 text-xs font-semibold text-primary transition-colors hover:bg-surface-tinted"
                      >
                        <span>View all results in Shop</span>
                        <ArrowRight className="size-3.5" />
                      </button>
                    </div>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Reader profile menu"
              className="relative inline-flex size-9.5 cursor-pointer items-center justify-center rounded-full text-foreground/85 outline-none transition-colors hover:bg-black/5 hover:text-primary"
            >
              <UserRound className="size-5" strokeWidth={1.85} />
              {user ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 size-2 rounded-full bg-primary ring-2 ring-background"
                />
              ) : null}
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="w-64 rounded-2xl border-border/80 bg-card p-2 shadow-xl"
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-2 font-normal">
                  {user ? (
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
                        {user.username[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {user.username}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="font-heading text-sm font-semibold text-foreground">
                        Reader Account
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Sign in to access your library &amp; orders
                      </p>
                    </div>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="my-1.5" />
                {user ? (
                  <>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.accountProfile)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <UserRound className="mr-2 size-4 text-muted-foreground" />
                      Personal Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.accountLibrary)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <BookOpen className="mr-2 size-4 text-muted-foreground" />
                      My Library
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.accountOrders)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <Package className="mr-2 size-4 text-muted-foreground" />
                      Orders &amp; Purchases
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.accountSaved)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <Heart className="mr-2 size-4 text-muted-foreground" />
                      Saved Books
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.accountNotifications)
                      }
                      className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <span className="flex items-center">
                        <Bell className="mr-2 size-4 text-muted-foreground" />
                        Notifications
                      </span>
                      {unreadNotifications > 0 ? (
                        <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground tabular-nums">
                          {unreadNotifications}
                        </span>
                      ) : null}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1.5" />
                    <DropdownMenuItem
                      onClick={openCart}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <ShoppingBag className="mr-2 size-4 text-muted-foreground" />
                      Reading Bag ({itemCount})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.adminOverview)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <ShieldCheck className="mr-2 size-4 text-primary" />
                      Admin Dashboard
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1.5" />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={handleSignOut}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <LogOut className="mr-2 size-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem
                      onClick={() => navigateAndScrollTop(routePaths.signIn)}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <LogIn className="mr-2 size-4 text-primary" />
                      Sign In
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => navigateAndScrollTop(routePaths.signUp)}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <UserPlus className="mr-2 size-4 text-primary" />
                      Create Account
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1.5" />
                    <DropdownMenuItem
                      onClick={openCart}
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <ShoppingBag className="mr-2 size-4 text-muted-foreground" />
                      Reading Bag ({itemCount})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() =>
                        navigateAndScrollTop(routePaths.adminOverview)
                      }
                      className="rounded-xl px-2.5 py-2 text-xs font-medium"
                    >
                      <ShieldCheck className="mr-2 size-4 text-primary" />
                      Admin Dashboard
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping cart with ${itemCount} items`}
            className="relative inline-flex size-9.5 cursor-pointer items-center justify-center rounded-full text-foreground/85 transition-colors hover:bg-black/5 hover:text-primary"
          >
            <ShoppingCart className="size-5" strokeWidth={1.85} />
            <motion.span
              key={itemCount}
              initial={{ scale: 0.65 }}
              animate={{ scale: 1 }}
              transition={tactileSpring}
              className="absolute top-0 right-0 flex size-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold tabular-nums text-primary-foreground shadow-xs"
            >
              {itemCount}
            </motion.span>
          </button>
        </div>
      </div>
    </header>
  )
}
