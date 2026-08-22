import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, StatusBadge } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminCalendar() {
  const { t } = useLang();
  const MONTHS = t('booking.calendar.months').split(',');
  const DAYS = t('booking.calendar.days').split(',');
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [current, setCurrent] = useState(new Date());
  const [appts, setAppts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const year = current.getFullYear();
    const month = current.getMonth();
    const start = new Date(year, month, 1).toISOString().split('T')[0];
    const end = new Date(year, month + 1, 0).toISOString().split('T')[0];
    const { data } = await supabase.from('appointments').select('*').gte('appointment_date', start).lte('appointment_date', end).order('appointment_date').order('appointment_time');
    setAppts(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [current]);

  const daysInMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate();
  const firstDay = new Date(current.getFullYear(), current.getMonth(), 1).getDay();

  const apptsByDate = appts.reduce((acc, a) => {
    (acc[a.appointment_date] = acc[a.appointment_date] || []).push(a);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div>
      <PageHeader title={t('admin.calendar.title')} subtitle={t('admin.calendar.subtitle')} />
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrent(new Date(current.getFullYear(), current.getMonth() - 1, 1))} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
          <span className="text-white font-semibold min-w-[160px] text-center">{MONTHS[current.getMonth()]} {current.getFullYear()}</span>
          <button onClick={() => setCurrent(new Date(current.getFullYear(), current.getMonth() + 1, 1))} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"><ChevronRight className="w-5 h-5" /></button>
        </div>
        <div className="flex gap-1 bg-slate-800 rounded-lg p-1">
          {(['month','week','day'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${view === v ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {v === 'month' ? t('admin.calendar.month') : v === 'week' ? t('admin.calendar.week') : t('admin.calendar.day')}
            </button>
          ))}
        </div>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => <div key={d} className="text-center text-xs font-medium text-slate-500 py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayAppts = apptsByDate[dateStr] || [];
              const isToday = dateStr === new Date().toISOString().split('T')[0];
              return (
                <div key={day} className={`min-h-[80px] p-2 rounded-lg border ${isToday ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-800 bg-slate-800/30'}`}>
                  <div className="text-xs text-slate-400 mb-1">{day}</div>
                  <div className="space-y-1">
                    {dayAppts.slice(0, 3).map((a: any) => (
                      <div key={a.id} className="text-xs px-1.5 py-0.5 rounded bg-slate-700 text-slate-300 truncate">
                        {a.appointment_time} {a.first_name} {a.last_name}
                      </div>
                    ))}
                    {dayAppts.length > 3 && <div className="text-xs text-slate-500">+{dayAppts.length - 3} {t('admin.calendar.more')}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
