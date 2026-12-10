import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Edit3, Plus, Search, Tag, Trash2, Upload } from 'lucide-react'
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
import type { BlogPost } from '@/features/blog/types/blog.types'
import {
  deleteBlogPostFromDb,
  deleteCouponFromDb,
  saveBlogPostToDb,
  saveCouponToDb,
  saveHomepageContentToDb,
  saveSiteSettingsToDb,
  toggleCouponActiveInDb,
  uploadBookCoverFile,
} from '../api/admin.api'
import {
  useAdminWorkspace,
  useInvalidateAdminAndStorefront,
} from '../hooks/useAdminWorkspace'
import { useAdminDataStore } from '../store/useAdminDataStore'

type ContentTab = 'blog' | 'homepage' | 'coupons' | 'settings'

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function AdminContentPanel() {
  const { data } = useAdminWorkspace()
  const invalidateAll = useInvalidateAdminAndStorefront()

  const fallbackHome = useAdminDataStore((s) => s.homepageContent)
  const fallbackSettings = useAdminDataStore((s) => s.siteSettings)

  const blogPosts = data?.blogPosts ?? []
  const coupons = data?.coupons ?? []
  const [activeTab, setActiveTab] = useState<ContentTab>('blog')
  const [searchTerm, setSearchTerm] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Coupon Quick Add State
  const [couponCode, setCouponCode] = useState('')
  const [couponLabel, setCouponLabel] = useState('')
  const [couponType, setCouponType] = useState<
    'percent' | 'fixed_cents' | 'free_shipping'
  >('percent')
  const [couponValue, setCouponValue] = useState('15')

  // Blog Modal State
  const [blogModalOpen, setBlogModalOpen] = useState(false)
  const [blogPreviewMode, setBlogPreviewMode] = useState(false)
  const [editingPostId, setEditingPostId] = useState<string | null>(null)
  const [postTitle, setPostTitle] = useState('')
  const [postCategory, setPostCategory] = useState('Reading Culture')
  const [postExcerpt, setPostExcerpt] = useState('')
  const [postBody, setPostBody] = useState('')
  const [postAuthor, setPostAuthor] = useState('Suzanne den Broek')
  const [postCoverUrl, setPostCoverUrl] = useState('')

  // Homepage & Settings Local Drafts
  const [homeDraftOverride, setHomeDraftOverride] = useState<
    typeof fallbackHome | null
  >(null)
  const [settingsDraftOverride, setSettingsDraftOverride] = useState<
    typeof fallbackSettings | null
  >(null)

  const homeDraft = homeDraftOverride ?? data?.homepageContent ?? fallbackHome
  const settingsDraft =
    settingsDraftOverride ?? data?.siteSettings ?? fallbackSettings
  const setHomeDraft = setHomeDraftOverride
  const setSettingsDraft = setSettingsDraftOverride

  const filteredPosts = searchTerm.trim()
    ? blogPosts.filter(
        (p) =>
          p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.author_name.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    : blogPosts

  const openNewPostModal = () => {
    setEditingPostId(null)
    setBlogPreviewMode(false)
    setPostTitle('')
    setPostCategory('Reading Culture')
    setPostExcerpt('')
    setPostBody('')
    setPostAuthor('Suzanne den Broek')
    setPostCoverUrl(blogPosts[0]?.cover_image_url ?? '')
    setBlogModalOpen(true)
  }

  const openEditPostModal = (post: BlogPost) => {
    setEditingPostId(post.id)
    setBlogPreviewMode(false)
    setPostTitle(post.title)
    setPostCategory(post.category)
    setPostExcerpt(post.excerpt)
    setPostBody(post.content_intro)
    setPostAuthor(post.author_name)
    setPostCoverUrl(post.cover_image_url)
    setBlogModalOpen(true)
  }

  const handleCoverUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadBookCoverFile(file)
      setPostCoverUrl(url)
      toast.success('Blog cover uploaded')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    }
  }

  const handleSavePost = async (event: FormEvent) => {
    event.preventDefault()
    if (!postTitle.trim()) return

    setIsSaving(true)
    try {
      const existing = editingPostId
        ? blogPosts.find((p) => p.id === editingPostId)
        : undefined
      const fallback = blogPosts[0]

      const payload: BlogPost = {
        id: existing?.id ?? `post-${Date.now()}`,
        slug:
          existing?.slug ??
          `${slugify(postTitle)}-${Date.now().toString().slice(-4)}`,
        title: postTitle.trim(),
        excerpt:
          postExcerpt.trim() ||
          'Editorial reflections from the Bokify reading community.',
        category: postCategory.trim() || 'Reading Culture',
        read_time_minutes: existing?.read_time_minutes ?? 5,
        cover_image_url:
          postCoverUrl || fallback?.cover_image_url || '/images/blog/turning-a-new-leaf.jpg',
        inset_image_url:
          existing?.inset_image_url ?? fallback?.inset_image_url ?? null,
        content_intro:
          postBody.trim() ||
          'Discover thoughtful perspectives on slow reading, book craft, and independent literary voices.',
        callout_quote:
          existing?.callout_quote ??
          'A thoughtful bookshop guides curious readers toward stories that stay with them.',
        section_heading:
          existing?.section_heading ?? 'Notes From the Reading Room.',
        section_body:
          existing?.section_body ??
          'Unhurried reading creates room for deeper reflection and lasting dialogue.',
        highlights: existing?.highlights ?? [
          'Curated seasonal hardcovers',
          'Independent author spotlights',
        ],
        closing_heading: existing?.closing_heading ?? 'Keep Reading.',
        closing_body:
          existing?.closing_body ??
          'Explore our latest editions in the Bokify Shop.',
        author_name: postAuthor.trim() || 'Bokify Editorial',
        author_role: existing?.author_role ?? 'Literary Editor',
        author_bio:
          existing?.author_bio ??
          'Editor and curator at Bokify exploring contemporary fiction and book design.',
        author_avatar_url:
          existing?.author_avatar_url ?? fallback?.author_avatar_url ?? null,
        is_featured: existing?.is_featured ?? false,
        published_at: existing?.published_at ?? new Date().toISOString(),
      }

      await saveBlogPostToDb(payload, !existing)
      invalidateAll()
      setBlogModalOpen(false)
      toast.success(existing ? 'Article updated' : 'Article published to Blog')
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : 'Unable to publish article (sign in as admin to write to Supabase).',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleSaveHomepage = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await saveHomepageContentToDb(homeDraft)
      invalidateAll()
      toast.success('Homepage content updated')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    }
  }

  const handleSaveSettings = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await saveSiteSettingsToDb(settingsDraft)
      invalidateAll()
      toast.success('Website settings saved')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            Blog, Homepage CMS &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Publish blog dispatches, update homepage headlines, and configure
            storefront settings.
          </p>
        </div>

        {activeTab === 'blog' ? (
          <Button
            type="button"
            onClick={openNewPostModal}
            className="h-9.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-brand-emerald-hover"
          >
            <Plus className="mr-1.5 size-4" />
            New Article
          </Button>
        ) : null}
      </div>

      {/* Sub-Tabs & Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'blog', label: `Blog Posts (${blogPosts.length})` },
              { id: 'homepage', label: 'Homepage Content' },
              { id: 'coupons', label: `Coupons (${coupons.length})` },
              { id: 'settings', label: 'Website Settings' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-surface-tinted text-foreground/80 hover:text-primary',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'blog' ? (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles..."
              className="h-9 rounded-full border-border/80 bg-card pl-8.5 text-xs"
            />
          </div>
        ) : null}
      </div>

      {activeTab === 'blog' ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-3.5 transition-colors hover:border-primary/30"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={post.cover_image_url}
                  alt={post.title}
                  decoding="async"
                  loading="lazy"
                  className="h-14 w-20 shrink-0 rounded-lg bg-surface-tinted object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-semibold text-foreground">
                    {post.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {post.category} · {post.author_name}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${post.title}`}
                  onClick={() => openEditPostModal(post)}
                >
                  <Edit3 className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${post.title}`}
                  onClick={async () => {
                    await deleteBlogPostFromDb(post.id)
                    invalidateAll()
                    toast.success('Article deleted')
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

      {activeTab === 'homepage' ? (
        <form
          onSubmit={handleSaveHomepage}
          className="space-y-4 rounded-2xl border border-border/70 bg-card p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Hero Eyebrow Badge
              </label>
              <Input
                value={homeDraft.hero_badge}
                onChange={(e) =>
                  setHomeDraft({ ...homeDraft, hero_badge: e.target.value })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Hero CTA Label
              </label>
              <Input
                value={homeDraft.hero_cta_label}
                onChange={(e) =>
                  setHomeDraft({ ...homeDraft, hero_cta_label: e.target.value })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Hero Main Headline
              </label>
              <Input
                value={homeDraft.hero_title}
                onChange={(e) =>
                  setHomeDraft({ ...homeDraft, hero_title: e.target.value })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Promo Banner Left Title
              </label>
              <Input
                value={homeDraft.promo_left_title}
                onChange={(e) =>
                  setHomeDraft({
                    ...homeDraft,
                    promo_left_title: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Promo Banner Right Title
              </label>
              <Input
                value={homeDraft.promo_right_title}
                onChange={(e) =>
                  setHomeDraft({
                    ...homeDraft,
                    promo_right_title: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-border/60 pt-4">
            <Button
              type="submit"
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              Save Homepage Content
            </Button>
          </div>
        </form>
      ) : null}

      {activeTab === 'coupons' ? (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!couponCode.trim() || !couponLabel.trim()) return
              try {
                await saveCouponToDb({
                  code: couponCode.trim().toUpperCase(),
                  label: couponLabel.trim(),
                  type: couponType,
                  value: Number(couponValue) || 0,
                })
                invalidateAll()
                setCouponCode('')
                setCouponLabel('')
                toast.success('Coupon created')
              } catch (err) {
                toast.error(
                  err instanceof Error ? err.message : 'Could not add coupon',
                )
              }
            }}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-border/60 bg-white p-4 sm:grid-cols-5"
          >
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. SPRING20)"
              className="h-9.5 rounded-xl uppercase"
            />
            <Input
              value={couponLabel}
              onChange={(e) => setCouponLabel(e.target.value)}
              placeholder="Description"
              className="h-9.5 rounded-xl sm:col-span-2"
            />
            <select
              value={couponType}
              onChange={(e) =>
                setCouponType(
                  e.target.value as 'percent' | 'fixed_cents' | 'free_shipping',
                )
              }
              className="h-9.5 rounded-xl border border-border bg-background px-3 text-xs font-medium"
            >
              <option value="percent">% Off</option>
              <option value="fixed_cents">Cents Off</option>
              <option value="free_shipping">Free Shipping</option>
            </select>
            <div className="flex gap-2">
              <Input
                type="number"
                value={couponValue}
                onChange={(e) => setCouponValue(e.target.value)}
                placeholder="Value"
                className="h-9.5 w-20 rounded-xl"
              />
              <Button type="submit" className="h-9.5 flex-1 rounded-full">
                Add
              </Button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-surface-tinted text-primary">
                    <Tag className="size-4" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-semibold text-foreground">
                      {c.code}
                    </p>
                    <p className="text-xs text-muted-foreground">{c.label}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {c.id ? (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await toggleCouponActiveInDb(
                            c.id!,
                            c.is_active === false,
                          )
                          invalidateAll()
                          toast.success('Coupon status updated')
                        }}
                        className={cn(
                          'cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium',
                          c.is_active !== false
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {c.is_active !== false ? 'Active' : 'Paused'}
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={async () => {
                          await deleteCouponFromDb(c.id!)
                          invalidateAll()
                          toast.success(`Removed ${c.code}`)
                        }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'settings' ? (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-4 rounded-2xl border border-border/70 bg-card p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Store Name
              </label>
              <Input
                value={settingsDraft.store_name}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    store_name: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Support Email
              </label>
              <Input
                value={settingsDraft.support_email}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    support_email: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Support Phone
              </label>
              <Input
                value={settingsDraft.support_phone}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    support_phone: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Free Shipping Threshold (Cents)
              </label>
              <Input
                type="number"
                value={settingsDraft.free_shipping_threshold_cents}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    free_shipping_threshold_cents:
                      Number(e.target.value) || 3500,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold">
                Storefront Address
              </label>
              <Input
                value={settingsDraft.store_address}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    store_address: e.target.value,
                  })
                }
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end border-t border-border/60 pt-4">
            <Button
              type="submit"
              className="rounded-full bg-primary px-6 text-primary-foreground"
            >
              Save Website Settings
            </Button>
          </div>
        </form>
      ) : null}

      {/* Blog Editor Modal */}
      <Dialog open={blogModalOpen} onOpenChange={setBlogModalOpen}>
        <DialogContent className="rounded-3xl p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-semibold">
              {editingPostId ? 'Edit Blog Article' : 'Publish Blog Article'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSavePost} className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={postCoverUrl}
                alt="Blog cover preview"
                className="h-16 w-26 shrink-0 rounded-lg border border-border bg-surface-tinted object-cover"
              />
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-surface-tinted/50 px-4 py-4 text-xs font-medium text-foreground transition-colors hover:border-primary/50">
                <Upload className="size-4 text-primary" />
                <span>Upload Article Cover</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Title</label>
              <Input
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Category
                </label>
                <Input
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Author
                </label>
                <Input
                  value={postAuthor}
                  onChange={(e) => setPostAuthor(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Excerpt
              </label>
              <Input
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold">
                  Article Content (supports paragraphs &amp; bullet lists)
                </label>
                <div className="flex rounded-full bg-surface-tinted p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setBlogPreviewMode(false)}
                    className={cn(
                      'cursor-pointer rounded-full px-2.5 py-0.5',
                      !blogPreviewMode && 'bg-primary text-primary-foreground',
                    )}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlogPreviewMode(true)}
                    className={cn(
                      'cursor-pointer rounded-full px-2.5 py-0.5',
                      blogPreviewMode && 'bg-primary text-primary-foreground',
                    )}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {blogPreviewMode ? (
                <div className="max-h-52 space-y-3 overflow-y-auto rounded-xl border border-border bg-surface-tinted/40 p-4 text-xs leading-relaxed text-foreground/85">
                  {(postBody || 'Nothing written yet.')
                    .replace(/\r\n/g, '\n')
                    .split(/\n\s*\n/)
                    .filter((b) => b.trim())
                    .map((block, idx) => (
                      <p key={idx} className="whitespace-pre-line">
                        {block.trim()}
                      </p>
                    ))}
                </div>
              ) : (
                <Textarea
                  rows={5}
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="Paste your article paragraphs or - bullet points here..."
                  className="rounded-xl"
                />
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBlogModalOpen(false)}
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
                  : editingPostId
                    ? 'Save Article'
                    : 'Publish Article'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
