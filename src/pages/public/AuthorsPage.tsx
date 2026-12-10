import { AuthorsDirectorySection } from '@/features/authors/components/AuthorsDirectorySection'
import { useShopCatalog } from '@/features/catalog/hooks/useShopCatalog'
import type { Author } from '@/features/catalog/types/catalog.types'

export function AuthorsPage() {
  const { data, isLoading } = useShopCatalog()

  const authorMap = new Map<string, Author>()
  for (const author of data?.topAuthors ?? []) {
    authorMap.set(author.slug, author)
  }
  for (const book of data?.allBooks ?? []) {
    if (!authorMap.has(book.author.slug)) {
      authorMap.set(book.author.slug, book.author)
    }
  }

  const bookCountByAuthorSlug: Record<string, number> = {}
  for (const book of data?.allBooks ?? []) {
    bookCountByAuthorSlug[book.author.slug] =
      (bookCountByAuthorSlug[book.author.slug] ?? 0) + 1
  }

  const allAuthors = Array.from(authorMap.values()).sort(
    (a, b) => a.display_order - b.display_order,
  )

  return (
    <AuthorsDirectorySection
      authors={allAuthors}
      bookCountByAuthorSlug={bookCountByAuthorSlug}
      isLoading={isLoading}
    />
  )
}
