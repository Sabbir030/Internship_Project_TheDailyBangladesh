import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Eye, Calendar, FileText } from 'lucide-react';

export function EditorPublished() {
  const { posts, categories, users } = useStore();
  const publishedPosts = posts.filter(p => p.status === 'published').sort((a, b) => new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime());

  return (
    <div>
      <PageHeader
        title="প্রকাশিত সংবাদ"
        subtitle={`মোট ${publishedPosts.length} টি প্রকাশিত সংবাদ`}
        icon={<Eye size={28} />}
        gradient="from-green-600 to-emerald-700"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {publishedPosts.map(post => {
          const author = users.find(u => u.id === post.author_id);
          const editor = users.find(u => u.id === post.editor_id);
          const cat = categories.find(c => c.id === post.category_id);
          return (
            <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              <div className="h-32 flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: cat?.color || '#9333ea' }}>
                {cat?.category_name}
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {post.is_breaking && <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">🔥 ব্রেকিং</span>}
                  {post.is_featured && <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">⭐ ফিচার্ড</span>}
                </div>
                <Link to={`/article/${post.id}`} className="font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 block">{post.title}</Link>
                <p className="text-sm text-gray-500 line-clamp-2 mb-3">{post.content}</p>
                <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-gray-100">
                  <span>👤 {author?.name}</span>
                  <span className="flex items-center gap-1"><Eye size={12} /> {(post.views || 0).toLocaleString('bn-BD')}</span>
                </div>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                  <Calendar size={11} />
                  <span>{post.published_at ? new Date(post.published_at).toLocaleDateString('bn-BD') : '-'}</span>
                  {editor && <span className="ml-auto">📝 {editor.name}</span>}
                </div>
              </div>
            </div>
          );
        })}
        {publishedPosts.length === 0 && (
          <div className="col-span-full bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
            <FileText size={48} className="mx-auto mb-3 opacity-50" />
            <p>এখনো কোনো সংবাদ প্রকাশিত হয়নি</p>
          </div>
        )}
      </div>
    </div>
  );
}
