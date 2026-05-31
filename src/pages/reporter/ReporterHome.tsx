import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader, StatCard } from '../../components/PageHeader';
import { PenSquare, FileText, CheckCircle, Clock, Eye, TrendingUp, Award, MessageCircle, ChevronRight, AlertCircle } from 'lucide-react';

export function ReporterHome() {
  const { currentUser, posts, categories, comments } = useStore();

  if (!currentUser) return null;

  const myPosts = posts.filter(p => p.author_id === currentUser.id);
  const myDrafts = myPosts.filter(p => p.status === 'draft');
  const myPending = myPosts.filter(p => p.status === 'pending');
  const myPublished = myPosts.filter(p => p.status === 'published');
  const myRejected = myPosts.filter(p => p.status === 'rejected');
  const myTotalViews = myPosts.reduce((s, p) => s + (p.views || 0), 0);
  const myComments = comments.filter(c => myPosts.some(p => p.id === c.post_id));

  const recentPosts = [...myPosts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);
  const topPosts = [...myPublished].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  const statusBadge = (s: string) => {
    const map: Record<string, string> = {
      published: 'bg-green-100 text-green-700',
      draft: 'bg-gray-100 text-gray-600',
      pending: 'bg-yellow-100 text-yellow-700',
      rejected: 'bg-red-100 text-red-700',
    };
    const label: Record<string, string> = {
      published: '✅ প্রকাশিত', draft: '📝 ড্রাফট', pending: '⏳ পেন্ডিং', rejected: '❌ প্রত্যাখ্যাত',
    };
    return <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${map[s]}`}>{label[s]}</span>;
  };

  return (
    <div>
      <PageHeader
        title={`স্বাগতম, ${currentUser.name}!`}
        subtitle="আপনার সাংবাদিকতা ড্যাশবোর্ড"
        icon={<PenSquare size={28} />}
        gradient="from-green-600 to-emerald-700"
        actions={
          <Link to="/dashboard/reporter/new" className="px-5 py-2.5 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 flex items-center gap-2 shadow-md">
            <PenSquare size={18} /> নতুন সংবাদ লিখুন
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="মোট সংবাদ" value={myPosts.length} icon={<FileText size={24} className="text-green-600" />} color="bg-green-100" />
        <StatCard label="মোট ভিউ" value={myTotalViews.toLocaleString('bn-BD')} icon={<Eye size={24} className="text-blue-600" />} color="bg-blue-100" trend={{ value: 15, up: true }} />
        <StatCard label="প্রকাশিত" value={myPublished.length} icon={<CheckCircle size={24} className="text-emerald-600" />} color="bg-emerald-100" />
        <StatCard label="মন্তব্য পেয়েছেন" value={myComments.length} icon={<MessageCircle size={24} className="text-orange-600" />} color="bg-orange-100" />
      </div>

      {/* Status Quick Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Link to="/dashboard/reporter/drafts" className="bg-gradient-to-br from-gray-700 to-gray-900 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <FileText size={24} className="mb-2" />
          <div className="text-2xl font-black">{myDrafts.length}</div>
          <div className="text-sm opacity-90">ড্রাফট</div>
        </Link>
        <Link to="/dashboard/reporter/posts" className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <Clock size={24} className="mb-2" />
          <div className="text-2xl font-black">{myPending.length}</div>
          <div className="text-sm opacity-90">পেন্ডিং</div>
        </Link>
        <Link to="/dashboard/reporter/published" className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <CheckCircle size={24} className="mb-2" />
          <div className="text-2xl font-black">{myPublished.length}</div>
          <div className="text-sm opacity-90">প্রকাশিত</div>
        </Link>
        <Link to="/dashboard/reporter/posts" className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <AlertCircle size={24} className="mb-2" />
          <div className="text-2xl font-black">{myRejected.length}</div>
          <div className="text-sm opacity-90">প্রত্যাখ্যাত</div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Recent Posts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Clock size={20} className="text-blue-500" />
              সাম্প্রতিক সংবাদ
            </h3>
            <Link to="/dashboard/reporter/posts" className="text-xs text-green-600 hover:underline flex items-center gap-1">
              সব দেখুন <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentPosts.map(post => (
              <div key={post.id} className="p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  {statusBadge(post.status)}
                  <span className="text-xs text-gray-500">{categories.find(c => c.id === post.category_id)?.category_name}</span>
                </div>
                <div className="font-semibold text-sm text-gray-900 line-clamp-1">{post.title}</div>
                <div className="text-xs text-gray-400 mt-1 flex items-center gap-3">
                  <span>📅 {new Date(post.created_at).toLocaleDateString('bn-BD')}</span>
                  {post.status === 'published' && <span className="flex items-center gap-1"><Eye size={10} /> {(post.views || 0).toLocaleString('bn-BD')}</span>}
                </div>
              </div>
            ))}
            {recentPosts.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <PenSquare size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">এখনো কোনো সংবাদ লেখা হয়নি</p>
                <Link to="/dashboard/reporter/new" className="text-green-600 text-sm font-semibold hover:underline mt-2 inline-block">প্রথম সংবাদ লিখুন →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Top Performing */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-green-500" />
            জনপ্রিয় সংবাদ
          </h3>
          <div className="space-y-3">
            {topPosts.map((p, i) => (
              <Link key={p.id} to={`/article/${p.id}`} className="flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl">
                <div className={`w-8 h-8 rounded-lg font-black flex items-center justify-center text-white text-sm ${
                  i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-orange-500' : 'bg-gray-300'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 line-clamp-2">{p.title}</div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Eye size={10} /> {(p.views || 0).toLocaleString('bn-BD')} ভিউ
                  </div>
                </div>
              </Link>
            ))}
            {topPosts.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Award size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">কোনো প্রকাশিত সংবাদ নেই</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievement */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <Award size={48} />
          <div>
            <div className="font-bold text-xl">আপনার অর্জন</div>
            <div className="text-sm opacity-90">আপনি এ পর্যন্ত {myPublished.length} টি সংবাদ প্রকাশ করেছেন এবং {myTotalViews.toLocaleString('bn-BD')} ভিউ অর্জন করেছেন। চালিয়ে যান! 🎉</div>
          </div>
        </div>
      </div>
    </div>
  );
}
