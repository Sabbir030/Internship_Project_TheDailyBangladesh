import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { FileText, Eye, Trash2, Search, AlertTriangle, Edit3, X, Save } from 'lucide-react';
import type { PostStatus, NewsPost } from '../../types';

interface ReporterPostsProps {
  filter?: PostStatus;
  title?: string;
  subtitle?: string;
}

export function ReporterPosts({ filter: defaultFilter, title, subtitle }: ReporterPostsProps = {}) {
  const { currentUser, posts, categories, deletePost, updatePost } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>(defaultFilter || 'all');
  const [editingPost, setEditingPost] = useState<NewsPost | null>(null);
  const [editForm, setEditForm] = useState({ title: '', content: '' });

  if (!currentUser) return null;

  const myPosts = posts
    .filter(p => p.author_id === currentUser.id)
    .filter(p => statusFilter === 'all' || p.status === statusFilter)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const startEdit = (post: NewsPost) => {
    setEditingPost(post);
    setEditForm({ title: post.title, content: post.content });
  };

  const saveEdit = () => {
    if (!editingPost) return;
    updatePost(editingPost.id, { ...editForm, status: 'pending' }); // resubmit as pending
    setEditingPost(null);
  };

  const statusBadge = (s: PostStatus) => {
    const map = { published: 'bg-green-100 text-green-700', draft: 'bg-gray-100 text-gray-600', pending: 'bg-yellow-100 text-yellow-700', rejected: 'bg-red-100 text-red-700' };
    const label = { published: '✅ প্রকাশিত', draft: '📝 ড্রাফট', pending: '⏳ পেন্ডিং', rejected: '❌ প্রত্যাখ্যাত' };
    return <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${map[s]}`}>{label[s]}</span>;
  };

  return (
    <div>
      <PageHeader
        title={title || 'আমার সংবাদসমূহ'}
        subtitle={subtitle || `মোট ${myPosts.length} টি সংবাদ`}
        icon={<FileText size={28} />}
        gradient="from-green-600 to-teal-700"
        actions={
          <Link to="/dashboard/reporter/new" className="px-5 py-2.5 bg-white text-green-700 font-bold rounded-xl hover:bg-green-50 flex items-center gap-2 shadow-md">
            নতুন সংবাদ
          </Link>
        }
      />

      {/* Edit Modal */}
      {editingPost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Edit3 size={22} className="text-green-600" /> সংবাদ সম্পাদনা
              </h3>
              <button onClick={() => setEditingPost(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            {editingPost.status === 'rejected' && editingPost.rejection_reason && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
                <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-red-700 mb-1">এডিটরের প্রত্যাখ্যানের কারণ:</div>
                  <div className="text-sm text-red-600">{editingPost.rejection_reason}</div>
                </div>
              </div>
            )}
            <div className="space-y-4">
              <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 font-bold" />
              <textarea value={editForm.content} onChange={e => setEditForm({ ...editForm, content: e.target.value })} rows={12} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none" />
              <div className="flex gap-3">
                <button onClick={saveEdit} className="px-6 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 flex items-center gap-2">
                  <Save size={18} /> সংরক্ষণ ও পুনরায় জমা
                </button>
                <button onClick={() => setEditingPost(null)} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">বাতিল</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {!defaultFilter && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="খুঁজুন..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {(['all', 'draft', 'pending', 'published', 'rejected'] as const).map(f => (
                <button key={f} onClick={() => setStatusFilter(f)} className={`px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap ${statusFilter === f ? 'bg-green-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {f === 'all' ? 'সকল' : f === 'draft' ? 'ড্রাফট' : f === 'pending' ? 'পেন্ডিং' : f === 'published' ? 'প্রকাশিত' : 'প্রত্যাখ্যাত'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Posts */}
      <div className="space-y-3">
        {myPosts.map(post => {
          const cat = categories.find(c => c.id === post.category_id);
          return (
            <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row gap-4">
                {post.image && (
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full sm:w-44 h-28 object-cover rounded-xl border border-gray-200 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {statusBadge(post.status)}
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full" style={{ backgroundColor: (cat?.color || '#9333ea') + '20', color: cat?.color || '#9333ea' }}>
                      {cat?.category_name}
                    </span>
                    {post.is_breaking && <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">🔥 ব্রেকিং</span>}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{post.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-2">{post.content}</p>

                  {post.status === 'rejected' && post.rejection_reason && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-2 mb-2 flex items-start gap-2">
                      <AlertTriangle size={14} className="text-red-600 shrink-0 mt-0.5" />
                      <div className="text-xs text-red-700">প্রত্যাখ্যানের কারণ: {post.rejection_reason}</div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    <span>📅 {new Date(post.created_at).toLocaleDateString('bn-BD')}</span>
                    {post.status === 'published' && (
                      <span className="flex items-center gap-1"><Eye size={11} /> {(post.views || 0).toLocaleString('bn-BD')} ভিউ</span>
                    )}
                    {post.tags && post.tags.length > 0 && (
                      <span>🏷️ {post.tags.length} ট্যাগ</span>
                    )}
                  </div>
                </div>
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Link to={`/article/${post.id}`} className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="দেখুন">
                    <Eye size={16} />
                  </Link>
                  {(post.status === 'draft' || post.status === 'rejected') && (
                    <button onClick={() => startEdit(post)} className="p-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="সম্পাদনা">
                      <Edit3 size={16} />
                    </button>
                  )}
                  <button onClick={() => { if (confirm('মুছে ফেলবেন?')) deletePost(post.id); }} className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="মুছুন">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {myPosts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <FileText size={48} className="mx-auto text-gray-400 mb-3" />
            <h3 className="font-bold text-lg text-gray-900 mb-1">কোনো সংবাদ পাওয়া যায়নি</h3>
            <Link to="/dashboard/reporter/new" className="text-green-600 font-semibold hover:underline mt-2 inline-block">নতুন সংবাদ লিখুন →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
