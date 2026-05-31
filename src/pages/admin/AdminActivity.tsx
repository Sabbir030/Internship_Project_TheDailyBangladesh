import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Activity, Search } from 'lucide-react';

export function AdminActivity() {
  const { activityLogs, users } = useStore();
  const [search, setSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');

  const filtered = activityLogs
    .filter(l => userFilter === 'all' || l.user_id === userFilter)
    .filter(l => !search || l.details.toLowerCase().includes(search.toLowerCase()));

  const actionIcon = (action: string) => {
    if (action.includes('post_created')) return '📝';
    if (action.includes('post_published')) return '✅';
    if (action.includes('post_rejected')) return '❌';
    if (action.includes('user')) return '👤';
    if (action.includes('category')) return '📁';
    return '⚡';
  };

  const actionColor = (action: string) => {
    if (action.includes('published')) return 'bg-green-100 text-green-700';
    if (action.includes('rejected')) return 'bg-red-100 text-red-700';
    if (action.includes('created')) return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <div>
      <PageHeader
        title="কার্যকলাপ লগ"
        subtitle={`মোট ${activityLogs.length} টি কার্যকলাপ রেকর্ড`}
        icon={<Activity size={28} />}
        gradient="from-indigo-600 to-purple-700"
      />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" placeholder="কার্যকলাপ খুঁজুন..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <select value={userFilter} onChange={e => setUserFilter(e.target.value)} className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="all">সব ব্যবহারকারী</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {filtered.map(log => {
            const user = users.find(u => u.id === log.user_id);
            return (
              <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-start gap-4">
                <div className="text-2xl shrink-0">{actionIcon(log.action)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-sm text-gray-900">{user?.name || 'অজানা'}</span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${actionColor(log.action)}`}>
                      {log.action}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{log.details}</p>
                  <div className="text-xs text-gray-400 mt-1">{new Date(log.created_at).toLocaleString('bn-BD')}</div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-12 text-center text-gray-400">
              <Activity size={48} className="mx-auto mb-3 opacity-50" />
              <p>কোনো কার্যকলাপ পাওয়া যায়নি</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
