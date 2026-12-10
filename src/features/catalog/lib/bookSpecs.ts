import type { BookWithRelations } from '../types/catalog.types'

export type BookSpecs = {
  bookType: string
  publisher: string
  language: string
  pages: number
  isbn10: string
  dimensions: string
}

export function getBookSpecs(book: BookWithRelations): BookSpecs {
  const hash = book.slug
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)

  const pages = 260 + (hash % 140)
  const suffix = String(100000 + (hash % 899999)).slice(0, 6)

  return {
    bookType: 'Hardcover',
    publisher: 'Bokify Publishing',
    language: 'English',
    pages,
    isbn10: `1982${suffix}`,
    dimensions: '14 x 21 cm',
  }
}
