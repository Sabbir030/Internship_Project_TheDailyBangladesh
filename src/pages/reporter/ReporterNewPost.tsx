import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { PenSquare, Save, Send, AlertCircle, X, Plus, Image as ImageIcon, Tag } from 'lucide-react';

export function ReporterNewPost() {
  const { currentUser, categories, addPost } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '', content: '', category_id: '', image: '', tags: [] as string[],
  });
  const [tagInput, setTagInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!currentUser) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm(f => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const addTag = () => {
    if (!tagInput.trim() || form.tags.includes(tagInput.trim())) return;
    setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter(t => t !== tag) });
  };

  const handleSubmit = (status: 'draft' | 'pending') => {
    setError('');
    if (!form.title || !form.content || !form.category_id) {
      setError('শিরোনাম, বিষয়বস্তু এবং বিভাগ আবশ্যক');
      return;
    }
    addPost({
      title: form.title, content: form.content, image: form.image,
      author_id: currentUser.id, editor_id: null, status,
      is_breaking: false, category_id: form.category_id, tags: form.tags,
    });
    setSuccess(true);
    setTimeout(() => navigate('/dashboard/reporter/posts'), 1500);
  };

  return (
    <div>
      <PageHeader
        title="নতুন সংবাদ লিখুন"
        subtitle="তথ্যবহুল ও সঠিক সংবাদ লিখুন"
        icon={<PenSquare size={28} />}
        gradient="from-green-600 to-teal-700"
      />

      {success ? (
        <div className="bg-white rounded-2xl shadow-lg border border-green-200 p-12 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">সংবাদ সফলভাবে জমা দেওয়া হয়েছে!</h3>
          <p className="text-gray-500">এডিটর শীঘ্রই পর্যালোচনা করবেন।</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700 text-sm font-semibold">
                <AlertCircle size={18} /> {error}
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">📰 শিরোনাম *</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="আকর্ষণীয় শিরোনাম লিখুন..."
                className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-lg font-bold focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
              />
              <div className="text-xs text-gray-400 mt-2">{form.title.length} অক্ষর</div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">📝 বিষয়বস্তু *</label>
              <textarea
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                placeholder="বিস্তারিত সংবাদ লিখুন... একাধিক প্যারাগ্রাফ আলাদা করতে এন্টার চাপুন।"
                rows={15}
                className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white resize-none leading-relaxed"
              />
              <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                <span>{form.content.split(/\s+/).filter(Boolean).length} শব্দ · {form.content.length} অক্ষর</span>
                <span>~{Math.ceil(form.content.split(/\s+/).filter(Boolean).length / 200)} মিনিট পঠনযোগ্য</span>
              </div>
            </div>

            {/* Image Upload */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">🖼️ ফিচার্ড ছবি</label>
              {form.image ? (
                <div className="relative">
                  <img src={form.image} alt="Preview" className="w-full h-64 object-cover rounded-xl border border-gray-200" />
                  <button onClick={() => setForm({ ...form, image: '' })} className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="block border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-green-400 hover:bg-green-50 transition-colors">
                  <ImageIcon size={48} className="mx-auto text-gray-400 mb-3" />
                  <div className="font-semibold text-gray-700 mb-1">ছবি আপলোড করুন</div>
                  <div className="text-xs text-gray-500">ক্লিক করুন বা ফাইল টেনে আনুন</div>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Publish Box */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-20">
              <h3 className="font-bold text-gray-900 mb-4">📤 প্রকাশনা</h3>
              <div className="space-y-3">
                <button onClick={() => handleSubmit('draft')} className="w-full px-4 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 flex items-center justify-center gap-2">
                  <Save size={18} /> ড্রাফট হিসেবে সংরক্ষণ
                </button>
                <button onClick={() => handleSubmit('pending')} className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl hover:shadow-lg flex items-center justify-center gap-2">
                  <Send size={18} /> এডিটরের কাছে পাঠান
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-4">এডিটর পর্যালোচনা করে প্রকাশের সিদ্ধান্ত নেবেন।</p>
            </div>

            {/* Category */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-3">📁 বিভাগ *</h3>
              <select
                value={form.category_id}
                onChange={e => setForm({ ...form, category_id: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
              >
                <option value="">বিভাগ নির্বাচন করুন</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.category_name}</option>)}
              </select>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Tag size={16} /> ট্যাগসমূহ
              </h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="ট্যাগ লিখে এন্টার চাপুন"
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button onClick={addTag} className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  <Plus size={16} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full flex items-center gap-1">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-red-600"><X size={12} /></button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
