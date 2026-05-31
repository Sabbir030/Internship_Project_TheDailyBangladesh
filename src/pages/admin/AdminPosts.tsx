import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { FileText, Eye, Trash2, Flame, Star, Search, Filter } from 'lucide-react';
import type { PostStatus } from '../../types';

export function AdminPosts() {
  const { posts, categories, users, deletePost, toggleBreaking, toggleFeatured } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = posts
    .filter(p => statusFilter === 'all' || p.status === statusFilter)
    .filter(p => categoryFilter === 'all' || p.category_id === categoryFilter)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const statusBadge = (s: PostStatus) => {
    const map = {
      published: 'bg-green-100 text-green-700',
      draft: 'bg-gray-100 text-gray-600',
      pending: 'bg-yellow-100 text-yellow-700',
      rejected: 'bg-red-100 text-red-700',
    };
    const label = { published: '✅ প্রকাশিত', draft: '📝 ড্রাফট', pending: '⏳ পেন্ডিং', rejected: '❌ প্রত্যাখ্যাত' };
    return <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${map[s]}`}>{label[s]}</span>;
  };

  return (
    <div>
      <PageHeader
        title="সকল সংবাদ ব্যবস্থাপনা"
        subtitle={`মোট ${posts.length} টি সংবাদ`}
        icon={<FileText size={28} />}
        gradient="from-orange-600 to-red-700"
      />

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="সংবাদ খুঁজুন..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value as 'all' | PostStatus)} className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="all">সব স্ট্যাটাস</option>
            <option value="published">প্রকাশিত</option>
            <option value="draft">ড্রাফট</option>
            <option value="pending">পেন্ডিং</option>
            <option value="rejected">প্রত্যাখ্যাত</option>
          </select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
            <option value="all">সব বিভাগ</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {filtered.map(post => {
            const cat = categories.find(c => c.id === post.category_id);
            const author = users.find(u => u.id === post.author_id);
            return (
              <div key={post.id} className="p-5 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {statusBadge(post.status)}
                      <span className="px-2.5 py-1 text-xs font-bold rounded-full" style={{ backgroundColor: (cat?.color || '#9333ea') + '20', color: cat?.color || '#9333ea' }}>
                        {cat?.category_name}
                      </span>
                      {post.is_breaking && <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full animate-pulse">🔥 ব্রেকিং</span>}
                      {post.is_featured && <span className="px-2.5 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">⭐ ফিচার্ড</span>}
                    </div>
                    <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{post.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-2">{post.content}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span>👤 {author?.name}</span>
                      <span>📅 {new Date(post.created_at).toLocaleDateString('bn-BD')}</span>
                      <span className="flex items-center gap-1"><Eye size={11} /> {(post.views || 0).toLocaleString('bn-BD')} ভিউ</span>
                    </div>
                  </div>
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button onClick={() => toggleBreaking(post.id)} className={`p-2.5 rounded-lg ${post.is_breaking ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-600'}`} title="ব্রেকিং">
                      <Flame size={16} />
                    </button>
                    <button onClick={() => toggleFeatured(post.id)} className={`p-2.5 rounded-lg ${post.is_featured ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-400 hover:bg-yellow-50 hover:text-yellow-600'}`} title="ফিচার্ড">
                      <Star size={16} />
                    </button>
                    <Link to={`/article/${post.id}`} className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="দেখুন">
                      <Eye size={16} />
                    </Link>
                    <button onClick={() => { if (confirm('মুছে ফেলবেন?')) deletePost(post.id); }} className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="মুছুন">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Filter size={48} className="mx-auto mb-3 opacity-50" />
              <p>কোনো সংবাদ পাওয়া যায়নি</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
