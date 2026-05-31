import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Settings, Save, CheckCircle, Globe, Mail, Phone, MapPin, AlertTriangle } from 'lucide-react';

export function AdminSettings() {
  const { settings, updateSettings } = useStore();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <PageHeader
        title="সাইট সেটিংস"
        subtitle="সম্পূর্ণ ওয়েবসাইটের কনফিগারেশন পরিচালনা"
        icon={<Settings size={28} />}
        gradient="from-slate-700 to-gray-900"
      />

      {saved && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700 font-semibold animate-pulse">
          <CheckCircle size={20} /> সেটিংস সফলভাবে সংরক্ষিত হয়েছে!
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Globe size={20} className="text-blue-500" /> সাধারণ তথ্য
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">সাইটের নাম</label>
              <input type="text" value={form.site_name} onChange={e => setForm({ ...form, site_name: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">ট্যাগলাইন</label>
              <input type="text" value={form.site_tagline} onChange={e => setForm({ ...form, site_tagline: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Mail size={20} className="text-green-500" /> যোগাযোগ তথ্য
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><Mail size={14} /> ইমেইল</label>
              <input type="email" value={form.contact_email} onChange={e => setForm({ ...form, contact_email: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><Phone size={14} /> ফোন</label>
              <input type="tel" value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1"><MapPin size={14} /> ঠিকানা</label>
              <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
          </div>
        </div>

        {/* Social */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">🔗 সোশ্যাল মিডিয়া</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Facebook URL</label>
              <input type="url" value={form.facebook || ''} onChange={e => setForm({ ...form, facebook: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Twitter URL</label>
              <input type="url" value={form.twitter || ''} onChange={e => setForm({ ...form, twitter: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">YouTube URL</label>
              <input type="url" value={form.youtube || ''} onChange={e => setForm({ ...form, youtube: e.target.value })} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white" />
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">⚙️ ফাংশনাল সেটিংস</h3>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
              <div>
                <div className="font-semibold text-gray-900">পাবলিক মন্তব্য অনুমতি</div>
                <div className="text-xs text-gray-500">ব্যবহারকারীরা মন্তব্য করতে পারবে</div>
              </div>
              <input type="checkbox" checked={form.allow_public_comments} onChange={e => setForm({ ...form, allow_public_comments: e.target.checked })} className="w-5 h-5 accent-purple-600" />
            </label>
            <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors">
              <div>
                <div className="font-semibold text-gray-900">মন্তব্য অনুমোদন প্রয়োজন</div>
                <div className="text-xs text-gray-500">প্রকাশের আগে এডিটর অনুমোদন প্রয়োজন</div>
              </div>
              <input type="checkbox" checked={form.comments_require_approval} onChange={e => setForm({ ...form, comments_require_approval: e.target.checked })} className="w-5 h-5 accent-purple-600" />
            </label>
            <label className="flex items-center justify-between p-4 bg-orange-50 rounded-xl cursor-pointer hover:bg-orange-100 transition-colors border border-orange-200">
              <div className="flex items-center gap-2">
                <AlertTriangle size={20} className="text-orange-600" />
                <div>
                  <div className="font-semibold text-gray-900">মেইন্টেন্যান্স মোড</div>
                  <div className="text-xs text-gray-500">সাইট সাময়িকভাবে বন্ধ করুন</div>
                </div>
              </div>
              <input type="checkbox" checked={form.maintenance_mode} onChange={e => setForm({ ...form, maintenance_mode: e.target.checked })} className="w-5 h-5 accent-orange-600" />
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-4 bg-white rounded-2xl shadow-lg border border-gray-200 p-4 flex justify-end">
          <button type="submit" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-bold rounded-xl hover:shadow-lg flex items-center gap-2">
            <Save size={18} /> সেটিংস সংরক্ষণ করুন
          </button>
        </div>
      </form>
    </div>
  );
}
