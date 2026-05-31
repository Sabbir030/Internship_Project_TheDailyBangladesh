import { useState } from 'react';
import { useStore } from '../../store';
import { PageHeader } from '../../components/PageHeader';
import { Calendar, ChevronLeft, ChevronRight, FileText } from 'lucide-react';

export function EditorCalendar() {
  const { posts, categories } = useStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

  const getPostsForDay = (day: number) => {
    return posts.filter(p => {
      const date = p.published_at ? new Date(p.published_at) : new Date(p.created_at);
      return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
    });
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const todayDate = new Date();
  const isToday = (day: number) => todayDate.getFullYear() === year && todayDate.getMonth() === month && todayDate.getDate() === day;

  return (
    <div>
      <PageHeader
        title="প্রকাশনা ক্যালেন্ডার"
        subtitle="তারিখ অনুযায়ী সংবাদ প্রকাশনা পরিকল্পনা"
        icon={<Calendar size={28} />}
        gradient="from-purple-600 to-pink-700"
      />

      {/* Month Navigation */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex items-center justify-between">
        <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} className="p-2 hover:bg-gray-100 rounded-lg">
          <ChevronLeft size={20} />
        </button>
        <h3 className="text-xl font-bold text-gray-900">{monthNames[month]} {year}</h3>
        <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} className="p-2 hover:bg-gray-100 rounded-lg">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map(name => (
            <div key={name} className="text-center text-xs font-bold text-gray-500 py-2">{name}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((day, i) => {
            if (!day) return <div key={i} />;
            const dayPosts = getPostsForDay(day);
            return (
              <div key={i} className={`min-h-[80px] p-2 rounded-xl border transition-all ${isToday(day) ? 'bg-purple-50 border-purple-300 ring-2 ring-purple-200' : 'bg-gray-50 border-gray-100 hover:bg-gray-100'}`}>
                <div className={`text-sm font-bold mb-1 ${isToday(day) ? 'text-purple-700' : 'text-gray-700'}`}>{day}</div>
                {dayPosts.slice(0, 2).map(p => {
                  const cat = categories.find(c => c.id === p.category_id);
                  return (
                    <div key={p.id} className="text-xs px-1.5 py-0.5 rounded mb-1 truncate" style={{ backgroundColor: (cat?.color || '#9333ea') + '30', color: cat?.color || '#9333ea' }} title={p.title}>
                      {p.title.slice(0, 15)}
                    </div>
                  );
                })}
                {dayPosts.length > 2 && (
                  <div className="text-xs text-gray-500">+{dayPosts.length - 2} আরও</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Schedule */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📅 আজকের প্রকাশনা</h3>
        <div className="space-y-3">
          {getPostsForDay(todayDate.getDate()).length > 0 ? getPostsForDay(todayDate.getDate()).map(p => {
            const cat = categories.find(c => c.id === p.category_id);
            return (
              <div key={p.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-2 h-12 rounded-full" style={{ backgroundColor: cat?.color || '#9333ea' }} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 truncate">{p.title}</div>
                  <div className="text-xs text-gray-500">{cat?.category_name} · {p.status}</div>
                </div>
              </div>
            );
          }) : (
            <div className="text-center py-8 text-gray-400">
              <FileText size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">আজ কোনো প্রকাশনা নেই</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
