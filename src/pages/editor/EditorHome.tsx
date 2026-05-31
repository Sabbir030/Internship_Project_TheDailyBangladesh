import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader, StatCard } from '../../components/PageHeader';
import { Shield, FileText, CheckCircle, Clock, Eye, Flame, Calendar, MessageCircle, ChevronRight, Award } from 'lucide-react';

export function EditorHome() {
  const { currentUser, posts, users, categories, comments } = useStore();

  if (!currentUser) return null;

  const myPublished = posts.filter(p => p.editor_id === currentUser.id && p.status === 'published');
  const pendingPosts = posts.filter(p => p.status === 'draft' || p.status === 'pending');
  const todayPublished = posts.filter(p => p.status === 'published' && p.published_at && new Date(p.published_at).toDateString() === new Date().toDateString());
  const breakingPosts = posts.filter(p => p.is_breaking);

  // Recent submissions
  const recentSubmissions = pendingPosts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5);

  // Top performing posts edited by me
  const myTopPosts = myPublished.sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5);

  return (
    <div>
      <PageHeader
        title="সম্পাদনা কেন্দ্র"
        subtitle="সংবাদ পর্যালোচনা ও প্রকাশনা ব্যবস্থাপনা"
        icon={<Shield size={28} />}
        gradient="from-blue-600 to-indigo-700"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="পেন্ডিং রিভিউ" value={pendingPosts.length} icon={<Clock size={24} className="text-yellow-600" />} color="bg-yellow-100" />
        <StatCard label="আজ প্রকাশিত" value={todayPublished.length} icon={<CheckCircle size={24} className="text-green-600" />} color="bg-green-100" />
        <StatCard label="আমার প্রকাশনা" value={myPublished.length} icon={<FileText size={24} className="text-blue-600" />} color="bg-blue-100" />
        <StatCard label="ব্রেকিং নিউজ" value={breakingPosts.length} icon={<Flame size={24} className="text-red-600" />} color="bg-red-100" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Link to="/dashboard/editor/posts" className="bg-gradient-to-br from-blue-500 to-blue-700 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <FileText size={28} className="mb-3" />
          <div className="font-bold">পর্যালোচনা সংবাদ</div>
          <div className="text-xs opacity-80 mt-1">{pendingPosts.length} টি অপেক্ষমান</div>
        </Link>
        <Link to="/dashboard/editor/breaking" className="bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <Flame size={28} className="mb-3" />
          <div className="font-bold">ব্রেকিং সেট</div>
          <div className="text-xs opacity-80 mt-1">{breakingPosts.length} টি সক্রিয়</div>
        </Link>
        <Link to="/dashboard/editor/comments" className="bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <MessageCircle size={28} className="mb-3" />
          <div className="font-bold">মন্তব্য মডারেশন</div>
          <div className="text-xs opacity-80 mt-1">{comments.length} টি মন্তব্য</div>
        </Link>
        <Link to="/dashboard/editor/calendar" className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-5 hover:shadow-lg transition-all">
          <Calendar size={28} className="mb-3" />
          <div className="font-bold">ক্যালেন্ডার</div>
          <div className="text-xs opacity-80 mt-1">প্রকাশনা সূচী</div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Reviews */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Clock size={20} className="text-yellow-500" />
              জরুরি পর্যালোচনা
            </h3>
            <Link to="/dashboard/editor/posts" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              সব দেখুন <ChevronRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentSubmissions.map(post => {
              const author = users.find(u => u.id === post.author_id);
              const cat = categories.find(c => c.id === post.category_id);
              return (
                <div key={post.id} className="p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${post.status === 'draft' ? 'bg-gray-200 text-gray-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {post.status === 'draft' ? '📝 ড্রাফট' : '⏳ পেন্ডিং'}
                    </span>
                    <span className="text-xs text-gray-500">{cat?.category_name}</span>
                  </div>
                  <Link to="/dashboard/editor/posts" className="font-semibold text-sm text-gray-900 hover:text-blue-600 line-clamp-1">{post.title}</Link>
                  <div className="text-xs text-gray-500 mt-1">👤 {author?.name} · {new Date(post.created_at).toLocaleDateString('bn-BD')}</div>
                </div>
              );
            })}
            {recentSubmissions.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <CheckCircle size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">সব পর্যালোচনা সম্পন্ন!</p>
              </div>
            )}
          </div>
        </div>

        {/* My Top Posts */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Award size={20} className="text-yellow-500" />
              আমার শীর্ষ প্রকাশনা
            </h3>
          </div>
          <div className="space-y-3">
            {myTopPosts.map((p, i) => (
              <Link key={p.id} to={`/article/${p.id}`} className="flex items-start gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl">
                <div className="text-2xl font-black text-gray-300 w-6">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 line-clamp-2">{p.title}</div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                    <span className="flex items-center gap-1"><Eye size={10} /> {(p.views || 0).toLocaleString('bn-BD')}</span>
                  </div>
                </div>
              </Link>
            ))}
            {myTopPosts.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <FileText size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">কোনো প্রকাশনা নেই</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
