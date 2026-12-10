import { Link } from 'react-router-dom'
import { routePaths } from '../app/router/paths'
import { useRouteDocumentTitle } from '@/lib/useDocumentTitle'

export function NotFoundPage() {
  useRouteDocumentTitle()
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-start justify-center gap-4 px-6">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-muted-foreground">
        Page not found
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">
        This page does not exist.
      </h1>
      <Link
        className="text-sm font-medium underline underline-offset-4"
        to={routePaths.home}
      >
        Return home
      </Link>
    </main>
  )
}
