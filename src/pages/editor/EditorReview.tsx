import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { FileText, CheckCircle, XCircle, Eye, Clock, Search, Edit3, Save, X, AlertTriangle } from 'lucide-react';
import type { NewsPost } from '../../types';

export function EditorReview() {
  const { currentUser, posts, categories, users, updatePostStatus, updatePost } = useStore();
  const [filter, setFilter] = useState<'all' | 'draft' | 'pending' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [editingPost, setEditingPost] = useState<NewsPost | null>(null);
  const [editForm, setEditForm] = useState({ title: '', content: '', editor_note: '' });
  const [rejectingPost, setRejectingPost] = useState<NewsPost | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!currentUser) return null;

  const reviewPosts = posts
    .filter(p => p.status !== 'published')
    .filter(p => filter === 'all' || p.status === filter)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handlePublish = (id: string) => {
    updatePostStatus(id, 'published', currentUser.id);
    showSuccess('সংবাদ প্রকাশিত হয়েছে! ✅');
  };

  const handleReject = () => {
    if (!rejectingPost || !rejectReason.trim()) return;
    updatePostStatus(rejectingPost.id, 'rejected', currentUser.id, rejectReason);
    setRejectingPost(null);
    setRejectReason('');
    showSuccess('সংবাদ প্রত্যাখ্যাত করা হয়েছে');
  };

  const startEdit = (post: NewsPost) => {
    setEditingPost(post);
    setEditForm({ title: post.title, content: post.content, editor_note: post.editor_note || '' });
  };

  const saveEdit = () => {
    if (!editingPost) return;
    updatePost(editingPost.id, editForm);
    setEditingPost(null);
    showSuccess('পরিবর্তন সংরক্ষিত হয়েছে');
  };

  return (
    <div>
      <PageHeader
        title="সংবাদ পর্যালোচনা"
        subtitle={`${reviewPosts.length} টি সংবাদ অপেক্ষমান`}
        icon={<FileText size={28} />}
        gradient="from-blue-600 to-cyan-700"
      />

      {successMsg && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700 font-semibold">
          <CheckCircle size={20} /> {successMsg}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="খুঁজুন..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {(['all', 'draft', 'pending', 'rejected'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-3 rounded-xl text-sm font-bold whitespace-nowrap ${filter === f ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f === 'all' ? 'সকল' : f === 'draft' ? 'ড্রাফট' : f === 'pending' ? 'পেন্ডিং' : 'প্রত্যাখ্যাত'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectingPost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              <XCircle size={22} className="text-red-600" /> সংবাদ প্রত্যাখ্যান
            </h3>
            <p className="text-sm text-gray-500 mb-4">"{rejectingPost.title.slice(0, 50)}..."</p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="প্রত্যাখ্যানের কারণ লিখুন..."
              rows={4}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none mb-4"
            />
            <div className="flex gap-3">
              <button onClick={handleReject} disabled={!rejectReason.trim()} className="flex-1 px-4 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
                প্রত্যাখ্যান করুন
              </button>
              <button onClick={() => { setRejectingPost(null); setRejectReason(''); }} className="px-4 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPost && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Edit3 size={22} className="text-blue-600" /> সংবাদ সম্পাদনা
              </h3>
              <button onClick={() => setEditingPost(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">শিরোনাম</label>
                <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">বিষয়বস্তু</label>
                <textarea value={editForm.content} onChange={e => setEditForm({ ...editForm, content: e.target.value })} rows={10} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">সম্পাদকের নোট (প্রতিবেদকের জন্য)</label>
                <textarea value={editForm.editor_note} onChange={e => setEditForm({ ...editForm, editor_note: e.target.value })} rows={2} placeholder="পরিবর্তন সম্পর্কে নোট লিখুন..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="flex gap-3">
                <button onClick={saveEdit} className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 flex items-center gap-2">
                  <Save size={18} /> সংরক্ষণ
                </button>
                <button onClick={() => setEditingPost(null)} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                  বাতিল
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Posts List */}
      <div className="space-y-4">
        {reviewPosts.map(post => {
          const author = users.find(u => u.id === post.author_id);
          const cat = categories.find(c => c.id === post.category_id);
          return (
            <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    post.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                    post.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {post.status === 'draft' ? '📝 ড্রাফট' : post.status === 'pending' ? '⏳ পেন্ডিং' : '❌ প্রত্যাখ্যাত'}
                  </span>
                  <span className="px-3 py-1 text-xs font-bold rounded-full" style={{ backgroundColor: (cat?.color || '#9333ea') + '20', color: cat?.color || '#9333ea' }}>
                    {cat?.category_name}
                  </span>
                  {post.tags && post.tags.length > 0 && post.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">#{tag}</span>
                  ))}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-3 mb-3">{post.content}</p>

                {post.status === 'rejected' && post.rejection_reason && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-3 flex items-start gap-2">
                    <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-red-700 mb-1">প্রত্যাখ্যানের কারণ:</div>
                      <div className="text-sm text-red-600">{post.rejection_reason}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                  <span className="flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-xs">{author?.name.charAt(0)}</div>
                    {author?.name}
                  </span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {new Date(post.created_at).toLocaleString('bn-BD')}</span>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                  <button onClick={() => handlePublish(post.id)} className="px-5 py-2.5 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 flex items-center gap-2 shadow-sm">
                    <CheckCircle size={16} /> প্রকাশ করুন
                  </button>
                  <button onClick={() => startEdit(post)} className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 flex items-center gap-2 shadow-sm">
                    <Edit3 size={16} /> সম্পাদনা
                  </button>
                  <button onClick={() => setRejectingPost(post)} className="px-5 py-2.5 bg-red-100 text-red-600 text-sm font-bold rounded-xl hover:bg-red-200 flex items-center gap-2">
                    <XCircle size={16} /> প্রত্যাখ্যান
                  </button>
                  <a href={`/article/${post.id}`} target="_blank" rel="noreferrer" className="px-5 py-2.5 bg-gray-100 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-200 flex items-center gap-2">
                    <Eye size={16} /> প্রিভিউ
                  </a>
                </div>
              </div>
            </div>
          );
        })}
        {reviewPosts.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <CheckCircle size={48} className="mx-auto text-green-400 mb-3" />
            <h3 className="font-bold text-lg text-gray-900 mb-1">সব পর্যালোচনা সম্পন্ন!</h3>
            <p className="text-sm text-gray-500">কোনো অপেক্ষমান সংবাদ নেই।</p>
          </div>
        )}
      </div>
    </div>
  );
}
