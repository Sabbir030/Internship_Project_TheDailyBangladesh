import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  Home, Newspaper, Shield, Users, LogOut, Menu, X,
  Flame, ChevronRight
} from 'lucide-react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, categories, posts } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const breakingPosts = posts.filter(p => p.is_breaking && p.status === 'published');

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinks = currentUser ? [
    { to: '/', label: 'হোম', icon: Home },
    { to: '/dashboard', label: 'ড্যাশবোর্ড', icon: currentUser.role === 'admin' ? Users : currentUser.role === 'editor' ? Shield : Newspaper },
  ] : [{ to: '/', label: 'হোম', icon: Home }];

  return (
    <div className="min-h-screen bg-gray-50" style={{ fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif" }}>
      {/* Breaking News Ticker */}
      {breakingPosts.length > 0 && (
        <div className="bg-red-600 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-bold text-sm uppercase tracking-wider bg-red-700 px-3 py-1 rounded shrink-0 animate-pulse">
              <Flame size={14} />
              ব্রেকিং
            </span>
            <div className="overflow-hidden">
              <Link to={`/article/${breakingPosts[0].id}`} className="text-sm font-medium hover:underline whitespace-nowrap animate-marquee inline-block">
                {breakingPosts[0].title}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="The Daily Bangladesh"
                className="h-10 w-auto object-contain"
              />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === link.to
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <link.icon size={16} />
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* User Info / Login */}
            <div className="hidden md:flex items-center gap-3">
              {currentUser ? (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-semibold text-gray-900">{currentUser.name}</div>
                    <div className="text-xs text-gray-500 capitalize">{currentUser.role === 'admin' ? 'অ্যাডমিন' : currentUser.role === 'editor' ? 'সম্পাদক' : 'প্রতিবেদক'}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <LogOut size={16} />
                    লগআউট
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                >
                  লগইন
                </Link>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    location.pathname === link.to
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <link.icon size={18} />
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-gray-200 pt-3 mt-3">
                {currentUser ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-lg w-full"
                  >
                    <LogOut size={18} />
                    লগআউট
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    লগইন
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <img
                src="/logo.png"
                alt="The Daily Bangladesh"
                className="h-12 w-auto object-contain mb-4"
              />
              <p className="text-sm leading-relaxed max-w-md">
                বাংলাদেশের অন্যতম শীর্ষস্থানীয় বিশ্বস্ত অনলাইন সংবাদপত্র। আমরা প্রতিদিন সঠিক ও নির্ভরযোগ্য সংবাদ পরিবেশন করি।
                আমাদের লক্ষ্য জনগণকে সঠিক তথ্যে সমৃদ্ধ করা।
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">বিভাগসমূহ</h4>
              <ul className="space-y-2 text-sm">
                {categories.slice(0, 5).map(cat => (
                  <li key={cat.id}>
                    <Link to={`/?category=${cat.id}`} className="hover:text-white transition-colors flex items-center gap-1">
                      <ChevronRight size={14} />
                      {cat.category_name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">যোগাযোগ</h4>
              <ul className="space-y-2 text-sm">
                <li>📧 info@thedailybangladesh.com</li>
                <li>📞 +৮৮০-২-৫৫১৬৭৮৯০</li>
                <li>📍 ঢাকা, বাংলাদেশ</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
            © ২০২৫ TheDailyBangladesh. সর্বস্বত্ব সংরক্ষিত।
          </div>
        </div>
      </footer>
    </div>
  );
}
