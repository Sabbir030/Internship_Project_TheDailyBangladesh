import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader, StatCard } from '../../components/PageHeader';
import {
  Shield, Users, FileText, FolderOpen, Eye, MessageCircle, Flame,
  TrendingUp, Activity, ChevronRight, Clock, Award, Zap
} from 'lucide-react';

export function AdminHome() {
  const { users, posts, categories, comments, activityLogs } = useStore();

  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
  const publishedPosts = posts.filter(p => p.status === 'published');
  const pendingPosts = posts.filter(p => p.status !== 'published');
  const breakingPosts = posts.filter(p => p.is_breaking);

  // Top reporters
  const reporterStats = users
    .filter(u => u.role === 'reporter')
    .map(r => ({
      ...r,
      postCount: posts.filter(p => p.author_id === r.id).length,
      publishedCount: posts.filter(p => p.author_id === r.id && p.status === 'published').length,
      totalViews: posts.filter(p => p.author_id === r.id).reduce((s, p) => s + (p.views || 0), 0),
    }))
    .sort((a, b) => b.publishedCount - a.publishedCount)
    .slice(0, 5);

  // Top posts
  const topPosts = [...publishedPosts].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  // Recent activity
  const recentActivity = [...activityLogs].slice(0, 6);

  // Category distribution
  const categoryStats = categories.map(cat => ({
    ...cat,
    count: posts.filter(p => p.category_id === cat.id).length,
  })).sort((a, b) => b.count - a.count);

  const maxCatCount = Math.max(...categoryStats.map(c => c.count), 1);

  return (
    <div>
      <PageHeader
        title="অ্যাডমিন কন্ট্রোল প্যানেল"
        subtitle="সম্পূর্ণ সিস্টেম পর্যবেক্ষণ ও পরিচালনা"
        icon={<Shield size={28} />}
        gradient="from-purple-600 to-indigo-800"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="মোট ব্যবহারকারী" value={users.length} icon={<Users size={24} className="text-blue-600" />} color="bg-blue-100" trend={{ value: 12, up: true }} />
        <StatCard label="মোট সংবাদ" value={posts.length} icon={<FileText size={24} className="text-purple-600" />} color="bg-purple-100" subtitle={`${publishedPosts.length} প্রকাশিত`} />
        <StatCard label="মোট ভিউ" value={totalViews.toLocaleString('bn-BD')} icon={<Eye size={24} className="text-green-600" />} color="bg-green-100" trend={{ value: 8, up: true }} />
        <StatCard label="মন্তব্য" value={comments.length} icon={<MessageCircle size={24} className="text-orange-600" />} color="bg-orange-100" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Zap size={16} className="text-yellow-500" />
          দ্রুত অ্যাকশন
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/dashboard/admin/users" className="p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors group">
            <Users size={24} className="text-blue-600 mb-2" />
            <div className="text-sm font-semibold text-gray-900">ব্যবহারকারী যোগ</div>
          </Link>
          <Link to="/dashboard/admin/categories" className="p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors">
            <FolderOpen size={24} className="text-green-600 mb-2" />
            <div className="text-sm font-semibold text-gray-900">নতুন বিভাগ</div>
          </Link>
          <Link to="/dashboard/admin/breaking" className="p-4 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
            <Flame size={24} className="text-red-600 mb-2" />
            <div className="text-sm font-semibold text-gray-900">ব্রেকিং সেট</div>
          </Link>
          <Link to="/dashboard/admin/settings" className="p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors">
            <Shield size={24} className="text-purple-600 mb-2" />
            <div className="text-sm font-semibold text-gray-900">সাইট সেটিংস</div>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Reporters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Award size={20} className="text-yellow-500" />
              শীর্ষ প্রতিবেদক
            </h3>
            <Link to="/dashboard/admin/users" className="text-xs text-purple-600 hover:underline">সব দেখুন</Link>
          </div>
          <div className="space-y-3">
            {reporterStats.map((r, i) => (
              <div key={r.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className={`w-8 h-8 rounded-full font-bold text-white flex items-center justify-center text-sm ${
                  i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-orange-500' : 'bg-gray-300'
                }`}>
                  {i + 1}
                </div>
                {r.image ? (
                  <img src={r.image} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold">
                    {r.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-gray-900 truncate">{r.name}</div>
                  <div className="text-xs text-gray-500">{r.publishedCount} প্রকাশিত · {r.totalViews.toLocaleString('bn-BD')} ভিউ</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-gray-900">{r.postCount}</div>
                  <div className="text-xs text-gray-400">পোস্ট</div>
                </div>
              </div>
            ))}
            {reporterStats.length === 0 && <p className="text-sm text-gray-400 text-center py-4">কোনো প্রতিবেদক নেই</p>}
          </div>
        </div>

        {/* Top Posts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-green-500" />
              জনপ্রিয় সংবাদ
            </h3>
            <Link to="/dashboard/admin/posts" className="text-xs text-purple-600 hover:underline">সব দেখুন</Link>
          </div>
          <div className="space-y-3">
            {topPosts.map((p, i) => (
              <Link key={p.id} to={`/article/${p.id}`} className="flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors">
                <div className="text-2xl font-black text-gray-300 w-6">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-gray-900 line-clamp-2 mb-1">{p.title}</div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Eye size={12} /> {(p.views || 0).toLocaleString('bn-BD')}</span>
                    <span>{categories.find(c => c.id === p.category_id)?.category_name}</span>
                  </div>
                </div>
              </Link>
            ))}
            {topPosts.length === 0 && <p className="text-sm text-gray-400 text-center py-4">কোনো সংবাদ নেই</p>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FolderOpen size={20} className="text-purple-500" />
            বিভাগ অনুযায়ী সংবাদ
          </h3>
          <div className="space-y-3">
            {categoryStats.map(cat => (
              <div key={cat.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-gray-700">{cat.category_name}</span>
                  <span className="text-sm font-bold text-gray-900">{cat.count}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${(cat.count / maxCatCount) * 100}%`, backgroundColor: cat.color || '#9333ea' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Activity size={20} className="text-blue-500" />
              সাম্প্রতিক কার্যকলাপ
            </h3>
            <Link to="/dashboard/admin/activity" className="text-xs text-purple-600 hover:underline flex items-center gap-1">
              সব দেখুন <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.map(log => {
              const user = users.find(u => u.id === log.user_id);
              return (
                <div key={log.id} className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                    {user?.name.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-gray-900">
                      <span className="font-bold">{user?.name || 'অজানা'}</span> · {log.details}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock size={10} />
                      {new Date(log.created_at).toLocaleString('bn-BD')}
                    </div>
                  </div>
                </div>
              );
            })}
            {recentActivity.length === 0 && <p className="text-sm text-gray-400 text-center py-4">কোনো কার্যকলাপ নেই</p>}
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-5 text-white">
          <div className="text-3xl font-black">{pendingPosts.length}</div>
          <div className="text-sm opacity-90">পেন্ডিং রিভিউ</div>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-5 text-white">
          <div className="text-3xl font-black">{breakingPosts.length}</div>
          <div className="text-sm opacity-90">ব্রেকিং নিউজ</div>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white">
          <div className="text-3xl font-black">{categories.length}</div>
          <div className="text-sm opacity-90">বিভাগ</div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-5 text-white">
          <div className="text-3xl font-black">{users.filter(u => u.status !== 'suspended').length}</div>
          <div className="text-sm opacity-90">সক্রিয় ব্যবহারকারী</div>
        </div>
      </div>
    </div>
  );
}
