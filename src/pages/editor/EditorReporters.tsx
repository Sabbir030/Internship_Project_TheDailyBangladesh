import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Users, Mail, Send, X, FileText, Eye } from 'lucide-react';

export function EditorReporters() {
  const { currentUser, users, posts, sendMessage } = useStore();
  const [messagingUser, setMessagingUser] = useState<string | null>(null);
  const [msgSubject, setMsgSubject] = useState('');
  const [msgContent, setMsgContent] = useState('');
  const [sent, setSent] = useState(false);

  if (!currentUser) return null;

  const reporters = users.filter(u => u.role === 'reporter').map(r => {
    const rPosts = posts.filter(p => p.author_id === r.id);
    return {
      ...r,
      total: rPosts.length,
      published: rPosts.filter(p => p.status === 'published').length,
      pending: rPosts.filter(p => p.status === 'draft' || p.status === 'pending').length,
      views: rPosts.reduce((s, p) => s + (p.views || 0), 0),
    };
  });

  const handleSendMessage = () => {
    if (!messagingUser || !msgSubject || !msgContent) return;
    sendMessage({ from_user_id: currentUser.id, to_user_id: messagingUser, subject: msgSubject, content: msgContent });
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setMessagingUser(null);
      setMsgSubject('');
      setMsgContent('');
    }, 1500);
  };

  return (
    <div>
      <PageHeader
        title="প্রতিবেদকগণ"
        subtitle={`${reporters.length} জন প্রতিবেদক`}
        icon={<Users size={28} />}
        gradient="from-cyan-600 to-blue-700"
      />

      {/* Message Modal */}
      {messagingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Mail size={20} className="text-blue-600" />
                বার্তা পাঠান: {users.find(u => u.id === messagingUser)?.name}
              </h3>
              <button onClick={() => setMessagingUser(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            {sent ? (
              <div className="py-12 text-center">
                <div className="text-5xl mb-3">✅</div>
                <p className="font-bold text-green-600">বার্তা পাঠানো হয়েছে!</p>
              </div>
            ) : (
              <div className="space-y-4">
                <input type="text" placeholder="বিষয়" value={msgSubject} onChange={e => setMsgSubject(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <textarea placeholder="বার্তা..." value={msgContent} onChange={e => setMsgContent(e.target.value)} rows={5} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                <button onClick={handleSendMessage} disabled={!msgSubject || !msgContent} className="w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                  <Send size={16} /> পাঠান
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reporters.map(r => (
          <div key={r.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-4">
              {r.image ? (
                <img src={r.image} alt={r.name} className="w-16 h-16 rounded-full object-cover border-2 border-blue-100" />
              ) : (
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                  {r.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-gray-900 truncate">{r.name}</div>
                <div className="text-xs text-gray-500 truncate">@{r.username}</div>
                {r.bio && <div className="text-xs text-gray-400 italic mt-1 line-clamp-1">"{r.bio}"</div>}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="text-center bg-blue-50 rounded-lg p-2">
                <div className="text-lg font-black text-blue-600">{r.total}</div>
                <div className="text-xs text-gray-500">মোট</div>
              </div>
              <div className="text-center bg-green-50 rounded-lg p-2">
                <div className="text-lg font-black text-green-600">{r.published}</div>
                <div className="text-xs text-gray-500">প্রকাশিত</div>
              </div>
              <div className="text-center bg-yellow-50 rounded-lg p-2">
                <div className="text-lg font-black text-yellow-600">{r.pending}</div>
                <div className="text-xs text-gray-500">পেন্ডিং</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pb-3 mb-3 border-b border-gray-100">
              <span className="flex items-center gap-1"><Eye size={11} /> {r.views.toLocaleString('bn-BD')} ভিউ</span>
              <span className="flex items-center gap-1"><FileText size={11} /> {r.published} আর্টিকেল</span>
            </div>

            <button onClick={() => setMessagingUser(r.id)} className="w-full px-4 py-2.5 bg-blue-50 text-blue-600 font-semibold rounded-xl hover:bg-blue-100 flex items-center justify-center gap-2 text-sm">
              <Mail size={14} /> বার্তা পাঠান
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
