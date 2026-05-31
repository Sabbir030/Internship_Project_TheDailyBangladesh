import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Users, Plus, Trash2, Edit3, Save, X, AlertCircle, Search, UserCheck, UserX, Shield } from 'lucide-react';
import type { UserRole, User } from '../../types';

export function AdminUsers() {
  const { currentUser, users, addUser, deleteUser, updateUser, toggleUserStatus } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [filter, setFilter] = useState<'all' | UserRole>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    username: '', password: '', name: '', email: '', phone: '',
    image: '', blood_group: '', birthday: '', bio: '', role: 'reporter' as UserRole,
  });

  const resetForm = () => {
    setForm({ username: '', password: '', name: '', email: '', phone: '', image: '', blood_group: '', birthday: '', bio: '', role: 'reporter' });
    setEditingUser(null);
    setError('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm(f => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.email || !form.username || !form.password) {
      setError('নাম, ইমেইল, ইউজারনেম এবং পাসওয়ার্ড আবশ্যক');
      return;
    }
    if (!editingUser && users.some(u => u.username === form.username)) {
      setError('এই ইউজারনেম ইতিমধ্যে ব্যবহৃত');
      return;
    }
    if (editingUser) {
      updateUser(editingUser.id, form);
    } else {
      addUser(form);
    }
    resetForm();
    setShowForm(false);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setForm({
      username: user.username, password: user.password, name: user.name, email: user.email,
      phone: user.phone || '', image: user.image || '', blood_group: user.blood_group || '',
      birthday: user.birthday || '', bio: user.bio || '', role: user.role,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredUsers = users
    .filter(u => filter === 'all' || u.role === filter)
    .filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  const roleLabel = (r: UserRole) => r === 'admin' ? 'অ্যাডমিন' : r === 'editor' ? 'সম্পাদক' : 'প্রতিবেদক';
  const roleColor = (r: UserRole) => r === 'admin' ? 'bg-purple-100 text-purple-700' : r === 'editor' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700';

  return (
    <div>
      <PageHeader
        title="ব্যবহারকারী ব্যবস্থাপনা"
        subtitle={`মোট ${users.length} জন ব্যবহারকারী`}
        icon={<Users size={28} />}
        gradient="from-blue-600 to-indigo-700"
        actions={
          <button
            onClick={() => { setShowForm(!showForm); resetForm(); }}
            className="px-5 py-2.5 bg-white text-blue-700 font-bold rounded-xl hover:bg-blue-50 transition-colors flex items-center gap-2 shadow-md"
          >
            <Plus size={18} />
            নতুন ব্যবহারকারী
          </button>
        }
      />

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 md:p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{editingUser ? 'প্রোফাইল সম্পাদনা' : 'নতুন স্টাফ প্রোফাইল তৈরি'}</h3>
              <p className="text-sm text-gray-500 mt-1">এডিটর / রিপোর্টার / অ্যাডমিন প্রোফাইল</p>
            </div>
            <button onClick={() => { setShowForm(false); resetForm(); }} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Image */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100">
              {form.image ? (
                <img src={form.image} alt="Preview" className="w-28 h-28 rounded-full object-cover border-4 border-blue-100 shadow-md" />
              ) : (
                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center border-4 border-blue-100 shadow-md">
                  <Users size={36} className="text-blue-400" />
                </div>
              )}
              <div className="flex-1 text-center sm:text-left">
                <label className="block text-sm font-semibold text-gray-700 mb-2">প্রোফাইল ছবি</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="px-5 py-2.5 bg-blue-100 text-blue-700 font-semibold rounded-xl hover:bg-blue-200 cursor-pointer text-sm flex items-center gap-2 justify-center">
                    <Plus size={16} /> ছবি আপলোড
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {form.image && (
                    <button type="button" onClick={() => setForm(f => ({ ...f, image: '' }))} className="px-4 py-2.5 bg-red-50 text-red-600 font-semibold rounded-xl hover:bg-red-100 text-sm flex items-center gap-2 justify-center">
                      <X size={16} /> মুছুন
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Personal */}
            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-blue-600 rounded" /> ব্যক্তিগত তথ্য
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">পুরো নাম *</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ফোন নম্বর</label>
                  <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+৮৮০১৭xxxxxxxx" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ইমেইল *</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">জন্মতারিখ</label>
                  <input type="date" value={form.birthday} onChange={e => setForm({ ...form, birthday: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">রক্তের গ্রুপ</label>
                  <select value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white">
                    <option value="">নির্বাচন করুন</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ভূমিকা *</label>
                  <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as UserRole })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white">
                    <option value="reporter">প্রতিবেদক (Reporter)</option>
                    <option value="editor">সম্পাদক (Editor)</option>
                    <option value="admin">অ্যাডমিন (Admin)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">পরিচিতি (Bio)</label>
                  <textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={2} placeholder="ছোট পরিচিতি লিখুন..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none" />
                </div>
              </div>
            </div>

            {/* Login */}
            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="w-1 h-4 bg-blue-600 rounded" /> লগইন তথ্য
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">ইউজারনেম *</label>
                  <input type="text" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">পাসওয়ার্ড *</label>
                  <input type="text" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white" required />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-100">
              <button type="submit" className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg shadow-blue-200">
                <Save size={18} /> {editingUser ? 'আপডেট করুন' : 'প্রোফাইল তৈরি করুন'}
              </button>
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                বাতিল
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="নাম, ইউজারনেম বা ইমেইল দিয়ে খুঁজুন..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'admin', 'editor', 'reporter'] as const).map(r => (
              <button
                key={r}
                onClick={() => setFilter(r)}
                className={`px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                  filter === r ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {r === 'all' ? 'সকল' : roleLabel(r)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {filteredUsers.map(user => (
            <div key={user.id} className={`p-6 hover:bg-gray-50 transition-colors ${user.status === 'suspended' ? 'opacity-60 bg-red-50/30' : ''}`}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {user.image ? (
                    <img src={user.image} alt={user.name} className="w-14 h-14 rounded-xl object-cover shadow-sm border-2 border-blue-100 shrink-0" />
                  ) : (
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm shrink-0">
                      {user.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-bold text-gray-900">{user.name}</span>
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${roleColor(user.role)}`}>
                        {roleLabel(user.role)}
                      </span>
                      {user.status === 'suspended' && (
                        <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-red-100 text-red-700">
                          🚫 স্থগিত
                        </span>
                      )}
                      {user.blood_group && (
                        <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-50 text-red-600 border border-red-100">
                          🩸 {user.blood_group}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 mb-2">@{user.username}</div>
                    {user.bio && <div className="text-xs text-gray-600 mb-2 italic">"{user.bio}"</div>}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500">
                      {user.email && <div className="flex items-center gap-1.5 truncate"><span>📧</span><span className="truncate">{user.email}</span></div>}
                      {user.phone && <div className="flex items-center gap-1.5"><span>📞</span><span>{user.phone}</span></div>}
                      {user.birthday && <div className="flex items-center gap-1.5"><span>🎂</span><span>{new Date(user.birthday).toLocaleDateString('bn-BD')}</span></div>}
                      {user.joined_at && <div className="flex items-center gap-1.5"><span>📅</span><span>যোগ দিয়েছেন: {new Date(user.joined_at).toLocaleDateString('bn-BD')}</span></div>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleEdit(user)} className="p-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="সম্পাদনা">
                    <Edit3 size={16} />
                  </button>
                  {user.id !== currentUser?.id && (
                    <>
                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        className={`p-2.5 rounded-lg ${user.status === 'suspended' ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'}`}
                        title={user.status === 'suspended' ? 'সক্রিয় করুন' : 'স্থগিত করুন'}
                      >
                        {user.status === 'suspended' ? <UserCheck size={16} /> : <UserX size={16} />}
                      </button>
                      <button onClick={() => { if (confirm('মুছে ফেলবেন?')) deleteUser(user.id); }} className="p-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="মুছুন">
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filteredUsers.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Shield size={48} className="mx-auto mb-3 opacity-50" />
              <p>কোনো ব্যবহারকারী পাওয়া যায়নি</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
