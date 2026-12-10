import { useEffect, useState } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  ChevronUp,
  RotateCcw,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Tag,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { cn } from 'cn'
import { getBookDetailPath } from '@/app/router/paths'
import { StarRating } from '@/components/shared/StarRating'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { formatUsdPrice } from '@/lib/format'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import { useCatalogFilterStore } from '../store/useCatalogFilterStore'
import type { Author, BookWithRelations, Category } from '../types/catalog.types'

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc'
type PriceRange = 'all' | 'under-25' | '25-to-30' | 'over-30'

const PAGE_SIZE = 8

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured Order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
]

const PRICE_RANGES: { value: PriceRange; label: string }[] = [
  { value: 'all', label: 'All Prices' },
  { value: 'under-25', label: 'Under $25' },
  { value: '25-to-30', label: '$25 – $30' },
  { value: 'over-30', label: '$30+' },
]

type ShopCatalogSectionProps = {
  books: BookWithRelations[]
  categories: Category[]
  authors: Author[]
  isLoading: boolean
}

export function ShopCatalogSection({
  books,
  categories,
  authors,
  isLoading,
}: ShopCatalogSectionProps) {
  const [sortBy, setSortBy] = useState<SortOption>('featured')
  const [currentPage, setCurrentPage] = useState(1)
  const [topRatedOnly, setTopRatedOnly] = useState(false)
  const [priceRange, setPriceRange] = useState<PriceRange>('all')
  const [floatingVisible, setFloatingVisible] = useState(true)
  const [filterModalOpen, setFilterModalOpen] = useState(false)

  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (filterModalOpen) {
      setFloatingVisible(true)
      return
    }
    const previous = scrollY.getPrevious() ?? 0
    if (latest < 110) {
      setFloatingVisible(true)
      return
    }
    if (latest > previous + 6) {
      setFloatingVisible(false)
    } else if (latest < previous - 6) {
      setFloatingVisible(true)
    }
  })

  useEffect(() => {
    if (!filterModalOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFilterModalOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [filterModalOpen])

  const searchQuery = useCatalogFilterStore((state) => state.searchQuery)
  const categorySlug = useCatalogFilterStore((state) => state.categorySlug)
  const authorSlug = useCatalogFilterStore((state) => state.authorSlug)
  const discountedOnly = useCatalogFilterStore((state) => state.discountedOnly)
  const setSearchQuery = useCatalogFilterStore((state) => state.setSearchQuery)
  const setCategorySlug = useCatalogFilterStore((state) => state.setCategorySlug)
  const setAuthorSlug = useCatalogFilterStore((state) => state.setAuthorSlug)
  const setDiscountedOnly = useCatalogFilterStore(
    (state) => state.setDiscountedOnly,
  )
  const clearFilters = useCatalogFilterStore((state) => state.clearFilters)

  const addItem = useCartStore((state) => state.addItem)

  const catalogAuthors = Array.from(
    new Map(books.map((book) => [book.author.slug, book.author])).values(),
  ).sort((a, b) => a.name.localeCompare(b.name))

  const availableAuthors = catalogAuthors.length > 0 ? catalogAuthors : authors

  const categoryCounts = books.reduce<Record<string, number>>((acc, book) => {
    acc[book.category.slug] = (acc[book.category.slug] ?? 0) + 1
    return acc
  }, {})

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredBooks = books.filter((book) => {
    if (categorySlug && book.category.slug !== categorySlug) return false
    if (authorSlug && book.author.slug !== authorSlug) return false
    if (discountedOnly && !book.compare_at_price_cents) return false
    if (topRatedOnly && book.rating < 5) return false
    if (priceRange === 'under-25' && book.price_cents >= 2500) return false
    if (
      priceRange === '25-to-30' &&
      (book.price_cents < 2500 || book.price_cents > 3000)
    ) {
      return false
    }
    if (priceRange === 'over-30' && book.price_cents <= 3000) return false

    if (normalizedQuery) {
      const matchesTitle = book.title.toLowerCase().includes(normalizedQuery)
      const matchesAuthor = book.author.name
        .toLowerCase()
        .includes(normalizedQuery)
      const matchesCategory = book.category.name
        .toLowerCase()
        .includes(normalizedQuery)
      if (!matchesTitle && !matchesAuthor && !matchesCategory) return false
    }
    return true
  })

  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price_cents - b.price_cents
    if (sortBy === 'price-desc') return b.price_cents - a.price_cents
    if (sortBy === 'rating-desc') return b.rating - a.rating
    return a.display_order - b.display_order
  })

  const totalPages = Math.max(1, Math.ceil(sortedBooks.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedBooks = sortedBooks.slice(startIndex, startIndex + PAGE_SIZE)

  const activeCategoryName = categories.find(
    (category) => category.slug === categorySlug,
  )?.name
  const activeAuthorName = availableAuthors.find(
    (author) => author.slug === authorSlug,
  )?.name
  const activePriceLabel = PRICE_RANGES.find(
    (range) => range.value === priceRange,
  )?.label

  const secondaryFilterCount =
    (authorSlug ? 1 : 0) +
    (topRatedOnly ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0)

  const totalFilterCount =
    secondaryFilterCount + (categorySlug ? 1 : 0) + (discountedOnly ? 1 : 0)

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      categorySlug ||
      authorSlug ||
      discountedOnly ||
      topRatedOnly ||
      priceRange !== 'all',
  )

  const handleSelectCategory = (slug: string | null) => {
    setCategorySlug(slug)
    setCurrentPage(1)
  }

  const handleToggleDiscount = () => {
    setDiscountedOnly(!discountedOnly)
    setCurrentPage(1)
  }

  const handleClearAll = () => {
    clearFilters()
    setTopRatedOnly(false)
    setPriceRange('all')
    setSortBy('featured')
    setCurrentPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleQuickAdd = (book: BookWithRelations) => {
    addItem({
      bookId: book.id,
      slug: book.slug,
      title: book.title,
      authorName: book.author.name,
      coverImageUrl: book.cover_image_url,
      priceCents: book.price_cents,
    })
    toast.success(`Added "${book.title}" to cart`)
  }

  return (
    <section className="pt-4 pb-24 sm:pt-6 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Minimalist Top Bar: Label + Secondary Filter beside Sort By */}
        <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
              <span className="h-[2px] w-5 rounded-full bg-primary" />
              <span>All Product</span>
            </div>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {sortedBooks.length} {sortedBooks.length === 1 ? 'book' : 'books'}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors outline-none sm:text-[0.8125rem]',
                  secondaryFilterCount > 0
                    ? 'border-primary/40 bg-accent text-accent-foreground'
                    : 'border-border bg-card text-foreground hover:bg-surface-tinted',
                )}
              >
                <SlidersHorizontal className="size-3.5" />
                <span>Filter</span>
                {secondaryFilterCount > 0 ? (
                  <span className="flex size-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                    {secondaryFilterCount}
                  </span>
                ) : null}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-60 p-1.5">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Price &amp; Rating</DropdownMenuLabel>
                  <DropdownMenuCheckboxItem
                    checked={topRatedOnly}
                    onCheckedChange={(checked) => {
                      setTopRatedOnly(Boolean(checked))
                      setCurrentPage(1)
                    }}
                  >
                    5.0 ★ Top Rated Only
                  </DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem
                    checked={priceRange === 'under-25'}
                    onCheckedChange={(checked) => {
                      setPriceRange(checked ? 'under-25' : 'all')
                      setCurrentPage(1)
                    }}
                  >
                    Under $25.00 USD
                  </DropdownMenuCheckboxItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuRadioGroup
                  value={authorSlug ?? 'all'}
                  onValueChange={(value) => {
                    setAuthorSlug(value === 'all' ? null : value)
                    setCurrentPage(1)
                  }}
                >
                  <DropdownMenuLabel>Author</DropdownMenuLabel>
                  <DropdownMenuRadioItem value="all">
                    All Authors
                  </DropdownMenuRadioItem>
                  {availableAuthors.map((author) => (
                    <DropdownMenuRadioItem key={author.id} value={author.slug}>
                      {author.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>

                {hasActiveFilters ? (
                  <>
                    <DropdownMenuSeparator />
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-xs font-medium text-primary hover:bg-accent"
                    >
                      Reset all filters
                    </button>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>

            <Select
              value={sortBy}
              onValueChange={(value) => {
                if (value) {
                  setSortBy(value as SortOption)
                  setCurrentPage(1)
                }
              }}
            >
              <SelectTrigger className="h-9 min-w-42 rounded-full border-border bg-card px-3.5 text-xs font-medium sm:min-w-44 sm:text-[0.8125rem]">
                <span className="flex items-center gap-1.5">
                  <ArrowUpDown className="size-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Sort by" />
                </span>
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filter Badges */}
        <AnimatePresence>
          {hasActiveFilters ? (
            <motion.div
              key="shop-active-badges"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="mt-4 flex flex-wrap items-center justify-center gap-2"
            >
              {activeCategoryName ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Category: {activeCategoryName}
                </Badge>
              ) : null}
              {discountedOnly ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  On Sale
                </Badge>
              ) : null}
              {activeAuthorName ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Author: {activeAuthorName}
                </Badge>
              ) : null}
              {topRatedOnly ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  5.0 ★ Only
                </Badge>
              ) : null}
              {priceRange !== 'all' && activePriceLabel ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Price: {activePriceLabel}
                </Badge>
              ) : null}
              {searchQuery.trim() ? (
                <Badge variant="secondary" className="px-3 py-1 text-xs">
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                </Badge>
              ) : null}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="h-7 gap-1 text-xs text-primary hover:text-brand-emerald-hover"
              >
                <X className="size-3.5" />
                Clear all
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Product Grid */}
        {isLoading ? (
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex flex-col items-center">
                <Skeleton className="aspect-[2/3] w-full rounded-md" />
                <Skeleton className="mt-4 h-3.5 w-24" />
                <Skeleton className="mt-2 h-5 w-36" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : paginatedBooks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center"
          >
            <h2 className="font-heading text-xl font-semibold text-foreground">
              No matching books found
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {hasActiveFilters
                ? 'Try clearing your active filters or selecting a different category.'
                : 'Books will appear here once added to the catalog.'}
            </p>
            {hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={handleClearAll}
                className="mt-5 rounded-md"
              >
                Reset All Filters
              </Button>
            ) : null}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:mt-10 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12"
          >
            <AnimatePresence mode="popLayout">
              {paginatedBooks.map((book, index) => (
                <motion.article
                  key={book.id}
                  layout
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  viewport={defaultViewport}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: EDITORIAL_EASE,
                    layout: tactileSpring,
                  }}
                  className="group flex h-full flex-col text-center"
                >
                  <div className="relative flex aspect-[2/3] w-full shrink-0 items-center justify-center overflow-hidden rounded-md bg-card transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5">
                    <Link
                      to={getBookDetailPath(book.slug)}
                      onClick={() => window.scrollTo({ top: 0 })}
                      className="flex h-full w-full items-center justify-center"
                      aria-label={`View details for ${book.title}`}
                    >
                      <img
                        src={book.cover_image_url}
                        alt={book.title}
                        className="h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(13,17,16,0.16)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </Link>

                    <div className="pointer-events-none absolute inset-x-3 bottom-3 hidden translate-y-2 justify-center opacity-0 transition-all duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
                      <Button
                        size="sm"
                        onClick={() => handleQuickAdd(book)}
                        className="h-9 w-full rounded-md bg-foreground/95 text-xs font-medium text-background shadow-md backdrop-blur-xs transition-transform active:scale-97 hover:bg-primary hover:text-primary-foreground"
                      >
                        <ShoppingCart className="mr-1.5 size-3.5" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-center">
                    <StarRating rating={book.rating} />
                  </div>

                  <Link
                    to={getBookDetailPath(book.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="mt-1.5 line-clamp-1 font-heading text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-[1.0625rem]"
                  >
                    {book.title}
                  </Link>

                  <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 text-xs tabular-nums sm:gap-2 sm:text-sm">
                    <span className="font-medium text-foreground">
                      {formatUsdPrice(book.price_cents)}
                    </span>
                    {book.compare_at_price_cents ? (
                      <span className="text-[11px] text-muted-foreground line-through sm:text-xs">
                        {formatUsdPrice(book.compare_at_price_cents)}
                      </span>
                    ) : null}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 sm:mt-14">
            {safePage > 1 ? (
              <Button
                variant="outline"
                onClick={() => handlePageChange(safePage - 1)}
                className="h-10 rounded-md px-5 text-sm font-medium"
              >
                <ArrowLeft className="mr-1.5 size-4" />
                Previous page
              </Button>
            ) : null}

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1
                const isActive = page === safePage
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageChange(page)}
                    aria-label={`Page ${page}`}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'flex size-9 cursor-pointer items-center justify-center rounded-md text-xs font-semibold tabular-nums transition-colors',
                      isActive
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:bg-surface-tinted hover:text-foreground',
                    )}
                  >
                    {page}
                  </button>
                )
              })}
            </div>

            {safePage < totalPages ? (
              <Button
                onClick={() => handlePageChange(safePage + 1)}
                className="h-10 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97"
              >
                Next page
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Upgraded Upward-Opening Floating Filter Modal */}
      <AnimatePresence>
        {filterModalOpen ? (
          <>
            <motion.div
              key="shop-filter-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setFilterModalOpen(false)}
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-xs"
              aria-hidden="true"
            />

            <div className="pointer-events-none fixed inset-x-3 bottom-20 z-50 flex justify-center sm:inset-x-4">
              <motion.div
                key="shop-filter-upward-modal"
                role="dialog"
                aria-modal="true"
                aria-label="Filter and sort books"
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                className="pointer-events-auto flex max-h-[76vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-2xl"
              >
                {/* Modal Top Drag Handle & Header */}
                <div className="border-b border-border/70 px-5 pt-3 pb-4 sm:px-6">
                  <div
                    className="mx-auto mb-3 h-1 w-10 rounded-full bg-border"
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-heading text-lg font-semibold text-foreground sm:text-xl">
                        Refine Catalog
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {sortedBooks.length} of {books.length} curated titles
                        match
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Close filter modal"
                      onClick={() => setFilterModalOpen(false)}
                      className="rounded-full"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>

                  {/* Quick Inline Search inside Modal */}
                  <div className="relative mt-3.5">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      value={searchQuery}
                      onChange={(event) => {
                        setSearchQuery(event.target.value)
                        setCurrentPage(1)
                      }}
                      placeholder="Filter by title, author, or genre..."
                      aria-label="Filter catalog inside drawer"
                      className="h-10 rounded-xl border-border/80 bg-surface-tinted/80 pr-9 pl-10 text-sm focus-visible:border-primary"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('')
                          setCurrentPage(1)
                        }}
                        aria-label="Clear search"
                        className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
                  {/* Categories with Live Counts */}
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        Shelf &amp; Category
                      </p>
                      <button
                        type="button"
                        onClick={handleToggleDiscount}
                        className={cn(
                          'inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                          discountedOnly
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-accent text-accent-foreground hover:bg-primary/15',
                        )}
                      >
                        <Tag className="size-3" />
                        On Sale Only
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => handleSelectCategory(null)}
                        className={cn(
                          'flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all',
                          categorySlug === null && !discountedOnly
                            ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                            : 'border-border/70 bg-surface-tinted/60 text-foreground hover:border-primary/40',
                        )}
                      >
                        <span>All Books</span>
                        <span className="tabular-nums opacity-75">
                          {books.length}
                        </span>
                      </button>
                      {categories.map((category) => {
                        const active = categorySlug === category.slug
                        const count = categoryCounts[category.slug] ?? 0
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() =>
                              handleSelectCategory(active ? null : category.slug)
                            }
                            className={cn(
                              'flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all',
                              active
                                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                                : 'border-border/70 bg-surface-tinted/60 text-foreground hover:border-primary/40',
                            )}
                          >
                            <span className="truncate pr-1.5">
                              {category.name}
                            </span>
                            <span className="tabular-nums opacity-75">
                              {count}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Price & Rating */}
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Price Range &amp; Rating
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {PRICE_RANGES.map((range) => {
                        const active = priceRange === range.value
                        return (
                          <button
                            key={range.value}
                            type="button"
                            onClick={() => {
                              setPriceRange(range.value)
                              setCurrentPage(1)
                            }}
                            className={cn(
                              'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                              active
                                ? 'border-foreground bg-foreground text-background'
                                : 'border-border bg-background text-foreground/85 hover:bg-surface-tinted',
                            )}
                          >
                            {range.label}
                          </button>
                        )
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          setTopRatedOnly((prev) => !prev)
                          setCurrentPage(1)
                        }}
                        className={cn(
                          'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                          topRatedOnly
                            ? 'border-primary bg-accent text-accent-foreground'
                            : 'border-border bg-background text-foreground/85 hover:bg-surface-tinted',
                        )}
                      >
                        <Star className="size-3.5 fill-star text-star" />
                        5.0 Top Rated
                      </button>
                    </div>
                  </div>

                  {/* Authors with Mini Portraits */}
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Authors
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthorSlug(null)
                          setCurrentPage(1)
                        }}
                        className={cn(
                          'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                          authorSlug === null
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border bg-background text-foreground/85 hover:bg-surface-tinted',
                        )}
                      >
                        All Authors
                      </button>
                      {availableAuthors.map((author) => {
                        const active = authorSlug === author.slug
                        return (
                          <button
                            key={author.id}
                            type="button"
                            onClick={() => {
                              setAuthorSlug(active ? null : author.slug)
                              setCurrentPage(1)
                            }}
                            className={cn(
                              'inline-flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-3 pl-1.5 text-xs font-medium transition-colors',
                              active
                                ? 'border-foreground bg-foreground text-background'
                                : 'border-border bg-background text-foreground/85 hover:bg-surface-tinted',
                            )}
                          >
                            {author.avatar_url ? (
                              <img
                                src={author.avatar_url}
                                alt=""
                                className="size-5 rounded-full object-cover object-top"
                              />
                            ) : (
                              <span className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[10px] font-semibold text-primary">
                                {author.name[0]}
                              </span>
                            )}
                            <span>{author.name}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* Sort Order */}
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                      Sort By
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {SORT_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setSortBy(option.value)
                            setCurrentPage(1)
                          }}
                          className={cn(
                            'cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors',
                            sortBy === option.value
                              ? 'border-primary bg-accent text-accent-foreground'
                              : 'border-border/70 bg-background text-foreground/80 hover:bg-surface-tinted',
                          )}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Sticky Footer Actions */}
                <div className="flex items-center gap-3 border-t border-border/70 bg-surface-tinted/50 px-5 py-3.5 sm:px-6">
                  <Button
                    variant="outline"
                    onClick={handleClearAll}
                    disabled={!hasActiveFilters && sortBy === 'featured'}
                    className="h-10 rounded-xl px-4 text-xs font-medium"
                  >
                    <RotateCcw className="mr-1.5 size-3.5" />
                    Reset
                  </Button>
                  <Button
                    onClick={() => setFilterModalOpen(false)}
                    className="h-10 flex-1 rounded-xl bg-primary text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
                  >
                    Show {sortedBooks.length}{' '}
                    {sortedBooks.length === 1 ? 'Book' : 'Books'}
                  </Button>
                </div>
              </motion.div>
            </div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Bottom Floating Filter Dock (auto-hides on scroll down, opens upward modal) */}
      <div className="pointer-events-none fixed inset-x-4 bottom-5 z-40 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: floatingVisible ? 1 : 0,
            y: floatingVisible ? 0 : 28,
          }}
          transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
          className={cn(
            'pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-foreground/95 p-1.5 text-background shadow-[0_20px_44px_-12px_rgba(13,17,16,0.48)] backdrop-blur-md',
            !floatingVisible && 'pointer-events-none',
          )}
        >
          <button
            type="button"
            onClick={() => setFilterModalOpen((prev) => !prev)}
            aria-expanded={filterModalOpen}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:text-sm',
              filterModalOpen
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-white/10',
            )}
          >
            <SlidersHorizontal className="size-3.5 text-emerald-400" />
            <span>
              {activeCategoryName ?? (discountedOnly ? 'On Sale' : 'Filters')}
            </span>
            {totalFilterCount > 0 ? (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                {totalFilterCount}
              </span>
            ) : null}
            <ChevronUp
              className={cn(
                'size-3.5 opacity-80 transition-transform duration-200',
                filterModalOpen && 'rotate-180',
              )}
            />
          </button>

          <span className="h-5 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            onClick={handleToggleDiscount}
            className={cn(
              'hidden cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors sm:inline-flex',
              discountedOnly
                ? 'bg-primary text-primary-foreground'
                : 'text-white/85 hover:bg-white/10 hover:text-white',
            )}
          >
            <Tag className="size-3.5" />
            <span>On Sale</span>
          </button>

          <span
            className="hidden h-5 w-px bg-white/15 sm:block"
            aria-hidden="true"
          />

          <Select
            value={sortBy}
            onValueChange={(value) => {
              if (value) {
                setSortBy(value as SortOption)
                setCurrentPage(1)
              }
            }}
          >
            <SelectTrigger className="h-8.5 border-0 bg-transparent px-3 text-xs font-medium text-white shadow-none focus-visible:ring-0 sm:text-sm [&_svg]:text-white/75">
              <span className="flex items-center gap-1.5">
                <ArrowUpDown className="size-3.5 text-emerald-400" />
                <SelectValue placeholder="Sort" />
              </span>
            </SelectTrigger>
            <SelectContent side="top" sideOffset={10} align="end">
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>
      </div>
    </section>
  )
}
