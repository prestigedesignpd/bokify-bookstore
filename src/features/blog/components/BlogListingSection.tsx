import { useState } from 'react'
import { format } from 'date-fns'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { getBlogDetailPath } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import type { BlogPost } from '../types/blog.types'

const PAGE_SIZE = 6

type BlogListingSectionProps = {
  posts: BlogPost[]
  isLoading: boolean
}

function formatBlogDate(isoDate: string): string {
  try {
    return format(new Date(isoDate), 'MMM d, yyyy')
  } catch {
    return isoDate
  }
}

export function BlogListingSection({
  posts,
  isLoading,
}: BlogListingSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [currentPage, setCurrentPage] = useState(1)

  const featuredPost = posts.find((post) => post.is_featured) ?? posts[0]
  const regularPosts = featuredPost
    ? posts.filter((post) => post.id !== featuredPost.id)
    : posts

  const categories = [
    'All',
    ...Array.from(new Set(posts.map((post) => post.category))),
  ]

  const filteredPosts =
    selectedCategory === 'All'
      ? regularPosts
      : regularPosts.filter((post) => post.category === selectedCategory)

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + PAGE_SIZE)

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category)
    setCurrentPage(1)
  }

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="pt-8 pb-16 sm:pt-10 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-tinted px-3.5 py-1 text-[0.6875rem] font-semibold tracking-wider text-primary uppercase">
            <span className="size-1.5 rounded-full bg-primary" />
            Latest news &amp; blog
          </span>
          <h1 className="mt-3.5 font-heading text-[2rem] leading-[1.08] font-semibold tracking-[-0.025em] text-foreground sm:text-[2.625rem] lg:text-[3.125rem]">
            Browse our articles &amp; resources
          </h1>
        </motion.div>

        {isLoading ? (
          <div className="mt-8 space-y-8">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {Array.from({ length: 6 }, (_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border/60 bg-card p-2.5"
                >
                  <Skeleton className="aspect-[16/10] w-full rounded-xl" />
                  <div className="space-y-2.5 p-3">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-5 w-4/5" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : posts.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
            Articles will appear here once published.
          </div>
        ) : (
          <>
            {/* Featured Article Spotlight */}
            {featuredPost ? (
              <motion.article
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: EDITORIAL_EASE }}
                className="group relative mt-8 grid grid-cols-1 items-center lg:mt-10 lg:grid-cols-12"
              >
                <motion.div
                  initial={{ opacity: 0, clipPath: 'inset(5% 0% 5% 0% round 16px)' }}
                  animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
                  transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
                  className="overflow-hidden rounded-2xl bg-surface-tinted shadow-sm lg:col-span-7"
                >
                  <Link
                    to={getBlogDetailPath(featuredPost.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                    className="block overflow-hidden"
                  >
                    <img
                      src={featuredPost.cover_image_url}
                      alt={featuredPost.title}
                      className="aspect-[16/10] w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.16, ease: EDITORIAL_EASE }}
                  className="relative z-10 mx-3 -mt-8 rounded-2xl border border-border/70 bg-card/95 p-5 shadow-lg backdrop-blur-sm sm:mx-6 sm:p-7 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:mx-0 lg:mt-0 lg:-ml-14"
                >
                  <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                    <span className="rounded-full bg-surface-tinted px-2.5 py-0.5 text-[0.6875rem] font-semibold text-primary">
                      Featured · {featuredPost.category}
                    </span>
                    <span>{formatBlogDate(featuredPost.published_at)}</span>
                    <span className="size-1 rounded-full bg-border" />
                    <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                      <Clock className="size-3.5 text-primary" />
                      {featuredPost.read_time_minutes} min read
                    </span>
                  </div>

                  <Link
                    to={getBlogDetailPath(featuredPost.slug)}
                    onClick={() => window.scrollTo({ top: 0 })}
                  >
                    <h2 className="mt-3 font-heading text-xl leading-snug font-semibold text-foreground transition-colors group-hover:text-primary sm:text-[1.625rem]">
                      {featuredPost.title}
                    </h2>
                  </Link>

                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {featuredPost.excerpt}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-4 border-t border-border/60 pt-4">
                    <div className="flex items-center gap-2.5">
                      {featuredPost.author_avatar_url ? (
                        <img
                          src={featuredPost.author_avatar_url}
                          alt={featuredPost.author_name}
                          className="size-8 rounded-full object-cover object-top ring-1 ring-border"
                        />
                      ) : null}
                      <div className="text-left">
                        <p className="text-xs font-semibold text-foreground">
                          {featuredPost.author_name}
                        </p>
                        <p className="text-[0.6875rem] text-muted-foreground">
                          {featuredPost.author_role}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      render={
                        <Link
                          to={getBlogDetailPath(featuredPost.slug)}
                          onClick={() => window.scrollTo({ top: 0 })}
                        />
                      }
                      className="group/btn h-9 rounded-full border-border px-4 text-xs font-medium transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      Read dispatch
                      <ArrowUpRight className="ml-1 size-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                    </Button>
                  </div>
                </motion.div>
              </motion.article>
            ) : null}

            {/* Minimalist Category Filter Pills */}
            <div className="no-scrollbar -mx-4 mt-8 flex snap-x items-center justify-start gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:justify-center sm:px-0 lg:mt-10">
              {categories.map((category) => {
                const isSelected = selectedCategory === category
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleSelectCategory(category)}
                    className={cn(
                      'relative shrink-0 snap-start cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                      isSelected
                        ? 'text-primary-foreground'
                        : 'bg-surface-tinted text-foreground/80 hover:text-primary',
                    )}
                  >
                    {isSelected ? (
                      <motion.span
                        layoutId="blog-category-pill"
                        transition={tactileSpring}
                        className="absolute inset-0 rounded-full bg-primary"
                      />
                    ) : null}
                    <span className="relative z-10">{category}</span>
                  </button>
                )
              })}
            </div>

            {/* Tighter, Uniform Editorial Article Cards Grid */}
            <motion.div
              layout
              className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-7 lg:grid-cols-3 lg:gap-5"
            >
              <AnimatePresence mode="popLayout">
                {paginatedPosts.map((post, index) => (
                  <motion.article
                    key={post.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -4 }}
                    viewport={defaultViewport}
                    transition={{
                      duration: 0.42,
                      delay: Math.min(index * 0.04, 0.16),
                      ease: EDITORIAL_EASE,
                      layout: tactileSpring,
                      y: tactileSpring,
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-shadow duration-300 hover:border-primary/30 hover:shadow-lg"
                  >
                    {/* Uniform 16:10 Inset Framed Image */}
                    <div className="p-2.5 pb-0">
                      <Link
                        to={getBlogDetailPath(post.slug)}
                        onClick={() => window.scrollTo({ top: 0 })}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-tinted"
                      >
                        <img
                          src={post.cover_image_url}
                          alt={post.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-card/90 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-foreground shadow-xs backdrop-blur-sm">
                          {post.category}
                        </span>
                      </Link>
                    </div>

                    {/* Card Content */}
                    <div className="flex flex-1 flex-col justify-between p-4 pt-3.5 sm:p-5 sm:pt-4">
                      <div>
                        <div className="flex items-center gap-2 text-[0.75rem] text-muted-foreground">
                          <span>{formatBlogDate(post.published_at)}</span>
                          <span className="size-1 rounded-full bg-border" />
                          <span className="inline-flex items-center gap-1 font-medium text-primary">
                            <Clock className="size-3" />
                            {post.read_time_minutes} min
                          </span>
                        </div>

                        <Link
                          to={getBlogDetailPath(post.slug)}
                          onClick={() => window.scrollTo({ top: 0 })}
                        >
                          <h2 className="mt-2 line-clamp-2 font-heading text-[1.0625rem] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary sm:text-lg">
                            {post.title}
                          </h2>
                        </Link>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-[0.8125rem]">
                          {post.excerpt}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/50 pt-3">
                        <div className="flex min-w-0 items-center gap-2">
                          {post.author_avatar_url ? (
                            <img
                              src={post.author_avatar_url}
                              alt={post.author_name}
                              className="size-6 shrink-0 rounded-full object-cover object-top ring-1 ring-border"
                              loading="lazy"
                            />
                          ) : null}
                          <span className="truncate text-xs font-medium text-foreground/80">
                            {post.author_name}
                          </span>
                        </div>

                        <Link
                          to={getBlogDetailPath(post.slug)}
                          onClick={() => window.scrollTo({ top: 0 })}
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-brand-emerald-hover"
                        >
                          Read
                          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination */}
            {totalPages > 1 ? (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                {safePage > 1 ? (
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(safePage - 1)}
                    className="h-10 rounded-full px-5 text-sm font-medium"
                  >
                    <ArrowLeft className="mr-1.5 size-4" />
                    Previous page
                  </Button>
                ) : null}

                {safePage < totalPages ? (
                  <Button
                    onClick={() => handlePageChange(safePage + 1)}
                    className="h-10 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-transform hover:bg-brand-emerald-hover active:scale-97"
                  >
                    Next page
                    <ArrowRight className="ml-1.5 size-4" />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  )
}
