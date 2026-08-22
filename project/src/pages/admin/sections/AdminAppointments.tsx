import { useState, useEffect } from 'react';
import { Search, Check, X, Trash2, Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, StatusBadge, logAction } from '../shared';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { localeFor } from '@/lib/translations';
import { queueAllChannels } from '@/lib/notifications';

export default function AdminAppointments() {
  const { user } = useAuth();
  const { t, lang } = useLang();
  const [appts, setAppts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    let q = supabase.from('appointments').select('*').order('appointment_date', { ascending: false }).order('appointment_time', { ascending: false });
    if (filter !== 'all') q = q.eq('status', filter);
    const { data } = await q;
    setAppts(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const filtered = appts.filter(a => {
    if (!search) return true;
    const s = search.toLowerCase();
    return a.first_name?.toLowerCase().includes(s) || a.last_name?.toLowerCase().includes(s) || a.phone?.includes(s) || a.email?.toLowerCase().includes(s);
  });

  const updateStatus = async (id: string, status: string) => {
    const appointment = appts.find(item => item.id === id);
    const updates: Record<string, string> = { status, updated_at: new Date().toISOString() };
    if (status === 'confirmed') { updates.confirmed_at = new Date().toISOString(); updates.confirmed_by = user?.email || ''; }
    if (status === 'cancelled') updates.cancelled_at = new Date().toISOString();
    if (status === 'rejected') updates.rejected_at = new Date().toISOString();
    const { error } = await supabase.from('appointments').update(updates).eq('id', id);
    if (error) return;
    const eventType = status === 'confirmed' || status === 'rejected' || status === 'cancelled' ? status : null;
    if (appointment && eventType) await queueAllChannels(eventType, appointment);
    await logAction(`Programare ${status}`, 'appointment', id);
    load();
  };

  const reschedule = async (appointment: any) => {
    const date = window.prompt('Data nouă (AAAA-LL-ZZ):', appointment.rescheduled_to_date || appointment.appointment_date);
    const time = window.prompt('Ora nouă (HH:MM):', appointment.rescheduled_to_time || appointment.appointment_time);
    if (!date || !time) return;
    const { error } = await supabase.from('appointments').update({
      status: 'rescheduled',
      rescheduled_at: new Date().toISOString(),
      rescheduled_to_date: date,
      rescheduled_to_time: time,
      updated_at: new Date().toISOString(),
    }).eq('id', appointment.id);
    if (error) return;
    await queueAllChannels('rescheduled', { ...appointment, appointment_date: date, appointment_time: time });
    await logAction('Programare reprogramată', 'appointment', appointment.id);
    load();
  };

  const del = async (id: string) => {
    if (!confirm(t('admin.delete_confirm'))) return;
    await supabase.from('appointments').delete().eq('id', id);
    await logAction('Programare ștearsă', 'appointment', id);
    load();
  };

  return (
    <div>
      <PageHeader title={t('admin.appointments.title')} subtitle={t('admin.appointments.subtitle')} />
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('admin.search')}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-500" />
        </div>
        <select value={filter} onChange={e => setFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-blue-500">
          <option value="all">{t('admin.all_status')}</option>
          <option value="pending">{t('admin.status.pending')}</option>
          <option value="confirmed">{t('admin.status.confirmed')}</option>
          <option value="rejected">{t('admin.status.rejected')}</option>
          <option value="in_progress">{t('admin.status.in_progress')}</option>
          <option value="completed">{t('admin.status.completed')}</option>
          <option value="cancelled">{t('admin.status.cancelled')}</option>
          <option value="rescheduled">Reprogramată</option>
        </select>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-3">
          {filtered.map(a => (
            <div key={a.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="text-white font-semibold">{a.first_name} {a.last_name}</div>
                  <div className="text-slate-400 text-sm">{a.phone} · {a.email}</div>
                </div>
                <StatusBadge status={a.status} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-4">
                <div><span className="text-slate-500">{t('admin.service')}:</span> <span className="text-slate-300">{a.service_name}</span></div>
                <div><span className="text-slate-500">{t('admin.date')}:</span> <span className="text-slate-300">{a.appointment_date} {a.appointment_time}</span></div>
                <div><span className="text-slate-500">{t('admin.vehicle')}:</span> <span className="text-slate-300">{a.vehicle_type} {a.license_plate || ''}</span></div>
                <div><span className="text-slate-500">{t('admin.created')}:</span> <span className="text-slate-300">{new Date(a.created_at).toLocaleString(localeFor(lang))}</span></div>
              </div>
              {a.message && <p className="text-slate-400 text-sm mb-4 p-3 bg-slate-800/50 rounded-lg">{a.message}</p>}
              <div className="flex flex-wrap gap-2">
                {a.status === 'pending' && <>
                  <button onClick={() => updateStatus(a.id, 'confirmed')} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"><Check className="w-4 h-4" /> {t('admin.confirm')}</button>
                  <button onClick={() => updateStatus(a.id, 'rejected')} className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium transition-colors"><X className="w-4 h-4" /> {t('admin.reject')}</button>
                </>}
                {a.status === 'confirmed' && <>
                  <button onClick={() => updateStatus(a.id, 'in_progress')} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">{t('admin.in_progress')}</button>
                  <button onClick={() => reschedule(a)} className="flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium transition-colors">Reprogramează</button>
                </>}
                {a.status === 'rescheduled' && <button onClick={() => reschedule(a)} className="flex items-center gap-1.5 px-3 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm font-medium transition-colors">Reprogramează din nou</button>}
                {a.status === 'in_progress' && <button onClick={() => updateStatus(a.id, 'completed')} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"><Check className="w-4 h-4" /> {t('admin.complete')}</button>}
                <button onClick={() => updateStatus(a.id, 'cancelled')} className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors">{t('admin.cancel')}</button>
                <button onClick={() => del(a.id)} className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white rounded-lg text-sm font-medium transition-colors ml-auto"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.no_results')}</p>}
        </div>
      )}
    </div>
  );
}
