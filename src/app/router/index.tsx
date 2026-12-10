import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RouteFallback } from '@/components/shared/RouteFallback'
import { AdminLayout } from '../../layouts/AdminLayout'
import { AuthLayout } from '../../layouts/AuthLayout'
import { CustomerLayout } from '../../layouts/CustomerLayout'
import { PublicLayout } from '../../layouts/PublicLayout'
import { NotFoundPage } from '../../pages/NotFoundPage'
import { HomePage } from '../../pages/public/HomePage'
import { routePaths } from './paths'

const ShopPage = lazy(() =>
  import('../../pages/public/ShopPage').then((mod) => ({
    default: mod.ShopPage,
  })),
)

const BestsellersPage = lazy(() =>
  import('../../pages/public/BestsellersPage').then((mod) => ({
    default: mod.BestsellersPage,
  })),
)

const NewArrivalsPage = lazy(() =>
  import('../../pages/public/NewArrivalsPage').then((mod) => ({
    default: mod.NewArrivalsPage,
  })),
)

const AuthorsPage = lazy(() =>
  import('../../pages/public/AuthorsPage').then((mod) => ({
    default: mod.AuthorsPage,
  })),
)

const AuthorDetailPage = lazy(() =>
  import('../../pages/public/AuthorDetailPage').then((mod) => ({
    default: mod.AuthorDetailPage,
  })),
)

const BookDetailPage = lazy(() =>
  import('../../pages/public/BookDetailPage').then((mod) => ({
    default: mod.BookDetailPage,
  })),
)

const AboutPage = lazy(() =>
  import('../../pages/public/AboutPage').then((mod) => ({
    default: mod.AboutPage,
  })),
)

const ContactPage = lazy(() =>
  import('../../pages/public/ContactPage').then((mod) => ({
    default: mod.ContactPage,
  })),
)

const BlogPage = lazy(() =>
  import('../../pages/public/BlogPage').then((mod) => ({
    default: mod.BlogPage,
  })),
)

const BlogDetailPage = lazy(() =>
  import('../../pages/public/BlogDetailPage').then((mod) => ({
    default: mod.BlogDetailPage,
  })),
)

const SignInPage = lazy(() =>
  import('../../pages/auth/SignInPage').then((mod) => ({
    default: mod.SignInPage,
  })),
)

const SignUpPage = lazy(() =>
  import('../../pages/auth/SignUpPage').then((mod) => ({
    default: mod.SignUpPage,
  })),
)

const CheckoutPage = lazy(() =>
  import('../../pages/public/CheckoutPage').then((mod) => ({
    default: mod.CheckoutPage,
  })),
)

const CustomerProfilePage = lazy(() =>
  import('../../pages/customer/CustomerProfilePage').then((mod) => ({
    default: mod.CustomerProfilePage,
  })),
)

const CustomerLibraryPage = lazy(() =>
  import('../../pages/customer/CustomerLibraryPage').then((mod) => ({
    default: mod.CustomerLibraryPage,
  })),
)

const CustomerOrdersPage = lazy(() =>
  import('../../pages/customer/CustomerOrdersPage').then((mod) => ({
    default: mod.CustomerOrdersPage,
  })),
)

const CustomerSavedPage = lazy(() =>
  import('../../pages/customer/CustomerSavedPage').then((mod) => ({
    default: mod.CustomerSavedPage,
  })),
)

const CustomerNotificationsPage = lazy(() =>
  import('../../pages/customer/CustomerNotificationsPage').then((mod) => ({
    default: mod.CustomerNotificationsPage,
  })),
)

const AdminOverviewPage = lazy(() =>
  import('../../pages/admin/AdminOverviewPage').then((mod) => ({
    default: mod.AdminOverviewPage,
  })),
)

const AdminCatalogPage = lazy(() =>
  import('../../pages/admin/AdminCatalogPage').then((mod) => ({
    default: mod.AdminCatalogPage,
  })),
)

const AdminContentPage = lazy(() =>
  import('../../pages/admin/AdminContentPage').then((mod) => ({
    default: mod.AdminContentPage,
  })),
)

const AdminOrdersPage = lazy(() =>
  import('../../pages/admin/AdminOrdersPage').then((mod) => ({
    default: mod.AdminOrdersPage,
  })),
)

const AdminCommunityPage = lazy(() =>
  import('../../pages/admin/AdminCommunityPage').then((mod) => ({
    default: mod.AdminCommunityPage,
  })),
)

const AdminLoginPage = lazy(() =>
  import('../../pages/admin/AdminLoginPage').then((mod) => ({
    default: mod.AdminLoginPage,
  })),
)

export const router = createBrowserRouter([
  {
    path: routePaths.home,
    element: (
      <PublicLayout>
        <HomePage />
      </PublicLayout>
    ),
  },
  {
    path: routePaths.shop,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <ShopPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.bestsellers,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <BestsellersPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.newArrivals,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <NewArrivalsPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.authors,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <AuthorsPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.authorDetailPattern,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <AuthorDetailPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.bookDetailPattern,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <BookDetailPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.about,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <AboutPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.contact,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <ContactPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.blog,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <BlogPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.blogDetailPattern,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <BlogDetailPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.signIn,
    element: (
      <AuthLayout>
        <Suspense fallback={<RouteFallback />}>
          <SignInPage />
        </Suspense>
      </AuthLayout>
    ),
  },
  {
    path: routePaths.signUp,
    element: (
      <AuthLayout>
        <Suspense fallback={<RouteFallback />}>
          <SignUpPage />
        </Suspense>
      </AuthLayout>
    ),
  },
  {
    path: routePaths.checkout,
    element: (
      <PublicLayout>
        <Suspense fallback={<RouteFallback />}>
          <CheckoutPage />
        </Suspense>
      </PublicLayout>
    ),
  },
  {
    path: routePaths.account,
    element: <CustomerLayout />,
    children: [
      {
        index: true,
        element: <Navigate to={routePaths.accountProfile} replace />,
      },
      {
        path: 'profile',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <CustomerProfilePage />
          </Suspense>
        ),
      },
      {
        path: 'library',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <CustomerLibraryPage />
          </Suspense>
        ),
      },
      {
        path: 'orders',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <CustomerOrdersPage />
          </Suspense>
        ),
      },
      {
        path: 'saved',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <CustomerSavedPage />
          </Suspense>
        ),
      },
      {
        path: 'notifications',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <CustomerNotificationsPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: routePaths.adminLogin,
    element: (
      <AuthLayout>
        <Suspense fallback={<RouteFallback />}>
          <AdminLoginPage />
        </Suspense>
      </AuthLayout>
    ),
  },
  {
    path: routePaths.admin,
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <Navigate to={routePaths.adminOverview} replace />,
      },
      {
        path: 'overview',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <AdminOverviewPage />
          </Suspense>
        ),
      },
      {
        path: 'catalog',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <AdminCatalogPage />
          </Suspense>
        ),
      },
      {
        path: 'content',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <AdminContentPage />
          </Suspense>
        ),
      },
      {
        path: 'orders',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <AdminOrdersPage />
          </Suspense>
        ),
      },
      {
        path: 'community',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <AdminCommunityPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: routePaths.notFound,
    element: <NotFoundPage />,
  },
])
