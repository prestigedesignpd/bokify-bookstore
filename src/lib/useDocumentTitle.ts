import { useEffect } from 'react'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    const previous = document.title
    document.title = title
      ? `${title} — Bokify`
      : 'Bokify — Curated Book Store'
    return () => {
      document.title = previous
    }
  }, [title])
}
