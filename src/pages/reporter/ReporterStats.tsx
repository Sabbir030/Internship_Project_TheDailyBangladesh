import { useStore } from '../../store';
import { PageHeader, StatCard } from '../../components/PageHeader';
import { BarChart3, Eye, FileText, MessageCircle, TrendingUp, Award, Calendar } from 'lucide-react';

export function ReporterStats() {
  const { currentUser, posts, comments, categories } = useStore();

  if (!currentUser) return null;

  const myPosts = posts.filter(p => p.author_id === currentUser.id);
  const myPublished = myPosts.filter(p => p.status === 'published');
  const totalViews = myPosts.reduce((s, p) => s + (p.views || 0), 0);
  const myComments = comments.filter(c => myPosts.some(p => p.id === c.post_id));

  const avgViews = myPublished.length > 0 ? Math.round(totalViews / myPublished.length) : 0;
  const successRate = myPosts.length > 0 ? Math.round((myPublished.length / myPosts.length) * 100) : 0;

  // Category breakdown
  const categoryStats = categories.map(cat => ({
    ...cat,
    count: myPosts.filter(p => p.category_id === cat.id).length,
    views: myPosts.filter(p => p.category_id === cat.id).reduce((s, p) => s + (p.views || 0), 0),
  })).filter(c => c.count > 0).sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...categoryStats.map(c => c.count), 1);

  // Top posts
  const topPosts = [...myPublished].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  return (
    <div>
      <PageHeader
        title="আমার পরিসংখ্যান"
        subtitle="আপনার সাংবাদিকতার বিস্তারিত পারফরম্যান্স"
        icon={<BarChart3 size={28} />}
        gradient="from-emerald-600 to-green-700"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="মোট সংবাদ" value={myPosts.length} icon={<FileText size={24} className="text-blue-600" />} color="bg-blue-100" />
        <StatCard label="মোট ভিউ" value={totalViews.toLocaleString('bn-BD')} icon={<Eye size={24} className="text-green-600" />} color="bg-green-100" trend={{ value: 12, up: true }} />
        <StatCard label="গড় ভিউ" value={avgViews.toLocaleString('bn-BD')} icon={<TrendingUp size={24} className="text-purple-600" />} color="bg-purple-100" />
        <StatCard label="সাফল্যের হার" value={`${successRate}%`} icon={<Award size={24} className="text-orange-600" />} color="bg-orange-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Category Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📊 বিভাগ অনুযায়ী সংবাদ</h3>
          <div className="space-y-4">
            {categoryStats.map(cat => (
              <div key={cat.id}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">{cat.category_name}</span>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{cat.count} পোস্ট</span>
                    <span className="font-bold text-gray-900">{cat.views.toLocaleString('bn-BD')} ভিউ</span>
                  </div>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(cat.count / maxCount) * 100}%`, backgroundColor: cat.color || '#9333ea' }} />
                </div>
              </div>
            ))}
            {categoryStats.length === 0 && <p className="text-sm text-gray-400 text-center py-4">কোনো ডেটা নেই</p>}
          </div>
        </div>

        {/* Top Posts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Award size={20} className="text-yellow-500" /> শীর্ষ পারফর্মিং
          </h3>
          <div className="space-y-3">
            {topPosts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="text-2xl font-black text-gray-300 w-8">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 line-clamp-1">{p.title}</div>
                  <div className="text-xs text-gray-500 mt-1">{categories.find(c => c.id === p.category_id)?.category_name}</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-gray-900">{(p.views || 0).toLocaleString('bn-BD')}</div>
                  <div className="text-xs text-gray-400">ভিউ</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Engagement */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl p-6 text-white">
          <MessageCircle size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{myComments.length}</div>
          <div className="text-sm opacity-90 mt-1">মোট মন্তব্য পেয়েছেন</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white">
          <Calendar size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{currentUser.joined_at ? Math.floor((Date.now() - new Date(currentUser.joined_at).getTime()) / (1000 * 60 * 60 * 24)) : 0}</div>
          <div className="text-sm opacity-90 mt-1">দিন ধরে সক্রিয়</div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white">
          <TrendingUp size={32} className="mb-3 opacity-80" />
          <div className="text-3xl font-black">{myPosts.length > 0 ? Math.round((myComments.length / myPosts.length) * 10) / 10 : 0}</div>
          <div className="text-sm opacity-90 mt-1">গড় মন্তব্য/পোস্ট</div>
        </div>
      </div>
    </div>
  );
}
