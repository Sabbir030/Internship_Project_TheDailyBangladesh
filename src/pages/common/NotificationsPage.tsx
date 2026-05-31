import { Link } from 'react-router-dom';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Bell, CheckCheck, Trash2, Clock } from 'lucide-react';

export function NotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead, deleteNotification } = useStore();

  if (!currentUser) return null;

  const myNotifications = notifications.filter(n => n.user_id === currentUser.id).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const unread = myNotifications.filter(n => !n.read).length;

  const typeIcon = (type: string) => {
    if (type === 'post_published') return '✅';
    if (type === 'post_rejected') return '❌';
    if (type === 'post_approved') return '👍';
    if (type === 'new_post') return '📝';
    if (type === 'comment') return '💬';
    if (type === 'message') return '✉️';
    return '🔔';
  };

  return (
    <div>
      <PageHeader
        title="নোটিফিকেশন"
        subtitle={`${unread} টি অপঠিত · মোট ${myNotifications.length} টি`}
        icon={<Bell size={28} />}
        gradient="from-yellow-500 to-orange-600"
        actions={
          unread > 0 && (
            <button onClick={() => markAllNotificationsRead(currentUser.id)} className="px-4 py-2 bg-white text-orange-600 font-bold rounded-xl hover:bg-orange-50 flex items-center gap-2 text-sm shadow-md">
              <CheckCheck size={16} /> সব পঠিত চিহ্নিত
            </button>
          )
        }
      />

      <div className="space-y-3">
        {myNotifications.map(n => (
          <div key={n.id} className={`bg-white rounded-2xl shadow-sm border ${n.read ? 'border-gray-100' : 'border-orange-200 bg-orange-50/30'} p-4 hover:shadow-md transition-all`}>
            <div className="flex items-start gap-4">
              <div className="text-3xl">{typeIcon(n.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h4 className="font-bold text-gray-900">{n.title}</h4>
                  {!n.read && <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />}
                </div>
                <p className="text-sm text-gray-600 mb-2">{n.message}</p>
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Clock size={11} /> {new Date(n.created_at).toLocaleString('bn-BD')}</span>
                  {n.link && (
                    <Link to={n.link} onClick={() => markNotificationRead(n.id)} className="text-blue-600 hover:underline font-semibold">
                      → বিস্তারিত দেখুন
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                {!n.read && (
                  <button onClick={() => markNotificationRead(n.id)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="পঠিত">
                    <CheckCheck size={14} />
                  </button>
                )}
                <button onClick={() => deleteNotification(n.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {myNotifications.length === 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
            <Bell size={48} className="mx-auto mb-3 opacity-50" />
            <p className="font-semibold">কোনো নোটিফিকেশন নেই</p>
            <p className="text-sm mt-1">নতুন কিছু হলে এখানে দেখাবে</p>
          </div>
        )}
      </div>
    </div>
  );
}
