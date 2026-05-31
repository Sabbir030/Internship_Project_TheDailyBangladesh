import { useParams, Link } from 'react-router-dom';
import { useStore } from '../store';
import { Clock, User, MessageCircle, ArrowLeft, Send } from 'lucide-react';
import { useState, useEffect } from 'react';

export function ArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { posts, users, categories, comments, addComment, incrementPostViews } = useStore();

  useEffect(() => {
    if (id) incrementPostViews(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');

  const post = posts.find(p => p.id === id);

  if (!post) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">সংবাদ পাওয়া যায়নি</h2>
        <p className="text-gray-500 mb-6">আপনি যে সংবাদটি খুঁজছেন তা পাওয়া যায়নি।</p>
        <Link to="/" className="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors">
          হোমে ফিরে যান
        </Link>
      </div>
    );
  }

  const author = users.find(u => u.id === post.author_id);
  const editor = post.editor_id ? users.find(u => u.id === post.editor_id) : null;
  const postComments = comments.filter(c => c.post_id === post.id);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('bn-BD', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentName.trim() || !commentText.trim()) return;
    addComment({
      post_id: post.id,
      author_name: commentName,
      content: commentText,
    });
    setCommentName('');
    setCommentText('');
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-red-600 mb-6 font-medium transition-colors">
        <ArrowLeft size={18} />
        হোমে ফিরে যান
      </Link>

      {/* Article */}
      <article className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        {post.image ? (
          <img
            src={post.image}
            alt={post.title}
            className="w-full max-h-[460px] object-cover"
          />
        ) : (
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-12 text-center text-white">
            <div className="text-6xl mb-4">📰</div>
            <div className="text-sm text-gray-400 font-medium mb-4">{categories.find(c => c.id === post.category_id)?.category_name}</div>
          </div>
        )}

        <div className="p-8 md:p-12">
          {/* Category & Status Badges */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="px-4 py-1.5 bg-red-100 text-red-700 text-sm font-bold rounded-full">
              {categories.find(c => c.id === post.category_id)?.category_name}
            </span>
            {post.is_breaking && (
              <span className="px-4 py-1.5 bg-orange-100 text-orange-700 text-sm font-bold rounded-full animate-pulse">
                🔥 ব্রেকিং নিউজ
              </span>
            )}
            <span className={`px-4 py-1.5 text-sm font-bold rounded-full ${
              post.status === 'published' ? 'bg-green-100 text-green-700' :
              post.status === 'draft' ? 'bg-gray-100 text-gray-600' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {post.status === 'published' ? '✅ প্রকাশিত' : post.status === 'draft' ? '📝 ড্রাফট' : '#েন্ডিং'}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-6 leading-tight">
            {post.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 mb-8 pb-8 border-b border-gray-200">
            <span className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <User size={14} className="text-red-600" />
              </div>
              <div>
                <div className="font-semibold text-gray-900">{author?.name || 'অজানা'}</div>
                <div className="text-xs text-gray-400">প্রতিবেদক</div>
              </div>
            </span>
            {editor && (
              <span className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <User size={14} className="text-blue-600" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{editor.name}</div>
                  <div className="text-xs text-gray-400">সম্পাদক</div>
                </div>
              </span>
            )}
            <span className="flex items-center gap-2">
              <Clock size={16} className="text-gray-400" />
              {formatDate(post.published_at || post.created_at)}
            </span>
            <span className="flex items-center gap-2">
              <MessageCircle size={16} className="text-gray-400" />
              {postComments.length} মন্তব্য
            </span>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none mb-12">
            {post.content.split('\n').map((paragraph, i) => (
              <p key={i} className="text-gray-700 leading-relaxed mb-4 text-base">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Share */}
          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <h4 className="text-sm font-bold text-gray-900 mb-3">শেয়ার করুন</h4>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                Facebook
              </button>
              <button className="px-4 py-2 bg-sky-500 text-white text-sm font-semibold rounded-lg hover:bg-sky-600 transition-colors">
                Twitter
              </button>
              <button className="px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors">
                WhatsApp
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mt-8 p-8">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <MessageCircle size={22} className="text-red-600" />
          মন্তব্যসমূহ ({postComments.length})
        </h3>

        {/* Comment Form */}
        <form onSubmit={handleComment} className="mb-8 bg-gray-50 rounded-xl p-6">
          <h4 className="text-sm font-bold text-gray-900 mb-4">আপনার মন্তব্য লিখুন</h4>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="আপনার নাম"
              value={commentName}
              onChange={e => setCommentName(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              required
            />
            <textarea
              placeholder="আপনার মন্তব্য..."
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
              required
            />
            <button
              type="submit"
              className="px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors flex items-center gap-2 shadow-sm"
            >
              <Send size={16} />
              মন্তব্য পাঠান
            </button>
          </div>
        </form>

        {/* Comments List */}
        <div className="space-y-4">
          {postComments.map(comment => (
            <div key={comment.id} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-bold text-sm">
                    {comment.author_name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{comment.author_name}</div>
                    <div className="text-xs text-gray-400">{formatDate(comment.created_at)}</div>
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed ml-13 pl-13">
                {comment.content}
              </p>
            </div>
          ))}
          {postComments.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <MessageCircle size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যকারী হোন!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
