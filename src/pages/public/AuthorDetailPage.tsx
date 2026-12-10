import { Link, useParams } from 'react-router-dom'
import { routePaths } from '@/app/router/paths'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AuthorProfileSection } from '@/features/authors/components/AuthorProfileSection'
import { useBlogPosts } from '@/features/blog/hooks/useBlogPosts'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'
import type { Author } from '@/features/catalog/types/catalog.types'
import { useDocumentTitle } from '@/lib/useDocumentTitle'

export function AuthorDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: catalog, isLoading } = useShopCatalog()
  const { data: blogPosts } = useBlogPosts()

  const authorMap = new Map<string, Author>()
  for (const item of catalog?.topAuthors ?? []) {
    authorMap.set(item.slug, item)
  }
  for (const book of catalog?.allBooks ?? []) {
    if (!authorMap.has(book.author.slug)) {
      authorMap.set(book.author.slug, book.author)
    }
  }

  const author = slug ? authorMap.get(slug) : undefined
  useDocumentTitle(author?.name ?? 'Author')

  if (isLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </section>
    )
  }

  if (!author) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-heading text-3xl font-semibold text-foreground">
          Author not found
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The author profile you are looking for could not be found.
        </p>
        <div className="mt-6">
          <Button
            render={<Link to={routePaths.authors} />}
            className="rounded-full bg-primary px-6 text-primary-foreground"
          >
            Browse All Authors
          </Button>
        </div>
      </section>
    )
  }

  const authorBooks = (catalog?.allBooks ?? []).filter(
    (book) => book.author.slug === author.slug,
  )
  const authorArticles = (blogPosts ?? []).filter(
    (post) => post.author_name.toLowerCase() === author.name.toLowerCase(),
  )

  return (
    <AuthorProfileSection
      author={author}
      books={authorBooks}
      articles={authorArticles}
    />
  )
}
