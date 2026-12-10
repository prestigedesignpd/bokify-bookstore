import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { BlogDetailArticle } from '@/features/blog/components/BlogDetailArticle'
import { useBlogPosts } from '@/features/blog/hooks/useBlogPosts'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: posts = [], isLoading, isError, error, refetch, isFetching } =
    useBlogPosts()

  const post = posts.find((entry) => entry.slug === slug)
  useDocumentTitle(post?.title ?? 'Blog')

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="mx-auto h-5 w-40" />
        <Skeleton className="mx-auto h-12 w-3/4" />
        <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
      </section>
    )
  }

  if (isError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertCircle className="mx-auto size-8 text-destructive" />
          <h1 className="mt-3 font-heading text-xl font-semibold text-foreground">
            Unable to Load Article
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'Please check your connection and try again.'}
          </p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-5"
          >
            <RefreshCw
              className={
                isFetching ? 'mr-2 size-4 animate-spin' : 'mr-2 size-4'
              }
            />
            Retry
          </Button>
        </div>
      </section>
    )
  }

  if (!post) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-heading text-3xl font-semibold text-foreground">
          Article not found
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The article you are looking for may have moved or is no longer listed.
        </p>
        <Button
          render={<Link to={routePaths.blog} />}
          className="mt-6 h-10 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-brand-emerald-hover"
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to Blog
        </Button>
      </section>
    )
  }

  const relatedPosts = posts
    .filter((entry) => entry.id !== post.id)
    .slice(0, 3)

  return <BlogDetailArticle post={post} relatedPosts={relatedPosts} />
}
