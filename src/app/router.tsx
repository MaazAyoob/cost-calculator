import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { Loader } from '../components/common/Skeleton';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { AuthGuard } from '../components/auth/AuthGuard';

const LandingPage = lazy(() =>
  import('../features/landing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const PlannerPage = lazy(() =>
  import('../features/planner/PlannerPage').then((m) => ({ default: m.PlannerPage }))
);
const DashboardPage = lazy(() =>
  import('../features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ReportPage = lazy(() =>
  import('../features/report/ReportPage').then((m) => ({ default: m.ReportPage }))
);
const SettingsPage = lazy(() =>
  import('../features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AdminPage = lazy(() =>
  import('../features/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const ConsultationPage = lazy(() =>
  import('../features/consultation/ConsultationPage').then((m) => ({ default: m.ConsultationPage }))
);
const ConsultantProfilePage = lazy(() =>
  import('../features/consultation/ConsultantProfilePage').then((m) => ({ default: m.ConsultantProfilePage }))
);
const ProfessionalJoinPage = lazy(() =>
  import('../features/consultation/ProfessionalJoinPage').then((m) => ({ default: m.ProfessionalJoinPage }))
);
const PricingPage = lazy(() =>
  import('../features/pricing/PricingPage').then((m) => ({ default: m.PricingPage }))
);
const LoginPage = lazy(() =>
  import('../features/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SignupPage = lazy(() =>
  import('../features/auth/SignupPage').then((m) => ({ default: m.SignupPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('../features/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage }))
);
const AccountDashboardPage = lazy(() =>
  import('../features/account/AccountDashboardPage').then((m) => ({ default: m.AccountDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('../features/error/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const PaymentStatusPage = lazy(() =>
  import('../features/payment/PaymentStatusPage').then((m) => ({ default: m.PaymentStatusPage }))
);
const HowItWorksPage = lazy(() =>
  import('../features/how-it-works/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const BlogsPage = lazy(() =>
  import('../features/blog/BlogsPage').then((m) => ({ default: m.BlogsPage }))
);
const BlogDetailPage = lazy(() =>
  import('../features/blog/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);

const PageFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 space-y-4 select-none">
    <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-[#E8EFE9] border border-[#CBD5CB]/80 shadow-soft-xs">
      <div className="w-7 h-7 rounded-full border-2 border-[#183B32] border-t-transparent animate-spin" />
    </div>
    <div className="text-center space-y-1">
      <p className="text-xs font-bold tracking-wider uppercase text-[#183B32]">Hutty</p>
      <p className="text-xs text-[#6B7280] animate-pulse">Preparing your experience...</p>
    </div>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <LandingPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      // Public Authentication Pages
      {
        path: 'login',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <LoginPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'auth/login',
        element: <Navigate to="/login" replace />,
      },
      {
        path: 'auth/signup',
        element: <Navigate to="/signup" replace />,
      },
      {
        path: 'signup',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <SignupPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'forgot-password',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ForgotPasswordPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'reset-password',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ForgotPasswordPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Calculator & Planner Routes (Guest Accessible)
      {
        path: 'planner',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <PlannerPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'calculator',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <PlannerPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'plan',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <PlannerPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Customer Account Dashboard (Protected)
      {
        path: 'account',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <AccountDashboardPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'account/*',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <AccountDashboardPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Existing App Features
      {
        path: 'dashboard',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <DashboardPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'report',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <ReportPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'reports',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <ReportPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'settings',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AuthGuard>
                <SettingsPage />
              </AuthGuard>
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Admin Management
      {
        path: 'admin',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AdminPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'admin/*',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <AdminPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },

      // Public Consultations & Marketing
      {
        path: 'consult',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ConsultationPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'consult/:slug',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ConsultantProfilePage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'professionals/join',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ProfessionalJoinPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'professionals',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <ProfessionalJoinPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'pricing',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <PricingPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'how-it-works',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <HowItWorksPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'blogs',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <BlogsPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'blogs/:slug',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <BlogDetailPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: 'payment/status',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <PaymentStatusPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: '*',
        element: (
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <NotFoundPage />
            </Suspense>
          </ErrorBoundary>
        ),
      },
    ],
  },
]);
