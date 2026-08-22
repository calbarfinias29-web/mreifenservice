import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader, CalendarPlus } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminVacations() {
  const { t } = useLang();
  const [vacations, setVacations] = useState<any[]>([]);
  const [special, setSpecial] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newVac, setNewVac] = useState({ start_date: '', end_date: '', reason: '' });
  const [newSpec, setNewSpec] = useState({ schedule_date: '', is_closed: false, open_time: '', close_time: '', reason: '' });

  const load = async () => {
    setLoading(true);
    const [{ data: vac }, { data: spec }] = await Promise.all([
      supabase.from('vacations').select('*').order('start_date', { ascending: false }),
      supabase.from('special_schedule').select('*').order('schedule_date', { ascending: false }),
    ]);
    setVacations(vac || []); setSpecial(spec || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addVac = async () => {
    if (!newVac.start_date || !newVac.end_date) return;
    await supabase.from('vacations').insert(newVac);
    await logAction('Concediu adăugat', 'vacation', null, newVac);
    setNewVac({ start_date: '', end_date: '', reason: '' }); load();
  };

  const delVac = async (id: string) => {
    await supabase.from('vacations').delete().eq('id', id);
    await logAction('Concediu șters', 'vacation', id); load();
  };

  const addSpec = async () => {
    if (!newSpec.schedule_date) return;
    await supabase.from('special_schedule').insert({
      schedule_date: newSpec.schedule_date, is_closed: newSpec.is_closed,
      open_time: newSpec.is_closed ? null : (newSpec.open_time || null),
      close_time: newSpec.is_closed ? null : (newSpec.close_time || null),
      reason: newSpec.reason || null,
    });
    await logAction('Program special adăugat', 'special_schedule', null, newSpec);
    setNewSpec({ schedule_date: '', is_closed: false, open_time: '', close_time: '', reason: '' }); load();
  };

  const delSpec = async (id: string) => {
    await supabase.from('special_schedule').delete().eq('id', id);
    await logAction('Program special șters', 'special_schedule', id); load();
  };

  return (
    <div>
      <PageHeader title={t('admin.vacations.title')} subtitle={t('admin.vacations.subtitle')} />
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-white font-semibold mb-4">{t('admin.vacations.section')}</h2>
            <div className="space-y-2 mb-4">
              {vacations.map(v => (
                <div key={v.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div>
                    <div className="text-white text-sm font-medium">{v.start_date} – {v.end_date}</div>
                    {v.reason && <div className="text-slate-400 text-xs">{v.reason}</div>}
                  </div>
                  <button onClick={() => delVac(v.id)} className="text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              {vacations.length === 0 && <p className="text-slate-500 text-sm">{t('admin.vacations.empty')}</p>}
            </div>
            <div className="space-y-2 p-4 bg-slate-800/30 rounded-xl">
              <div className="grid grid-cols-2 gap-2">
                <input type="date" value={newVac.start_date} onChange={e => setNewVac(v => ({ ...v, start_date: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                <input type="date" value={newVac.end_date} onChange={e => setNewVac(v => ({ ...v, end_date: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
              </div>
              <input type="text" value={newVac.reason} onChange={e => setNewVac(v => ({ ...v, reason: e.target.value }))} placeholder={t('admin.vacations.reason')} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
              <button onClick={addVac} className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> {t('admin.vacations.add')}</button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-white font-semibold mb-4">{t('admin.vacations.special')}</h2>
            <div className="space-y-2 mb-4">
              {special.map(s => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div>
                    <div className="text-white text-sm font-medium">{s.schedule_date} {s.is_closed ? `(${t('admin.vacations.closed')})` : `${s.open_time || ''}–${s.close_time || ''}`}</div>
                    {s.reason && <div className="text-slate-400 text-xs">{s.reason}</div>}
                  </div>
                  <button onClick={() => delSpec(s.id)} className="text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              {special.length === 0 && <p className="text-slate-500 text-sm">{t('admin.vacations.special_empty')}</p>}
            </div>
            <div className="space-y-2 p-4 bg-slate-800/30 rounded-xl">
              <input type="date" value={newSpec.schedule_date} onChange={e => setNewSpec(s => ({ ...s, schedule_date: e.target.value }))} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
              <label className="flex items-center gap-2 text-slate-300 text-sm"><input type="checkbox" checked={newSpec.is_closed} onChange={e => setNewSpec(s => ({ ...s, is_closed: e.target.checked }))} className="w-4 h-4 accent-blue-600" /> {t('admin.vacations.closed')}</label>
              {!newSpec.is_closed && (
                <div className="grid grid-cols-2 gap-2">
                  <input type="time" value={newSpec.open_time} onChange={e => setNewSpec(s => ({ ...s, open_time: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                  <input type="time" value={newSpec.close_time} onChange={e => setNewSpec(s => ({ ...s, close_time: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                </div>
              )}
              <button onClick={addSpec} className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><CalendarPlus className="w-4 h-4" /> {t('admin.vacations.add')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
