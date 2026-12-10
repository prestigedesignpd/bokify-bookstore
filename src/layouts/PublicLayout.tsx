import type { ReactNode } from 'react'
import { useRouteDocumentTitle } from '@/lib/useDocumentTitle'
import { ScrollToTopButton } from '@/components/shared/ScrollToTopButton'
import { CartDrawer } from '@/features/cart/components/CartDrawer'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'

type PublicLayoutProps = {
  children: ReactNode
}

export function PublicLayout({ children }: PublicLayoutProps) {
  useRouteDocumentTitle()
  return (
    <div id="top" className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
      <ScrollToTopButton />
    </div>
  )
}
