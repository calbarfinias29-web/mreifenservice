import { useState, useEffect } from 'react';
import { Bell, Check, Trash2, Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '../shared';
import { useLang } from '@/contexts/LanguageContext';
import { localeFor } from '@/lib/translations';

export default function AdminNotifications() {
  const { t, lang } = useLang();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
    setNotifs(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => { await supabase.from('notifications').update({ is_read: true }).eq('id', id); load(); };
  const markAllRead = async () => { await supabase.from('notifications').update({ is_read: true }).eq('is_read', false); load(); };
  const del = async (id: string) => { await supabase.from('notifications').delete().eq('id', id); load(); };

  const unread = notifs.filter(n => !n.is_read).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('admin.notifications.title')}</h1>
          {unread > 0 && <p className="text-slate-400 text-sm mt-1">{unread} {t('admin.notifications.unread')}</p>}
        </div>
        {unread > 0 && <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors"><Check className="w-4 h-4" /> {t('admin.notifications.mark_all')}</button>}
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-2">
          {notifs.map(n => (
            <div key={n.id} className={`flex items-start gap-3 p-4 rounded-xl border ${n.is_read ? 'bg-slate-900 border-slate-800' : 'bg-blue-500/5 border-blue-500/20'}`}>
              <Bell className={`w-5 h-5 flex-shrink-0 mt-0.5 ${n.is_read ? 'text-slate-500' : 'text-blue-400'}`} />
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium">{n.title}</div>
                {n.body && <div className="text-slate-400 text-xs mt-1">{n.body}</div>}
                <div className="text-slate-500 text-xs mt-1">{new Date(n.created_at).toLocaleString(localeFor(lang))}</div>
              </div>
              <div className="flex gap-1">
                {!n.is_read && <button onClick={() => markRead(n.id)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"><Check className="w-4 h-4" /></button>}
                <button onClick={() => del(n.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {notifs.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.notifications.empty')}</p>}
        </div>
      )}
    </div>
  );
}
