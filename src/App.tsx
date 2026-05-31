import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './store';
import { Layout } from './components/Layout';
import { DashboardLayout } from './components/DashboardLayout';
import { PublicHome } from './pages/PublicHome';
import { ArticlePage } from './pages/ArticlePage';
import { LoginPage } from './pages/LoginPage';

// Admin pages
import { AdminHome } from './pages/admin/AdminHome';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminCategories } from './pages/admin/AdminCategories';
import { AdminPosts } from './pages/admin/AdminPosts';
import { AdminBreaking } from './pages/admin/AdminBreaking';
import { AdminComments } from './pages/admin/AdminComments';
import { AdminAnalytics } from './pages/admin/AdminAnalytics';
import { AdminActivity } from './pages/admin/AdminActivity';
import { AdminSettings } from './pages/admin/AdminSettings';

// Editor pages
import { EditorHome } from './pages/editor/EditorHome';
import { EditorReview } from './pages/editor/EditorReview';
import { EditorPublished } from './pages/editor/EditorPublished';
import { EditorCalendar } from './pages/editor/EditorCalendar';
import { EditorReporters } from './pages/editor/EditorReporters';

// Reporter pages
import { ReporterHome } from './pages/reporter/ReporterHome';
import { ReporterNewPost } from './pages/reporter/ReporterNewPost';
import { ReporterPosts } from './pages/reporter/ReporterPosts';
import { ReporterStats } from './pages/reporter/ReporterStats';

// Common pages
import { ProfilePage } from './pages/common/ProfilePage';
import { NotificationsPage } from './pages/common/NotificationsPage';
import { MessagesPage } from './pages/common/MessagesPage';

function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string | string[] }) {
  const { currentUser } = useStore();
  if (!currentUser) return <Navigate to="/login" />;
  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!roles.includes(currentUser.role)) return <Navigate to="/" />;
  }
  return <>{children}</>;
}

function DashboardRedirect() {
  const { currentUser } = useStore();
  if (!currentUser) return <Navigate to="/login" />;
  if (currentUser.role === 'admin') return <Navigate to="/dashboard/admin" />;
  if (currentUser.role === 'editor') return <Navigate to="/dashboard/editor" />;
  return <Navigate to="/dashboard/reporter" />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Layout><PublicHome /></Layout>} />
      <Route path="/article/:id" element={<Layout><ArticlePage /></Layout>} />
      <Route path="/login" element={<LoginPage />} />

      {/* Dashboard root - redirect based on role */}
      <Route path="/dashboard" element={<DashboardRedirect />} />

      {/* Admin Dashboard Routes */}
      <Route path="/dashboard/admin" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminHome /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/users" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminUsers /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/categories" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminCategories /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/posts" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminPosts /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/breaking" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminBreaking /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/comments" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminComments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/analytics" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminAnalytics /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/activity" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminActivity /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/admin/settings" element={<ProtectedRoute requiredRole="admin"><DashboardLayout><AdminSettings /></DashboardLayout></ProtectedRoute>} />

      {/* Editor Dashboard Routes */}
      <Route path="/dashboard/editor" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><EditorHome /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/posts" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><EditorReview /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/published" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><EditorPublished /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/breaking" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><AdminBreaking /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/comments" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><AdminComments /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/calendar" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><EditorCalendar /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/editor/reporters" element={<ProtectedRoute requiredRole={['editor', 'admin']}><DashboardLayout><EditorReporters /></DashboardLayout></ProtectedRoute>} />

      {/* Reporter Dashboard Routes */}
      <Route path="/dashboard/reporter" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterHome /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/reporter/new" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterNewPost /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/reporter/posts" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterPosts /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/reporter/drafts" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterPosts filter="draft" title="আমার ড্রাফট" subtitle="অসমাপ্ত সংবাদসমূহ" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/reporter/published" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterPosts filter="published" title="আমার প্রকাশিত সংবাদ" subtitle="যেগুলো ইতিমধ্যে প্রকাশিত হয়েছে" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/reporter/stats" element={<ProtectedRoute requiredRole="reporter"><DashboardLayout><ReporterStats /></DashboardLayout></ProtectedRoute>} />

      {/* Common */}
      <Route path="/dashboard/profile" element={<ProtectedRoute><DashboardLayout><ProfilePage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/notifications" element={<ProtectedRoute><DashboardLayout><NotificationsPage /></DashboardLayout></ProtectedRoute>} />
      <Route path="/dashboard/messages" element={<ProtectedRoute><DashboardLayout><MessagesPage /></DashboardLayout></ProtectedRoute>} />

      {/* Legacy redirects */}
      <Route path="/admin" element={<Navigate to="/dashboard/admin" />} />
      <Route path="/editor" element={<Navigate to="/dashboard/editor" />} />
      <Route path="/reporter" element={<Navigate to="/dashboard/reporter" />} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AppRoutes />
      </StoreProvider>
    </BrowserRouter>
  );
}
