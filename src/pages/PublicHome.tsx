import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import { Clock, User, MessageCircle, ChevronRight, Search } from 'lucide-react';

export function PublicHome() {
  const { posts, categories, users, comments } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFilter = searchParams.get('category') || 'all';
  const [searchQuery, setSearchQuery] = useState('');

  const publishedPosts = posts
    .filter(p => p.status === 'published')
    .filter(p => categoryFilter === 'all' || p.category_id === categoryFilter)
    .filter(p => !searchQuery || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.content.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => new Date(b.published_at || b.created_at).getTime() - new Date(a.published_at || a.created_at).getTime());

  const breakingPosts = posts.filter(p => p.is_breaking && p.status === 'published');
  const featuredPost = publishedPosts[0];
  const otherPosts = publishedPosts.slice(1);

  const getAuthorName = (authorId: string) => {
    return users.find(u => u.id === authorId)?.name || 'অজানা';
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="সংবাদ খুঁজুন..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent shadow-sm"
        />
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSearchParams({})}
          className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            categoryFilter === 'all'
              ? 'bg-red-600 text-white shadow-lg shadow-red-200'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-red-300 hover:text-red-600'
          }`}
        >
          সকল
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSearchParams({ category: cat.id })}
            className={`px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              categoryFilter === cat.id
                ? 'bg-red-600 text-white shadow-lg shadow-red-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-red-300 hover:text-red-600'
            }`}
          >
            {cat.category_name}
          </button>
        ))}
      </div>

      {/* Breaking News Section */}
      {breakingPosts.length > 0 && !searchQuery && (
        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-2xl p-6 text-white shadow-xl shadow-red-200/50">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
            <span className="text-sm font-bold uppercase tracking-wider">ব্রেকিং নিউজ</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {breakingPosts.map(post => (
              <Link key={post.id} to={`/article/${post.id}`} className="group">
                <h3 className="text-xl font-bold mb-2 group-hover:underline">{post.title}</h3>
                <p className="text-red-100 text-sm line-clamp-2 mb-3">{post.content}</p>
                <div className="flex items-center gap-4 text-xs text-red-200">
                  <span className="flex items-center gap-1"><User size={12} /> {getAuthorName(post.author_id)}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {formatDate(post.published_at || post.created_at)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Featured Post */}
      {featuredPost && !searchQuery && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {featuredPost.image ? (
              <img
                src={featuredPost.image}
                alt={featuredPost.title}
                className="w-full h-full min-h-[300px] object-cover"
              />
            ) : (
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-12 flex items-center justify-center min-h-[300px]">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">📰</div>
                  <div className="text-sm text-gray-400 font-medium">ফিচার্ড সংবাদ</div>
                </div>
              </div>
            )}
            <div className="p-8 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full uppercase">
                  {categories.find(c => c.id === featuredPost.category_id)?.category_name}
                </span>
                {featuredPost.is_breaking && (
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-full animate-pulse">
                    ব্রেকিং
                  </span>
                )}
              </div>
              <Link to={`/article/${featuredPost.id}`}>
                <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-4 hover:text-red-600 transition-colors leading-tight">
                  {featuredPost.title}
                </h2>
              </Link>
              <p className="text-gray-600 mb-6 leading-relaxed line-clamp-3">{featuredPost.content}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <User size={14} />
                    {getAuthorName(featuredPost.author_id)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {formatDate(featuredPost.published_at || featuredPost.created_at)}
                  </span>
                </div>
                <Link to={`/article/${featuredPost.id}`} className="flex items-center gap-1 text-red-600 font-semibold text-sm hover:gap-2 transition-all">
                  বিস্তারিত <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {otherPosts.map(post => {
          const postComments = comments.filter(c => c.post_id === post.id);
          return (
            <article key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all group">
              {post.image ? (
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-[180px] object-cover"
                />
              ) : (
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-8 flex items-center justify-center min-h-[180px]">
                  <div className="text-center text-gray-400">
                    <div className="text-4xl mb-2">📋</div>
                    <div className="text-xs font-medium">সংবাদ</div>
                  </div>
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full">
                    {categories.find(c => c.id === post.category_id)?.category_name}
                  </span>
                  {post.is_breaking && (
                    <span className="px-2.5 py-1 bg-orange-100 text-orange-600 text-xs font-bold rounded-full animate-pulse">
                      ব্রেকিং
                    </span>
                  )}
                </div>
                <Link to={`/article/${post.id}`}>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-red-600 transition-colors leading-snug">
                    {post.title}
                  </h3>
                </Link>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed">{post.content}</p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <User size={12} />
                      {getAuthorName(post.author_id)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {formatDate(post.published_at || post.created_at)}
                    </span>
                  </div>
                  <span className="flex items-center gap-1">
                    <MessageCircle size={12} />
                    {postComments.length}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {publishedPosts.length === 0 && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">কোনো সংবাদ পাওয়া যায়নি</h3>
          <p className="text-gray-500">এই বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি।</p>
        </div>
      )}
    </div>
  );
}
