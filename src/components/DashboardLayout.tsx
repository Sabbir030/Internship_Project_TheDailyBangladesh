import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  LayoutDashboard, FileText, Users, FolderOpen, Flame, Bell, Mail,
  Settings, LogOut, Menu, X, Home, User, BarChart3, MessageCircle,
  Activity, Shield, PenSquare, Eye, Calendar, Image as ImageIcon,
  ChevronLeft, ChevronRight, Search, Megaphone
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  badge?: number;
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout, notifications, messages, posts } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) {
    navigate('/login');
    return null;
  }

  const myUnreadNotifications = notifications.filter(n => n.user_id === currentUser.id && !n.read).length;
  const myUnreadMessages = messages.filter(m => m.to_user_id === currentUser.id && !m.read).length;
  const pendingPostsCount = posts.filter(p => p.status === 'draft' || p.status === 'pending').length;
  const myDraftCount = posts.filter(p => p.author_id === currentUser.id && p.status === 'draft').length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Build navigation based on role
  let navItems: NavItem[] = [];
  let roleLabel = '';
  let roleColor = '';

  if (currentUser.role === 'admin') {
    roleLabel = 'অ্যাডমিন প্যানেল';
    roleColor = 'from-purple-600 to-purple-800';
    navItems = [
      { to: '/dashboard/admin', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
      { to: '/dashboard/admin/users', label: 'ব্যবহারকারী', icon: Users },
      { to: '/dashboard/admin/categories', label: 'বিভাগ', icon: FolderOpen },
      { to: '/dashboard/admin/posts', label: 'সকল সংবাদ', icon: FileText },
      { to: '/dashboard/admin/breaking', label: 'ব্রেকিং নিউজ', icon: Flame },
      { to: '/dashboard/admin/comments', label: 'মন্তব্য', icon: MessageCircle },
      { to: '/dashboard/admin/analytics', label: 'অ্যানালিটিক্স', icon: BarChart3 },
      { to: '/dashboard/admin/activity', label: 'কার্যকলাপ লগ', icon: Activity },
      { to: '/dashboard/admin/settings', label: 'সাইট সেটিংস', icon: Settings },
    ];
  } else if (currentUser.role === 'editor') {
    roleLabel = 'সম্পাদনা কেন্দ্র';
    roleColor = 'from-blue-600 to-blue-800';
    navItems = [
      { to: '/dashboard/editor', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
      { to: '/dashboard/editor/posts', label: 'পর্যালোচনা সংবাদ', icon: FileText, badge: pendingPostsCount },
      { to: '/dashboard/editor/published', label: 'প্রকাশিত সংবাদ', icon: Eye },
      { to: '/dashboard/editor/breaking', label: 'ব্রেকিং নিউজ', icon: Flame },
      { to: '/dashboard/editor/comments', label: 'মন্তব্য মডারেশন', icon: MessageCircle },
      { to: '/dashboard/editor/calendar', label: 'প্রকাশনা ক্যালেন্ডার', icon: Calendar },
      { to: '/dashboard/editor/reporters', label: 'প্রতিবেদকগণ', icon: Users },
    ];
  } else {
    roleLabel = 'প্রতিবেদক ড্যাশবোর্ড';
    roleColor = 'from-green-600 to-green-800';
    navItems = [
      { to: '/dashboard/reporter', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
      { to: '/dashboard/reporter/new', label: 'নতুন সংবাদ', icon: PenSquare },
      { to: '/dashboard/reporter/posts', label: 'আমার সংবাদ', icon: FileText },
      { to: '/dashboard/reporter/drafts', label: 'ড্রাফট', icon: ImageIcon, badge: myDraftCount },
      { to: '/dashboard/reporter/published', label: 'প্রকাশিত', icon: Eye },
      { to: '/dashboard/reporter/stats', label: 'আমার পরিসংখ্যান', icon: BarChart3 },
    ];
  }

  // Common items
  const commonItems: NavItem[] = [
    { to: '/dashboard/notifications', label: 'নোটিফিকেশন', icon: Bell, badge: myUnreadNotifications },
    { to: '/dashboard/messages', label: 'বার্তা', icon: Mail, badge: myUnreadMessages },
    { to: '/dashboard/profile', label: 'প্রোফাইল', icon: User },
  ];

  const NavLinkItem = ({ item }: { item: NavItem }) => {
    const isActive = location.pathname === item.to;
    return (
      <Link
        to={item.to}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all group relative ${
          isActive
            ? `bg-gradient-to-r ${roleColor} text-white shadow-lg`
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
        title={!sidebarOpen ? item.label : ''}
      >
        <item.icon size={20} />
        {sidebarOpen && <span className="flex-1">{item.label}</span>}
        {sidebarOpen && item.badge !== undefined && item.badge > 0 && (
          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
            isActive ? 'bg-white/20 text-white' : 'bg-red-500 text-white'
          }`}>
            {item.badge}
          </span>
        )}
        {!sidebarOpen && item.badge !== undefined && item.badge > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" style={{ fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif" }}>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 h-screen bg-white border-r border-gray-200 z-50 flex flex-col
        transition-all duration-300
        ${sidebarOpen ? 'w-64' : 'w-20'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {/* Logo / Header */}
        <div className={`p-4 border-b border-gray-200 bg-gradient-to-br ${roleColor} text-white`}>
          <div className="flex items-center justify-between">
            {sidebarOpen ? (
              <Link to="/" className="flex items-center gap-2 min-w-0">
                <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center font-black text-lg shrink-0">
                  T
                </div>
                <div className="min-w-0">
                  <div className="font-black text-sm truncate">TheDailyBangladesh</div>
                  <div className="text-xs opacity-80 truncate">{roleLabel}</div>
                </div>
              </Link>
            ) : (
              <Link to="/" className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center font-black text-lg mx-auto">
                T
              </Link>
            )}
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 hover:bg-white/20 rounded-lg"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* User Card */}
        {sidebarOpen && (
          <div className="p-4 border-b border-gray-200">
            <Link to="/dashboard/profile" className="flex items-center gap-3 group">
              {currentUser.image ? (
                <img src={currentUser.image} alt={currentUser.name} className="w-10 h-10 rounded-full object-cover border-2 border-gray-200" />
              ) : (
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${roleColor} text-white font-bold flex items-center justify-center text-sm`}>
                  {currentUser.name.charAt(0)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm text-gray-900 truncate group-hover:text-purple-600">{currentUser.name}</div>
                <div className="text-xs text-gray-500 truncate">@{currentUser.username}</div>
              </div>
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(item => <NavLinkItem key={item.to} item={item} />)}

          {sidebarOpen && (
            <div className="pt-4 mt-4 border-t border-gray-200">
              <div className="px-4 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider">সাধারণ</div>
            </div>
          )}
          {!sidebarOpen && <div className="my-3 border-t border-gray-200" />}
          {commonItems.map(item => <NavLinkItem key={item.to} item={item} />)}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-gray-200 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-all"
            title={!sidebarOpen ? 'ওয়েবসাইট দেখুন' : ''}
          >
            <Home size={20} />
            {sidebarOpen && <span>ওয়েবসাইট দেখুন</span>}
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
            title={!sidebarOpen ? 'লগআউট' : ''}
          >
            <LogOut size={20} />
            {sidebarOpen && <span>লগআউট</span>}
          </button>

          {/* Collapse toggle (desktop) */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden md:flex w-full items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs text-gray-500 hover:bg-gray-100 transition-all border border-gray-200 mt-2"
          >
            {sidebarOpen ? <><ChevronLeft size={14} /> সংকুচিত করুন</> : <ChevronRight size={14} />}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between px-4 md:px-6 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              >
                <Menu size={20} />
              </button>
              <div className="hidden md:block">
                <div className="text-xs text-gray-500">{roleLabel}</div>
                <div className="font-bold text-gray-900">
                  স্বাগতম, {currentUser.name.split(' ')[0]}! 👋
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Quick search */}
              <div className="hidden lg:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="খুঁজুন..."
                  className="pl-9 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white w-56"
                />
              </div>

              {/* Notification */}
              <Link
                to="/dashboard/notifications"
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="নোটিফিকেশন"
              >
                <Bell size={20} className="text-gray-600" />
                {myUnreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {myUnreadNotifications}
                  </span>
                )}
              </Link>

              {/* Messages */}
              <Link
                to="/dashboard/messages"
                className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="বার্তা"
              >
                <Mail size={20} className="text-gray-600" />
                {myUnreadMessages > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {myUnreadMessages}
                  </span>
                )}
              </Link>

              {/* Avatar */}
              <Link to="/dashboard/profile" className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded-lg">
                {currentUser.image ? (
                  <img src={currentUser.image} alt={currentUser.name} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleColor} text-white font-bold flex items-center justify-center text-xs`}>
                    {currentUser.name.charAt(0)}
                  </div>
                )}
              </Link>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

// Re-export some icons used elsewhere via this layout
export { Shield, Megaphone };
