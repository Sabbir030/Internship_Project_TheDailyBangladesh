import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { MessageCircle, Trash2, Check, Search } from 'lucide-react';

export function AdminComments() {
  const { comments, posts, deleteComment, approveComment } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');

  const filtered = comments
    .filter(c => filter === 'all' || (filter === 'approved' ? c.approved : !c.approved))
    .filter(c => !search || c.author_name.toLowerCase().includes(search.toLowerCase()) || c.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div>
      <PageHeader
        title="মন্তব্য মডারেশন"
        subtitle={`মোট ${comments.length} টি মন্তব্য`}
        icon={<MessageCircle size={28} />}
        gradient="from-orange-500 to-red-600"
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="মন্তব্য খুঁজুন..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>
          <div className="flex gap-2">
            {(['all', 'approved', 'pending'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-3 rounded-xl text-sm font-bold ${filter === f ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f === 'all' ? 'সকল' : f === 'approved' ? 'অনুমোদিত' : 'পেন্ডিং'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(comment => {
          const post = posts.find(p => p.id === comment.post_id);
          return (
            <div key={comment.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                  {comment.author_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-sm text-gray-900">{comment.author_name}</span>
                    {comment.approved !== false ? (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-green-100 text-green-700">✓ অনুমোদিত</span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-yellow-100 text-yellow-700">⏳ পেন্ডিং</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{comment.content}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span>📅 {new Date(comment.created_at).toLocaleString('bn-BD')}</span>
                    {post && <Link to={`/article/${post.id}`} className="text-blue-600 hover:underline">📄 {post.title.slice(0, 40)}...</Link>}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  {comment.approved === false && (
                    <button onClick={() => approveComment(comment.id)} className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="অনুমোদন">
                      <Check size={16} />
                    </button>
                  )}
                  <button onClick={() => { if (confirm('মুছে ফেলবেন?')) deleteComment(comment.id); }} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
            <MessageCircle size={48} className="mx-auto mb-3 opacity-50" />
            <p>কোনো মন্তব্য নেই</p>
          </div>
        )}
      </div>
    </div>
  );
}
