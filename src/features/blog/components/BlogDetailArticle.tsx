import { useState } from 'react'
import { format } from 'date-fns'
import { motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock,
  Quote,
  Share2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { getBlogDetailPath, routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { defaultViewport, EDITORIAL_EASE, tactileSpring } from '@/lib/motion'
import type { BlogPost } from '../types/blog.types'

type BlogDetailArticleProps = {
  post: BlogPost
  relatedPosts: BlogPost[]
}

function formatBlogDate(isoDate: string): string {
  try {
    return format(new Date(isoDate), 'MMM d, yyyy')
  } catch {
    return isoDate
  }
}

export function BlogDetailArticle({
  post,
  relatedPosts,
}: BlogDetailArticleProps) {
  const [copied, setCopied] = useState(false)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      toast.success('Article link copied to clipboard')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.info(`Share link: ${window.location.href}`)
    }
  }

  return (
    <>
      {/* Fixed Editorial Reading Progress Bar */}
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-primary"
      />

      <article className="pt-6 pb-16 sm:pt-10 sm:pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground sm:text-sm"
          >
            <Link to={routePaths.home} className="transition-colors hover:text-primary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={routePaths.blog} className="transition-colors hover:text-primary">
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <span className="max-w-xs truncate font-medium text-foreground">
              {post.title}
            </span>
          </nav>

          {/* Centered Editorial Header */}
          <motion.header
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium sm:text-sm">
              <span className="rounded-full bg-surface-tinted px-3 py-0.5 text-xs font-semibold text-primary">
                {post.category}
              </span>
              <span className="text-muted-foreground">
                {formatBlogDate(post.published_at)}
              </span>
              <span className="size-1 rounded-full bg-border" />
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Clock className="size-3.5 text-primary" />
                {post.read_time_minutes} min read
              </span>
            </div>

            <h1 className="mt-4 font-heading text-3xl leading-[1.08] font-semibold tracking-[-0.025em] text-foreground sm:text-[2.625rem] lg:text-5xl">
              {post.title}
            </h1>

            {/* Compact Author Byline Strip */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <div className="flex items-center gap-2.5 text-left">
                {post.author_avatar_url ? (
                  <img
                    src={post.author_avatar_url}
                    alt={post.author_name}
                    className="size-9 rounded-full object-cover object-top ring-1 ring-border"
                  />
                ) : (
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary font-heading text-sm font-semibold text-primary-foreground">
                    {post.author_name[0]}
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-foreground sm:text-sm">
                    {post.author_name}
                  </p>
                  <p className="text-[0.6875rem] text-muted-foreground sm:text-xs">
                    {post.author_role}
                  </p>
                </div>
              </div>

              <span className="hidden h-5 w-px bg-border sm:inline-block" />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="h-8 rounded-full border-border/80 bg-card px-3.5 text-xs font-medium hover:border-primary/40 hover:text-primary"
              >
                {copied ? (
                  <>
                    <Check className="mr-1.5 size-3.5 text-primary" />
                    Copied
                  </>
                ) : (
                  <>
                    <Share2 className="mr-1.5 size-3.5 text-primary" />
                    Share
                  </>
                )}
              </Button>
            </div>
          </motion.header>

          {/* Hero Cover with Curtain Clip Reveal */}
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(4% 0% 4% 0% round 16px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }}
            transition={{ duration: 0.65, delay: 0.08, ease: EDITORIAL_EASE }}
            className="mt-8 overflow-hidden rounded-2xl border border-border/50 bg-surface-tinted shadow-md sm:mt-10"
          >
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="aspect-[16/9] w-full object-cover object-center"
            />
          </motion.div>

          {/* Main 2-Column Editorial Content + Sticky Sidebar */}
          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
            {/* Article Body */}
            <div className="space-y-8 lg:col-span-8">
              {/* Lead Standfirst & Intro */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
              >
                <p className="border-l-2 border-primary pl-4 font-heading text-xl leading-relaxed font-medium text-foreground sm:text-2xl">
                  {post.excerpt}
                </p>
                <div className="mt-6 space-y-4 text-[0.9375rem] leading-[1.8] text-muted-foreground">
                  {post.content_intro
                    .replace(/\r\n/g, '\n')
                    .split(/\n\s*\n/)
                    .filter((block) => block.trim().length > 0)
                    .map((block, idx) => {
                      const lines = block
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean)
                      const isBulletList =
                        lines.length > 0 &&
                        lines.every((l) => /^[-*•]\s+/.test(l))
                      if (isBulletList) {
                        return (
                          <ul key={idx} className="space-y-2 pl-1">
                            {lines.map((line, lIdx) => (
                              <li
                                key={lIdx}
                                className="flex items-start gap-2.5 text-foreground/85"
                              >
                                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                <span>{line.replace(/^[-*•]\s+/, '')}</span>
                              </li>
                            ))}
                          </ul>
                        )
                      }
                      return (
                        <p key={idx} className="whitespace-pre-line">
                          {block.trim()}
                        </p>
                      )
                    })}
                </div>
              </motion.div>

              {/* Modern Obsidian-Emerald Callout Quote */}
              <motion.blockquote
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={defaultViewport}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D1110] via-[#101C17] to-[#0E3A26] p-6 text-white shadow-md sm:p-8"
              >
                <Quote
                  className="mb-3 size-6 text-primary opacity-90"
                  aria-hidden="true"
                />
                <p className="font-heading text-lg leading-relaxed font-medium text-white/95 sm:text-xl">
                  &ldquo;{post.callout_quote}&rdquo;
                </p>
              </motion.blockquote>

              {/* Section with Inset Photo & Staggered Highlights */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="rounded-2xl border border-border/60 bg-card p-5 sm:p-7"
              >
                <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-[1.625rem]">
                  {post.section_heading}
                </h2>

                <div className="mt-4 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
                  <div className="space-y-4 sm:col-span-7">
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
                      {post.section_body}
                    </p>
                    <ul className="space-y-2.5">
                      {post.highlights.map((item, idx) => (
                        <motion.li
                          key={item}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={defaultViewport}
                          transition={{
                            duration: 0.35,
                            delay: idx * 0.06,
                            ease: EDITORIAL_EASE,
                          }}
                          className="flex items-start gap-2.5 text-sm font-medium text-foreground/90"
                        >
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{item}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {post.inset_image_url ? (
                    <div className="overflow-hidden rounded-xl bg-surface-tinted shadow-xs sm:col-span-5">
                      <img
                        src={post.inset_image_url}
                        alt=""
                        className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                  ) : null}
                </div>
              </motion.div>

              {/* Closing Reflection & Actions */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                className="border-t border-border/70 pt-7"
              >
                <h2 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
                  {post.closing_heading}
                </h2>
                <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {post.closing_body}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    render={
                      <Link
                        to={routePaths.blog}
                        onClick={() => window.scrollTo({ top: 0 })}
                      />
                    }
                    className="h-10 rounded-full px-5 text-sm font-medium"
                  >
                    <ArrowLeft className="mr-2 size-4" />
                    Back to All Articles
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleShare}
                    className="h-10 rounded-full px-4 text-sm text-primary hover:bg-accent hover:text-primary"
                  >
                    {copied ? (
                      <>
                        <Check className="mr-2 size-4" />
                        Link Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="mr-2 size-4" />
                        Share Article
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            </div>

            {/* Sticky Editorial Sidebar */}
            <aside className="space-y-4 lg:sticky lg:top-8 lg:col-span-4">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, delay: 0.08, ease: EDITORIAL_EASE }}
                className="rounded-2xl border border-border/70 bg-card p-6 text-center shadow-xs"
              >
                <div className="mx-auto size-20 overflow-hidden rounded-full bg-surface-tinted shadow-sm ring-2 ring-white">
                  {post.author_avatar_url ? (
                    <img
                      src={post.author_avatar_url}
                      alt={post.author_name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary font-heading text-2xl font-semibold text-primary-foreground">
                      {post.author_name[0]}
                    </div>
                  )}
                </div>

                <h3 className="mt-3.5 font-heading text-lg font-semibold text-foreground">
                  {post.author_name}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-primary">
                  {post.author_role}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {post.author_bio}
                </p>

                <div className="mt-5 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleShare}
                    className="h-8.5 rounded-full bg-surface-tinted px-4 text-xs font-medium hover:border-primary/40 hover:text-primary"
                  >
                    {copied ? (
                      <>
                        <Check className="mr-1.5 size-3.5 text-primary" />
                        Copied Link
                      </>
                    ) : (
                      <>
                        <Share2 className="mr-1.5 size-3.5 text-primary" />
                        Copy Article Link
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>

              {/* Compact Key Takeaways Card */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={defaultViewport}
                transition={{ duration: 0.45, delay: 0.14, ease: EDITORIAL_EASE }}
                className="rounded-2xl bg-surface-tinted p-5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
                  <BookmarkCheck className="size-4" />
                  <span>Key Takeaways</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {post.highlights.slice(0, 3).map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2 text-xs leading-relaxed text-foreground/85"
                    >
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </aside>
          </div>

          {/* More Reading Dispatches */}
          {relatedPosts.length > 0 ? (
            <div className="mt-14 border-t border-border/70 pt-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-[1.75rem]">
                  More Reading Dispatches
                </h2>
                <Link
                  to={routePaths.blog}
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
                >
                  View all articles
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {relatedPosts.map((related, idx) => (
                  <motion.article
                    key={related.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4 }}
                    viewport={defaultViewport}
                    transition={{
                      duration: 0.42,
                      delay: idx * 0.05,
                      ease: EDITORIAL_EASE,
                      y: tactileSpring,
                    }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-shadow duration-300 hover:border-primary/30 hover:shadow-lg"
                  >
                    <div className="p-2.5 pb-0">
                      <Link
                        to={getBlogDetailPath(related.slug)}
                        onClick={() => window.scrollTo({ top: 0 })}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-surface-tinted"
                      >
                        <img
                          src={related.cover_image_url}
                          alt={related.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          loading="lazy"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-card/90 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-foreground shadow-xs backdrop-blur-sm">
                          {related.category}
                        </span>
                      </Link>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4 pt-3.5">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {formatBlogDate(related.published_at)} ·{' '}
                          <span className="font-medium text-primary">
                            {related.read_time_minutes} min
                          </span>
                        </p>
                        <Link
                          to={getBlogDetailPath(related.slug)}
                          onClick={() => window.scrollTo({ top: 0 })}
                        >
                          <h3 className="mt-1.5 line-clamp-2 font-heading text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                            {related.title}
                          </h3>
                        </Link>
                      </div>
                      <Link
                        to={getBlogDetailPath(related.slug)}
                        onClick={() => window.scrollTo({ top: 0 })}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary"
                      >
                        Read
                        <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </article>
    </>
  )
}
