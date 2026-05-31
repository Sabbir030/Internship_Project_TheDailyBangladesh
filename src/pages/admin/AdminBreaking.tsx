import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Flame, ToggleLeft, ToggleRight, Search, AlertTriangle } from 'lucide-react';

export function AdminBreaking() {
  const { posts, categories, toggleBreaking } = useStore();
  const [search, setSearch] = useState('');
  const [showOnlyPublished, setShowOnlyPublished] = useState(true);

  const breakingPosts = posts.filter(p => p.is_breaking);
  const candidatePosts = posts
    .filter(p => !showOnlyPublished || p.status === 'published')
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div>
      <PageHeader
        title="ব্রেকিং নিউজ ব্যবস্থাপনা"
        subtitle={`${breakingPosts.length} টি সক্রিয় ব্রেকিং নিউজ`}
        icon={<Flame size={28} />}
        gradient="from-red-600 to-pink-700"
      />

      {/* Active Breaking */}
      {breakingPosts.length > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-6 text-white shadow-lg mb-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="animate-pulse" />
            বর্তমান ব্রেকিং নিউজ
          </h3>
          <div className="space-y-2">
            {breakingPosts.map(p => (
              <div key={p.id} className="flex items-center gap-3 bg-white/10 backdrop-blur p-3 rounded-xl">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse shrink-0" />
                <div className="flex-1 min-w-0">
                  <Link to={`/article/${p.id}`} className="font-semibold text-sm truncate block hover:underline">{p.title}</Link>
                  <div className="text-xs text-white/70">{categories.find(c => c.id === p.category_id)?.category_name}</div>
                </div>
                <button onClick={() => toggleBreaking(p.id)} className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-bold">
                  সরান
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="সংবাদ খুঁজুন..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:bg-white"
            />
          </div>
          <label className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-xl cursor-pointer">
            <input type="checkbox" checked={showOnlyPublished} onChange={e => setShowOnlyPublished(e.target.checked)} className="w-4 h-4 accent-red-600" />
            <span className="text-sm font-semibold text-gray-700">শুধু প্রকাশিত</span>
          </label>
        </div>
      </div>

      {/* All Posts */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">সংবাদসমূহ</h3>
          <p className="text-xs text-gray-500 mt-1">টগল করে ব্রেকিং নিউজ চিহ্নিত করুন</p>
        </div>
        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
          {candidatePosts.map(post => {
            const cat = categories.find(c => c.id === post.category_id);
            return (
              <div key={post.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                      post.status === 'published' ? 'bg-green-100 text-green-700' :
                      post.status === 'draft' ? 'bg-gray-100 text-gray-600' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {post.status === 'published' ? 'প্রকাশিত' : post.status === 'draft' ? 'ড্রাফট' : 'পেন্ডিং'}
                    </span>
                    <span className="text-xs text-gray-400">{cat?.category_name}</span>
                  </div>
                  <h4 className="font-semibold text-sm text-gray-900 line-clamp-1">{post.title}</h4>
                </div>
                <button
                  onClick={() => toggleBreaking(post.id)}
                  className={`p-2.5 rounded-xl transition-all ${
                    post.is_breaking ? 'bg-red-100 text-red-600 shadow-md' : 'bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  {post.is_breaking ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
