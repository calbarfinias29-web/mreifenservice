import { useState, useEffect } from 'react';
import { Save, Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminAvailability() {
  const { t } = useLang();
  const DAYS = [
    { idx: 1, label: t('common.monday') }, { idx: 2, label: t('common.tuesday') }, { idx: 3, label: t('common.wednesday') },
    { idx: 4, label: t('common.thursday') }, { idx: 5, label: t('common.friday') }, { idx: 6, label: t('common.saturday') }, { idx: 0, label: t('common.sunday') },
  ];
  const [hours, setHours] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('business_hours').select('*').order('day_of_week').then(({ data }) => {
      const map: any = {};
      (data || []).forEach(h => map[h.day_of_week] = h);
      setHours(DAYS.map(d => map[d.idx] || { day_of_week: d.idx, is_open: false, open_time: '08:00', close_time: '18:00', break_start: '', break_end: '' }));
    });
  }, []);

  const update = (idx: number, field: string, value: any) => {
    setHours(h => h.map((hh, i) => i === idx ? { ...hh, [field]: value } : hh));
  };

  const save = async () => {
    setSaving(true);
    for (const h of hours) {
      const { id, ...data } = h;
      if (id) {
        await supabase.from('business_hours').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id);
      } else {
        await supabase.from('business_hours').insert(data);
      }
    }
    await logAction('Program actualizat', 'business_hours');
    setSaving(false);
  };

  return (
    <div>
      <PageHeader title={t('admin.availability.title')} subtitle={t('admin.availability.subtitle')} />
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        {hours.map((h, i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 p-4 bg-slate-800/50 rounded-xl">
            <div className="w-28">
              <label className="flex items-center gap-2 text-white text-sm font-medium">
                <input type="checkbox" checked={h.is_open} onChange={e => update(i, 'is_open', e.target.checked)} className="w-4 h-4 accent-blue-600" />
                {DAYS[i].label}
              </label>
            </div>
            {h.is_open && (
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <input type="time" value={h.open_time || ''} onChange={e => update(i, 'open_time', e.target.value)} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                <span className="text-slate-500">–</span>
                <input type="time" value={h.close_time || ''} onChange={e => update(i, 'close_time', e.target.value)} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                <span className="text-slate-500 ml-2">{t('admin.break')}:</span>
                <input type="time" value={h.break_start || ''} onChange={e => update(i, 'break_start', e.target.value || null)} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
                <span className="text-slate-500">–</span>
                <input type="time" value={h.break_end || ''} onChange={e => update(i, 'break_end', e.target.value || null)} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none" />
              </div>
            )}
          </div>
        ))}
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold transition-colors">
          {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t('common.save')}
        </button>
      </div>
    </div>
  );
}
