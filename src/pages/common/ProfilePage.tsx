import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { User, Save, CheckCircle, Lock, AlertCircle } from 'lucide-react';
import type { User as UserType } from '../../types';

export function ProfilePage() {
  const { currentUser, updateUser, changePassword } = useStore();
  const [form, setForm] = useState<Partial<UserType>>(currentUser || {});
  const [saved, setSaved] = useState(false);

  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');

  if (!currentUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser(currentUser.id, form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, image: reader.result as string });
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdMsg('');
    if (oldPwd !== currentUser.password) { setPwdError('পুরাতন পাসওয়ার্ড ভুল'); return; }
    if (newPwd.length < 4) { setPwdError('নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে'); return; }
    if (newPwd !== confirmPwd) { setPwdError('পাসওয়ার্ড মেলেনি'); return; }
    changePassword(currentUser.id, newPwd);
    setPwdMsg('পাসওয়ার্ড পরিবর্তিত হয়েছে!');
    setOldPwd(''); setNewPwd(''); setConfirmPwd('');
  };

  const roleColor = currentUser.role === 'admin' ? 'from-purple-600 to-indigo-700' : currentUser.role === 'editor' ? 'from-blue-600 to-cyan-700' : 'from-green-600 to-emerald-700';

  return (
    <div>
      <PageHeader
        title="আমার প্রোফাইল"
        subtitle="আপনার ব্যক্তিগত তথ্য পরিচালনা করুন"
        icon={<User size={28} />}
        gradient={roleColor}
      />

      {saved && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700 font-semibold">
          <CheckCircle size={20} /> প্রোফাইল আপডেট হয়েছে!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center sticky top-20">
            <div className="relative inline-block mb-4">
              {form.image ? (
                <img src={form.image} alt={form.name} className="w-32 h-32 rounded-full object-cover border-4 border-purple-100 shadow-lg" />
              ) : (
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${roleColor} text-white font-black text-4xl flex items-center justify-center shadow-lg`}>
                  {form.name?.charAt(0)}
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-purple-700 shadow-lg">
                📷
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            <h3 className="font-black text-xl text-gray-900">{form.name}</h3>
            <p className="text-sm text-gray-500">@{form.username}</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${
              currentUser.role === 'admin' ? 'bg-purple-100 text-purple-700' :
              currentUser.role === 'editor' ? 'bg-blue-100 text-blue-700' :
              'bg-green-100 text-green-700'
            }`}>
              {currentUser.role === 'admin' ? '👑 অ্যাডমিন' : currentUser.role === 'editor' ? '✏️ সম্পাদক' : '📝 প্রতিবেদক'}
            </span>
            {form.bio && <p className="text-sm text-gray-600 italic mt-3">"{form.bio}"</p>}
            <div className="border-t border-gray-100 mt-4 pt-4 text-left space-y-2 text-sm">
              {form.email && <div className="text-gray-600">📧 {form.email}</div>}
              {form.phone && <div className="text-gray-600">📞 {form.phone}</div>}
              {form.blood_group && <div className="text-gray-600">🩸 {form.blood_group}</div>}
              {form.birthday && <div className="text-gray-600">🎂 {new Date(form.birthday).toLocaleDateString('bn-BD')}</div>}
              {currentUser.joined_at && <div className="text-gray-500 text-xs mt-2 pt-2 border-t border-gray-100">যোগদান: {new Date(currentUser.joined_at).toLocaleDateString('bn-BD')}</div>}
            </div>
          </div>
        </div>

        {/* Edit Forms */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">প্রোফাইল সম্পাদনা</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">পুরো নাম</label>
                <input type="text" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">ইমেইল</label>
                <input type="email" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">ফোন</label>
                <input type="tel" value={form.phone || ''} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">জন্মতারিখ</label>
                <input type="date" value={form.birthday || ''} onChange={e => setForm({ ...form, birthday: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">রক্তের গ্রুপ</label>
                <select value={form.blood_group || ''} onChange={e => setForm({ ...form, blood_group: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                  <option value="">নির্বাচন করুন</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">পরিচিতি</label>
                <textarea value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="নিজের সম্পর্কে কিছু লিখুন..." className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
              </div>
            </div>
            <button type="submit" className="mt-4 px-6 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 flex items-center gap-2">
              <Save size={18} /> পরিবর্তন সংরক্ষণ
            </button>
          </form>

          {/* Password Change */}
          <form onSubmit={handlePasswordChange} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Lock size={20} className="text-red-500" /> পাসওয়ার্ড পরিবর্তন
            </h3>
            {pwdError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-sm">
                <AlertCircle size={16} /> {pwdError}
              </div>
            )}
            {pwdMsg && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-700 text-sm">
                <CheckCircle size={16} /> {pwdMsg}
              </div>
            )}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">পুরাতন পাসওয়ার্ড</label>
                <input type="password" value={oldPwd} onChange={e => setOldPwd(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">নতুন পাসওয়ার্ড</label>
                  <input type="password" value={newPwd} onChange={e => setNewPwd(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">নিশ্চিত করুন</label>
                  <input type="password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                </div>
              </div>
              <button type="submit" className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 flex items-center gap-2">
                <Lock size={18} /> পাসওয়ার্ড পরিবর্তন
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
