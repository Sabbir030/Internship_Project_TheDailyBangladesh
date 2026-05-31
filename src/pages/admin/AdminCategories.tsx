import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { FolderOpen, Plus, Trash2, Edit3, Save } from 'lucide-react';
import type { Category } from '../../types';

const PRESET_COLORS = ['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#0891b2', '#ca8a04', '#db2777', '#0d9488', '#7c3aed', '#ea580c'];

export function AdminCategories() {
  const { categories, posts, addCategory, updateCategory, deleteCategory } = useStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ category_name: '', description: '', color: PRESET_COLORS[0] });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category_name) return;
    if (editing) {
      updateCategory(editing.id, form);
    } else {
      addCategory(form);
    }
    setForm({ category_name: '', description: '', color: PRESET_COLORS[0] });
    setEditing(null);
  };

  const startEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ category_name: cat.category_name, description: cat.description || '', color: cat.color || PRESET_COLORS[0] });
  };

  return (
    <div>
      <PageHeader
        title="বিভাগ ব্যবস্থাপনা"
        subtitle={`মোট ${categories.length} টি বিভাগ`}
        icon={<FolderOpen size={28} />}
        gradient="from-green-600 to-teal-700"
      />

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          {editing ? <><Edit3 size={20} className="text-green-600" /> বিভাগ সম্পাদনা</> : <><Plus size={20} className="text-green-600" /> নতুন বিভাগ যোগ করুন</>}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">বিভাগের নাম *</label>
              <input
                type="text"
                value={form.category_name}
                onChange={e => setForm({ ...form, category_name: e.target.value })}
                placeholder="যেমন: জাতীয়, খেলাধুলা..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">বর্ণনা</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="বিভাগের সংক্ষিপ্ত বর্ণনা"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">রঙ নির্বাচন করুন</label>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, color })}
                  className={`w-10 h-10 rounded-xl transition-all ${form.color === color ? 'ring-4 ring-offset-2 ring-green-400 scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button type="submit" className="px-6 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 flex items-center gap-2 shadow-md">
              <Save size={18} /> {editing ? 'আপডেট' : 'যোগ করুন'}
            </button>
            {editing && (
              <button type="button" onClick={() => { setEditing(null); setForm({ category_name: '', description: '', color: PRESET_COLORS[0] }); }} className="px-6 py-3 bg-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-300">
                বাতিল
              </button>
            )}
          </div>
        </form>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => {
          const count = posts.filter(p => p.category_id === cat.id).length;
          return (
            <div key={cat.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: (cat.color || '#9333ea') + '20' }}
                >
                  <FolderOpen size={26} style={{ color: cat.color || '#9333ea' }} />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => startEdit(cat)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => { if (confirm('মুছে ফেলবেন?')) deleteCategory(cat.id); }} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h4 className="font-bold text-lg text-gray-900 mb-1">{cat.category_name}</h4>
              {cat.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{cat.description}</p>}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-xs text-gray-500">সংবাদ সংখ্যা</span>
                <span className="font-black text-2xl text-gray-900">{count}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
