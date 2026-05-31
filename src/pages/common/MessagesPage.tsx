import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Mail, Send, Trash2, Plus, X, Inbox, ArrowUpRight } from 'lucide-react';

export function MessagesPage() {
  const { currentUser, messages, users, sendMessage, markMessageRead, deleteMessage } = useStore();
  const [tab, setTab] = useState<'inbox' | 'sent'>('inbox');
  const [composing, setComposing] = useState(false);
  const [toUser, setToUser] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [selected, setSelected] = useState<string | null>(null);

  if (!currentUser) return null;

  const inbox = messages.filter(m => m.to_user_id === currentUser.id).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const sent = messages.filter(m => m.from_user_id === currentUser.id).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const currentList = tab === 'inbox' ? inbox : sent;
  const unreadCount = inbox.filter(m => !m.read).length;

  const handleSend = () => {
    if (!toUser || !subject || !content) return;
    sendMessage({ from_user_id: currentUser.id, to_user_id: toUser, subject, content });
    setToUser(''); setSubject(''); setContent('');
    setComposing(false);
  };

  const otherUsers = users.filter(u => u.id !== currentUser.id);
  const selectedMsg = currentList.find(m => m.id === selected);

  return (
    <div>
      <PageHeader
        title="বার্তা"
        subtitle={`ইনবক্সে ${unreadCount} টি অপঠিত · মোট ${inbox.length} টি`}
        icon={<Mail size={28} />}
        gradient="from-indigo-600 to-purple-700"
        actions={
          <button onClick={() => setComposing(true)} className="px-5 py-2.5 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 flex items-center gap-2 shadow-md">
            <Plus size={18} /> নতুন বার্তা
          </button>
        }
      />

      {/* Compose Modal */}
      {composing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Send size={20} className="text-indigo-600" /> নতুন বার্তা
              </h3>
              <button onClick={() => setComposing(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">প্রাপক</label>
                <select value={toUser} onChange={e => setToUser(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">প্রাপক নির্বাচন করুন</option>
                  {otherUsers.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
              <input type="text" placeholder="বিষয়" value={subject} onChange={e => setSubject(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <textarea placeholder="বার্তা..." value={content} onChange={e => setContent(e.target.value)} rows={6} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
              <button onClick={handleSend} disabled={!toUser || !subject || !content} className="w-full px-4 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Send size={16} /> পাঠান
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => { setTab('inbox'); setSelected(null); }} className={`px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 ${tab === 'inbox' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
          <Inbox size={16} /> ইনবক্স ({inbox.length})
          {unreadCount > 0 && <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">{unreadCount}</span>}
        </button>
        <button onClick={() => { setTab('sent'); setSelected(null); }} className={`px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 ${tab === 'sent' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
          <ArrowUpRight size={16} /> প্রেরিত ({sent.length})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden lg:col-span-1">
          <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
            {currentList.map(msg => {
              const otherUser = users.find(u => u.id === (tab === 'inbox' ? msg.from_user_id : msg.to_user_id));
              return (
                <button
                  key={msg.id}
                  onClick={() => { setSelected(msg.id); if (tab === 'inbox' && !msg.read) markMessageRead(msg.id); }}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${selected === msg.id ? 'bg-indigo-50' : ''} ${tab === 'inbox' && !msg.read ? 'bg-blue-50/50' : ''}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                      {otherUser?.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-gray-900 truncate">{otherUser?.name}</div>
                      <div className="text-xs text-gray-500">{new Date(msg.created_at).toLocaleDateString('bn-BD')}</div>
                    </div>
                    {tab === 'inbox' && !msg.read && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                  </div>
                  <div className="text-sm font-semibold text-gray-700 truncate">{msg.subject}</div>
                  <div className="text-xs text-gray-500 truncate">{msg.content}</div>
                </button>
              );
            })}
            {currentList.length === 0 && (
              <div className="p-12 text-center text-gray-400">
                <Mail size={40} className="mx-auto mb-3 opacity-50" />
                <p className="text-sm">কোনো বার্তা নেই</p>
              </div>
            )}
          </div>
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {selectedMsg ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{selectedMsg.subject}</h3>
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span>
                      {tab === 'inbox' ? 'প্রেরক: ' : 'প্রাপক: '}
                      <strong className="text-gray-900">
                        {users.find(u => u.id === (tab === 'inbox' ? selectedMsg.from_user_id : selectedMsg.to_user_id))?.name}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>{new Date(selectedMsg.created_at).toLocaleString('bn-BD')}</span>
                  </div>
                </div>
                <button onClick={() => { deleteMessage(selectedMsg.id); setSelected(null); }} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed border-t border-gray-100 pt-4 whitespace-pre-wrap">
                {selectedMsg.content}
              </div>
              {tab === 'inbox' && (
                <button onClick={() => { setComposing(true); setToUser(selectedMsg.from_user_id); setSubject('Re: ' + selectedMsg.subject); }} className="mt-6 px-5 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 flex items-center gap-2">
                  <Send size={16} /> উত্তর দিন
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
              <Mail size={48} className="mx-auto mb-3 opacity-50" />
              <p className="font-semibold">একটি বার্তা নির্বাচন করুন</p>
              <p className="text-sm mt-1">পড়তে বার্তা ক্লিক করুন</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
