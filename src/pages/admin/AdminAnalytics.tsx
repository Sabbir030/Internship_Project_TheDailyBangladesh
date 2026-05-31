import { useStore } from '../../store';
import { PageHeader, StatCard } from '../../components/PageHeader';
import { BarChart3, TrendingUp, Eye, FileText, Users, MessageCircle, Award } from 'lucide-react';

export function AdminAnalytics() {
  const { posts, users, comments, categories } = useStore();

  const publishedPosts = posts.filter(p => p.status === 'published');
  const totalViews = posts.reduce((s, p) => s + (p.views || 0), 0);
  const avgViews = publishedPosts.length > 0 ? Math.round(totalViews / publishedPosts.length) : 0;

  // Posts by month (last 6 months simulation)
  const monthlyData = [
    { month: 'আগস্ট', posts: 12, views: 4200 },
    { month: 'সেপ্টেম্বর', posts: 18, views: 6800 },
    { month: 'অক্টোবর', posts: 25, views: 9500 },
    { month: 'নভেম্বর', posts: 22, views: 11200 },
    { month: 'ডিসেম্বর', posts: 30, views: 14500 },
    { month: 'জানুয়ারি', posts: posts.length, views: totalViews },
  ];

  const maxViews = Math.max(...monthlyData.map(m => m.views));

  // Category performance
  const categoryPerf = categories.map(cat => {
    const catPosts = posts.filter(p => p.category_id === cat.id);
    const catViews = catPosts.reduce((s, p) => s + (p.views || 0), 0);
    return { ...cat, posts: catPosts.length, views: catViews };
  }).sort((a, b) => b.views - a.views);

  const maxCatViews = Math.max(...categoryPerf.map(c => c.views), 1);

  // Reporter stats
  const reporters = users.filter(u => u.role === 'reporter').map(r => {
    const rPosts = posts.filter(p => p.author_id === r.id);
    const rViews = rPosts.reduce((s, p) => s + (p.views || 0), 0);
    return {
      ...r,
      total: rPosts.length,
      published: rPosts.filter(p => p.status === 'published').length,
      views: rViews,
    };
  }).sort((a, b) => b.views - a.views);

  return (
    <div>
      <PageHeader
        title="সাইট অ্যানালিটিক্স"
        subtitle="বিস্তারিত পরিসংখ্যান ও পারফরম্যান্স রিপোর্ট"
        icon={<BarChart3 size={28} />}
        gradient="from-cyan-600 to-blue-700"
      />

      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="মোট ভিউ" value={totalViews.toLocaleString('bn-BD')} icon={<Eye size={24} className="text-blue-600" />} color="bg-blue-100" trend={{ value: 23, up: true }} />
        <StatCard label="গড় ভিউ/পোস্ট" value={avgViews.toLocaleString('bn-BD')} icon={<TrendingUp size={24} className="text-green-600" />} color="bg-green-100" trend={{ value: 8, up: true }} />
        <StatCard label="প্রকাশিত পোস্ট" value={publishedPosts.length} icon={<FileText size={24} className="text-purple-600" />} color="bg-purple-100" />
        <StatCard label="সক্রিয় সদস্য" value={users.filter(u => u.status !== 'suspended').length} icon={<Users size={24} className="text-orange-600" />} color="bg-orange-100" />
      </div>

      {/* Monthly Chart */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
          <BarChart3 size={20} className="text-blue-500" />
          মাসিক ভিউ ট্রেন্ড
        </h3>
        <div className="space-y-4">
          {monthlyData.map((m, i) => (
            <div key={i}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">{m.month}</span>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{m.posts} পোস্ট</span>
                  <span className="font-bold text-gray-900">{m.views.toLocaleString('bn-BD')} ভিউ</span>
                </div>
              </div>
              <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg transition-all flex items-center justify-end pr-3"
                  style={{ width: `${(m.views / maxViews) * 100}%` }}
                >
                  {m.views / maxViews > 0.3 && (
                    <span className="text-xs font-bold text-white">{m.views.toLocaleString('bn-BD')}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Category Performance */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 বিভাগ পারফরম্যান্স</h3>
          <div className="space-y-4">
            {categoryPerf.map(cat => (
              <div key={cat.id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-bold text-gray-700">{cat.category_name}</span>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{cat.posts} পোস্ট</span>
                    <span className="font-bold text-gray-900">{cat.views.toLocaleString('bn-BD')} ভিউ</span>
                  </div>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(cat.views / maxCatViews) * 100}%`, backgroundColor: cat.color || '#9333ea' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reporter Leaderboard */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Award size={20} className="text-yellow-500" />
            প্রতিবেদক লিডারবোর্ড
          </h3>
          <div className="space-y-3">
            {reporters.slice(0, 10).map((r, i) => (
              <div key={r.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className={`w-10 h-10 rounded-xl font-black flex items-center justify-center text-white ${
                  i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' :
                  i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500' :
                  i === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                  'bg-gradient-to-br from-gray-200 to-gray-400'
                }`}>
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-gray-900 truncate">{r.name}</div>
                  <div className="text-xs text-gray-500">{r.published} প্রকাশিত · {r.total} মোট</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-gray-900">{r.views.toLocaleString('bn-BD')}</div>
                  <div className="text-xs text-gray-400">ভিউ</div>
                </div>
              </div>
            ))}
            {reporters.length === 0 && <p className="text-sm text-gray-400 text-center py-4">কোনো প্রতিবেদক নেই</p>}
          </div>
        </div>
      </div>

      {/* Engagement Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl p-6 text-white">
          <MessageCircle size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{comments.length}</div>
          <div className="text-sm opacity-90 mt-1">মোট মন্তব্য</div>
          <div className="text-xs opacity-70 mt-2">
            গড়: {publishedPosts.length > 0 ? (comments.length / publishedPosts.length).toFixed(1) : 0} মন্তব্য/পোস্ট
          </div>
        </div>
        <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl p-6 text-white">
          <Eye size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{Math.round(totalViews / Math.max(users.length, 1))}</div>
          <div className="text-sm opacity-90 mt-1">গড় ভিউ/ব্যবহারকারী</div>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
          <TrendingUp size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{publishedPosts.length > 0 ? Math.round((publishedPosts.length / posts.length) * 100) : 0}%</div>
          <div className="text-sm opacity-90 mt-1">প্রকাশের হার</div>
        </div>
      </div>
    </div>
  );
}
