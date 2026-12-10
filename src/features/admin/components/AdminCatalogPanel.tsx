import { useState, type ChangeEvent, type FormEvent } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type {
  Author,
  BookWithRelations,
  Category,
} from '@/features/catalog/types/catalog.types'
import { formatUsdPrice } from '@/lib/format'
import {
  deleteAuthorFromDb,
  deleteBookFromDb,
  deleteCategoryFromDb,
  deletePublisherFromDb,
  saveAuthorToDb,
  saveBookToDb,
  saveCategoryToDb,
  savePublisherToDb,
  toggleBookFlagInDb,
  uploadBookCoverFile,
} from '../api/admin.api'
import {
  useAdminWorkspace,
  useInvalidateAdminAndStorefront,
} from '../hooks/useAdminWorkspace'

type CatalogTab = 'books' | 'authors' | 'categories' | 'publishers'
type SortOption =
  | 'default'
  | 'title-asc'
  | 'price-asc'
  | 'price-desc'
  | 'rating-desc'

const PAGE_SIZE = 8

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function AdminCatalogPanel() {
  const { data } = useAdminWorkspace()
  const invalidateAll = useInvalidateAdminAndStorefront()

  const books = data?.books ?? []
  const authors = data?.authors ?? []
  const categories = data?.categories ?? []
  const publishers = data?.publishers ?? []

  const [activeTab, setActiveTab] = useState<CatalogTab>('books')
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'featured' | 'bestseller' | 'top_weekly'
  >('all')
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [currentPage, setCurrentPage] = useState(1)

  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Book Modal State
  const [bookModalOpen, setBookModalOpen] = useState(false)
  const [editingBookId, setEditingBookId] = useState<string | null>(null)
  const [bookTitle, setBookTitle] = useState('')
  const [bookPriceDollars, setBookPriceDollars] = useState('26.00')
  const [bookAuthorId, setBookAuthorId] = useState('')
  const [bookCategoryId, setBookCategoryId] = useState('')
  const [bookCoverUrl, setBookCoverUrl] = useState('')
  const [bookDescription, setBookDescription] = useState('')
  const [bookYear, setBookYear] = useState('2024')
  const [bookFeatured, setBookFeatured] = useState(true)
  const [bookBestseller, setBookBestseller] = useState(false)

  // Author Modal State (Add & Edit + Portrait Upload)
  const [authorModalOpen, setAuthorModalOpen] = useState(false)
  const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null)
  const [authorName, setAuthorName] = useState('')
  const [authorBio, setAuthorBio] = useState('')
  const [authorBookCount, setAuthorBookCount] = useState('1')
  const [authorAvatarUrl, setAuthorAvatarUrl] = useState('')
  const [authorFeatured, setAuthorFeatured] = useState(true)

  // Category Modal State (Add & Edit)
  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  )
  const [categoryName, setCategoryName] = useState('')
  const [categoryDescription, setCategoryDescription] = useState('')
  const [categoryTint, setCategoryTint] = useState('#EDF4F0')
  const [categoryFeatured, setCategoryFeatured] = useState(true)

  // Publisher Quick Add State
  const [publisherName, setPublisherName] = useState('')
  const [publisherCountry, setPublisherCountry] = useState('United States')

  // Filtering & Sorting for Books
  const filteredBooks = books
    .filter((book) => {
      if (categoryFilter !== 'all' && book.category_id !== categoryFilter) {
        return false
      }
      if (statusFilter === 'featured' && !book.is_featured) return false
      if (statusFilter === 'bestseller' && !book.is_bestseller) return false
      if (statusFilter === 'top_weekly' && !book.is_top_weekly) return false
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        return (
          book.title.toLowerCase().includes(q) ||
          book.author.name.toLowerCase().includes(q) ||
          book.category.name.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title)
      if (sortBy === 'price-asc') return a.price_cents - b.price_cents
      if (sortBy === 'price-desc') return b.price_cents - a.price_cents
      if (sortBy === 'rating-desc') return b.rating - a.rating
      return a.display_order - b.display_order
    })

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedBooks = filteredBooks.slice(startIndex, startIndex + PAGE_SIZE)

  // Book Modal Handlers
  const openNewBookModal = () => {
    setEditingBookId(null)
    setBookTitle('')
    setBookPriceDollars('26.00')
    setBookAuthorId(authors[0]?.id ?? '')
    setBookCategoryId(categories[0]?.id ?? '')
    setBookCoverUrl(books[0]?.cover_image_url ?? '')
    setBookDescription('')
    setBookYear('2024')
    setBookFeatured(true)
    setBookBestseller(false)
    setBookModalOpen(true)
  }

  const openEditBookModal = (book: BookWithRelations) => {
    setEditingBookId(book.id)
    setBookTitle(book.title)
    setBookPriceDollars((book.price_cents / 100).toFixed(2))
    setBookAuthorId(book.author_id)
    setBookCategoryId(book.category_id)
    setBookCoverUrl(book.cover_image_url)
    setBookDescription(book.description)
    setBookYear(String(book.published_year ?? 2024))
    setBookFeatured(book.is_featured)
    setBookBestseller(book.is_bestseller)
    setBookModalOpen(true)
  }

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    onUrl: (url: string) => void,
  ) => {
    const file = event.target.files?.[0]
    if (!file) return
    setIsUploadingImage(true)
    try {
      const url = await uploadBookCoverFile(file)
      onUrl(url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Image upload failed')
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleSaveBook = async (event: FormEvent) => {
    event.preventDefault()
    const author = authors.find((a) => a.id === bookAuthorId) ?? authors[0]
    const category =
      categories.find((c) => c.id === bookCategoryId) ?? categories[0]
    if (!bookTitle.trim() || !author || !category) return

    setIsSaving(true)
    try {
      const existing = editingBookId
        ? books.find((b) => b.id === editingBookId)
        : undefined
      const priceCents = Math.max(
        100,
        Math.round(Number(bookPriceDollars) * 100),
      )

      const payload: BookWithRelations = {
        id: existing?.id ?? `book-${Date.now()}`,
        slug:
          existing?.slug ??
          `${slugify(bookTitle)}-${Date.now().toString().slice(-4)}`,
        title: bookTitle.trim(),
        subtitle: existing?.subtitle ?? null,
        description:
          bookDescription.trim() ||
          'Curated Bokify edition crafted for thoughtful reading.',
        author_id: author.id,
        category_id: category.id,
        cover_image_url: bookCoverUrl || books[0]?.cover_image_url || '',
        price_cents: Number.isFinite(priceCents) ? priceCents : 2600,
        compare_at_price_cents: existing?.compare_at_price_cents ?? null,
        rating: existing?.rating ?? 4.9,
        is_featured: bookFeatured,
        is_top_weekly: existing?.is_top_weekly ?? false,
        is_bestseller: bookBestseller,
        badge_text: existing?.badge_text ?? 'New',
        published_year: Number(bookYear) || 2024,
        display_order: existing?.display_order ?? books.length + 1,
        author,
        category,
      }

      await saveBookToDb(payload, !existing)
      invalidateAll()
      setBookModalOpen(false)
      toast.success(existing ? 'Book updated' : 'Book added to storefront')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save book.')
    } finally {
      setIsSaving(false)
    }
  }

  // Author Modal Handlers
  const openNewAuthorModal = () => {
    setEditingAuthorId(null)
    setAuthorName('')
    setAuthorBio('')
    setAuthorBookCount('1')
    setAuthorAvatarUrl('')
    setAuthorFeatured(true)
    setAuthorModalOpen(true)
  }

  const openEditAuthorModal = (author: Author) => {
    setEditingAuthorId(author.id)
    setAuthorName(author.name)
    setAuthorBio(author.bio ?? '')
    setAuthorBookCount(String(author.book_count))
    setAuthorAvatarUrl(author.avatar_url ?? '')
    setAuthorFeatured(author.is_featured)
    setAuthorModalOpen(true)
  }

  const handleSaveAuthor = async (event: FormEvent) => {
    event.preventDefault()
    if (!authorName.trim()) return
    setIsSaving(true)
    try {
      const existing = editingAuthorId
        ? authors.find((a) => a.id === editingAuthorId)
        : undefined
      const payload: Author = {
        id: existing?.id ?? `auth-${Date.now()}`,
        slug: existing?.slug ?? slugify(authorName),
        name: authorName.trim(),
        bio: authorBio.trim() || 'Bokify featured literary voice.',
        avatar_url: authorAvatarUrl || null,
        book_count: Math.max(1, Number(authorBookCount) || 1),
        is_featured: authorFeatured,
        display_order: existing?.display_order ?? authors.length + 1,
      }
      await saveAuthorToDb(payload, !existing)
      invalidateAll()
      setAuthorModalOpen(false)
      toast.success(existing ? 'Author updated' : 'Author added')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save author')
    } finally {
      setIsSaving(false)
    }
  }

  // Category Modal Handlers
  const openNewCategoryModal = () => {
    setEditingCategoryId(null)
    setCategoryName('')
    setCategoryDescription('')
    setCategoryTint('#EDF4F0')
    setCategoryFeatured(true)
    setCategoryModalOpen(true)
  }

  const openEditCategoryModal = (cat: Category) => {
    setEditingCategoryId(cat.id)
    setCategoryName(cat.name)
    setCategoryDescription(cat.description ?? '')
    setCategoryTint(cat.tint_color || '#EDF4F0')
    setCategoryFeatured(cat.is_featured)
    setCategoryModalOpen(true)
  }

  const handleSaveCategory = async (event: FormEvent) => {
    event.preventDefault()
    if (!categoryName.trim()) return
    setIsSaving(true)
    try {
      const existing = editingCategoryId
        ? categories.find((c) => c.id === editingCategoryId)
        : undefined
      const payload: Category = {
        id: existing?.id ?? `cat-${Date.now()}`,
        slug: existing?.slug ?? slugify(categoryName),
        name: categoryName.trim(),
        description:
          categoryDescription.trim() || `${categoryName.trim()} curated editions.`,
        tint_color: categoryTint,
        cover_image_url:
          existing?.cover_image_url ?? books[0]?.cover_image_url ?? '',
        display_order: existing?.display_order ?? categories.length + 1,
        is_featured: categoryFeatured,
      }
      await saveCategoryToDb(payload, !existing)
      invalidateAll()
      setCategoryModalOpen(false)
      toast.success(existing ? 'Category updated' : 'Category added')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not save category',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddPublisher = async (event: FormEvent) => {
    event.preventDefault()
    if (!publisherName.trim()) return
    try {
      await savePublisherToDb({
        id: `pub-${Date.now()}`,
        name: publisherName.trim(),
        country: publisherCountry.trim() || 'United States',
        website: 'https://bokify.example.com',
        is_active: true,
      })
      invalidateAll()
      setPublisherName('')
      toast.success('Publisher added')
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not add publisher',
      )
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Books &amp; Catalog
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Manage books, upload covers, edit authors &amp; genres synced with
            the storefront.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {activeTab === 'authors' ? (
            <Button
              type="button"
              onClick={openNewAuthorModal}
              className="h-9 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover"
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Author
            </Button>
          ) : activeTab === 'categories' ? (
            <Button
              type="button"
              onClick={openNewCategoryModal}
              className="h-9 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover"
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Genre
            </Button>
          ) : (
            <Button
              type="button"
              onClick={openNewBookModal}
              className="h-9 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover"
            >
              <Plus className="mr-1.5 size-3.5" />
              Add Book
            </Button>
          )}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'books', label: `Books (${books.length})` },
            { id: 'authors', label: `Authors (${authors.length})` },
            { id: 'categories', label: `Genres (${categories.length})` },
            { id: 'publishers', label: `Publishers (${publishers.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-tinted text-foreground/80 hover:text-primary',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'books' ? (
        <div className="space-y-4">
          {/* Filters & Sorting Bar */}
          <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border/60 bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
                placeholder="Search title or author..."
                className="h-9 rounded-xl border-border/70 bg-surface-tinted/40 pl-8.5 text-xs"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setCurrentPage(1)
              }}
              aria-label="Filter by genre"
              className="h-9 rounded-xl border border-border/70 bg-surface-tinted/40 px-3 text-xs font-medium"
            >
              <option value="all">All Genres</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as
                    | 'all'
                    | 'featured'
                    | 'bestseller'
                    | 'top_weekly',
                )
                setCurrentPage(1)
              }}
              aria-label="Filter by status"
              className="h-9 rounded-xl border border-border/70 bg-surface-tinted/40 px-3 text-xs font-medium"
            >
              <option value="all">All Flags</option>
              <option value="featured">Featured Only</option>
              <option value="bestseller">Bestsellers Only</option>
              <option value="top_weekly">Top Weekly Only</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort books"
              className="h-9 rounded-xl border border-border/70 bg-surface-tinted/40 px-3 text-xs font-medium"
            >
              <option value="default">Sort: Catalog Order</option>
              <option value="title-asc">Title: A to Z</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
            </select>
          </div>

          {/* Modern Books Grid */}
          {paginatedBooks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
              No books match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {paginatedBooks.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white p-3.5 transition-colors hover:border-primary/30"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <img
                      src={book.cover_image_url}
                      alt={book.title}
                      decoding="async"
                      loading="lazy"
                      className="h-18 w-12 shrink-0 rounded-md bg-surface-tinted object-cover shadow-2xs"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-heading text-sm font-semibold text-foreground">
                        {book.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {book.author.name} · {book.category.name}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-foreground tabular-nums">
                          {formatUsdPrice(book.price_cents)}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleBookFlagInDb(
                              book.id,
                              'is_featured',
                              !book.is_featured,
                            )
                            invalidateAll()
                          }}
                          className={cn(
                            'inline-flex cursor-pointer items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors',
                            book.is_featured
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-surface-tinted text-muted-foreground',
                          )}
                        >
                          <Star className="size-2.5" />
                          Featured
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${book.title}`}
                      onClick={() => openEditBookModal(book)}
                    >
                      <Edit3 className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${book.title}`}
                      onClick={async () => {
                        await deleteBookFromDb(book.id)
                        invalidateAll()
                        toast.success(`Deleted "${book.title}"`)
                      }}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
              <p className="text-xs text-muted-foreground">
                Showing {startIndex + 1}–
                {Math.min(startIndex + PAGE_SIZE, filteredBooks.length)} of{' '}
                {filteredBooks.length} books
              </p>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-full"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={cn(
                        'size-8 cursor-pointer rounded-full text-xs font-medium transition-colors',
                        page === safePage
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-white text-foreground hover:bg-surface-tinted',
                      )}
                    >
                      {page}
                    </button>
                  ),
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-full"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {activeTab === 'authors' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <div
              key={author.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white p-3.5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="size-11 shrink-0 overflow-hidden rounded-full bg-surface-tinted">
                  {author.avatar_url ? (
                    <img
                      src={author.avatar_url}
                      alt={author.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary/10 font-heading text-sm font-semibold text-primary">
                      {author.name[0]}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-foreground">
                    {author.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {author.book_count} books
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => openEditAuthorModal(author)}
                >
                  <Edit3 className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={async () => {
                    await deleteAuthorFromDb(author.id)
                    invalidateAll()
                    toast.success(`Removed ${author.name}`)
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {activeTab === 'categories' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-2xl border border-border/60 bg-white p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="size-8 shrink-0 rounded-full border border-border"
                  style={{ backgroundColor: cat.tint_color }}
                />
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-foreground">
                    {cat.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {cat.description}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => openEditCategoryModal(cat)}
                >
                  <Edit3 className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={async () => {
                    await deleteCategoryFromDb(cat.id)
                    invalidateAll()
                    toast.success(`Removed ${cat.name}`)
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {activeTab === 'publishers' ? (
        <div className="space-y-4">
          <form
            onSubmit={handleAddPublisher}
            className="flex flex-wrap gap-3 rounded-2xl border border-border/60 bg-white p-4"
          >
            <Input
              value={publisherName}
              onChange={(e) => setPublisherName(e.target.value)}
              placeholder="Publisher name"
              className="h-9.5 flex-1 rounded-xl"
            />
            <Input
              value={publisherCountry}
              onChange={(e) => setPublisherCountry(e.target.value)}
              placeholder="Country"
              className="h-9.5 w-40 rounded-xl"
            />
            <Button type="submit" className="h-9.5 rounded-full px-5">
              Add Publisher
            </Button>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {publishers.map((pub) => (
              <div
                key={pub.id}
                className="flex items-center justify-between rounded-2xl border border-border/60 bg-white p-3.5"
              >
                <div>
                  <p className="font-heading text-sm font-semibold">
                    {pub.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{pub.country}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={async () => {
                    await deletePublisherFromDb(pub.id)
                    invalidateAll()
                    toast.success(`Removed ${pub.name}`)
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Add / Edit Book Modal */}
      <Dialog open={bookModalOpen} onOpenChange={setBookModalOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">
              {editingBookId ? 'Edit Book' : 'Add New Book'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveBook} className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={bookCoverUrl}
                alt="Book cover preview"
                className="h-24 w-17 shrink-0 rounded-lg border border-border bg-surface-tinted object-cover"
              />
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-4 py-5 text-xs font-medium text-foreground transition-colors hover:border-primary/50">
                <Upload className="size-4 text-primary" />
                <span>
                  {isUploadingImage
                    ? 'Uploading cover...'
                    : 'Upload Book Cover'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, setBookCoverUrl)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Title</label>
                <Input
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Price (USD)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={bookPriceDollars}
                  onChange={(e) => setBookPriceDollars(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Published Year
                </label>
                <Input
                  type="number"
                  value={bookYear}
                  onChange={(e) => setBookYear(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Author
                </label>
                <select
                  value={bookAuthorId}
                  onChange={(e) => setBookAuthorId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                >
                  {authors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Genre / Category
                </label>
                <select
                  value={bookCategoryId}
                  onChange={(e) => setBookCategoryId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={bookFeatured}
                    onChange={(e) => setBookFeatured(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Featured on Home
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={bookBestseller}
                    onChange={(e) => setBookBestseller(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Bestseller
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">
                  Description
                </label>
                <Textarea
                  rows={3}
                  value={bookDescription}
                  onChange={(e) => setBookDescription(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBookModalOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-primary px-6 text-primary-foreground"
              >
                {isSaving
                  ? 'Saving...'
                  : editingBookId
                    ? 'Save Changes'
                    : 'Publish Book'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Author Modal */}
      <Dialog open={authorModalOpen} onOpenChange={setAuthorModalOpen}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">
              {editingAuthorId ? 'Edit Author' : 'Add Author'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveAuthor} className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="size-16 shrink-0 overflow-hidden rounded-full border border-border bg-surface-tinted">
                {authorAvatarUrl ? (
                  <img
                    src={authorAvatarUrl}
                    alt="Author portrait"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-heading text-lg font-semibold text-primary">
                    {authorName[0] ?? 'A'}
                  </div>
                )}
              </div>
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-4 py-4 text-xs font-medium">
                <Upload className="size-4 text-primary" />
                <span>Upload Author Portrait</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, setAuthorAvatarUrl)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Name</label>
              <Input
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Published Books Count
              </label>
              <Input
                type="number"
                value={authorBookCount}
                onChange={(e) => setAuthorBookCount(e.target.value)}
                className="h-10 rounded-xl"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Bio</label>
              <Textarea
                rows={3}
                value={authorBio}
                onChange={(e) => setAuthorBio(e.target.value)}
                className="rounded-xl"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={authorFeatured}
                onChange={(e) => setAuthorFeatured(e.target.checked)}
                className="size-4 accent-primary"
              />
              Feature in Home Top Authors
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAuthorModalOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-primary px-6 text-primary-foreground"
              >
                {editingAuthorId ? 'Save Author' : 'Add Author'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Category Modal */}
      <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">
              {editingCategoryId ? 'Edit Genre / Category' : 'Add Genre'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Name</label>
              <Input
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Description
              </label>
              <Textarea
                rows={2}
                value={categoryDescription}
                onChange={(e) => setCategoryDescription(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold">
                Tint Color
                <Input
                  type="color"
                  value={categoryTint}
                  onChange={(e) => setCategoryTint(e.target.value)}
                  className="h-9 w-12 rounded-lg p-1"
                />
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={categoryFeatured}
                  onChange={(e) => setCategoryFeatured(e.target.checked)}
                  className="size-4 accent-primary"
                />
                Show on Storefront
              </label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCategoryModalOpen(false)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-primary px-6 text-primary-foreground"
              >
                {editingCategoryId ? 'Save Genre' : 'Add Genre'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
