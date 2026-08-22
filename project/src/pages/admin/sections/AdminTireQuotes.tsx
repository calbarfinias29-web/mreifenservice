import { useState, useEffect } from 'react';
import { Loader, Check, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, StatusBadge, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminTireQuotes() {
  const { t } = useLang();
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('tire_quote_requests').select('*').order('created_at', { ascending: false });
    setQuotes(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const update = async (id: string, status: string) => {
    await supabase.from('tire_quote_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await logAction(`Cerere anvelope ${status}`, 'tire_quote', id); load();
  };

  const tireTypeLabel = (type: string) => ({ summer: t('admin.tires.summer'), winter: t('admin.tires.winter'), allseason: t('admin.tires.allseason') }[type] || type);

  return (
    <div>
      <PageHeader title={t('admin.tires.title')} subtitle={t('admin.tires.subtitle')} />
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-3">
          {quotes.map(q => (
            <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="text-white font-semibold">{q.first_name} {q.last_name}</div>
                  <div className="text-slate-400 text-sm">{q.phone} {q.email ? `· ${q.email}` : ''}</div>
                </div>
                <StatusBadge status={q.status} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                <div><span className="text-slate-500">{t('admin.tires.size')}:</span> <span className="text-slate-300">{q.tire_size || '–'}</span></div>
                <div><span className="text-slate-500">{t('admin.tires.type')}:</span> <span className="text-slate-300">{tireTypeLabel(q.tire_type)}</span></div>
                <div><span className="text-slate-500">{t('admin.tires.quantity')}:</span> <span className="text-slate-300">{q.quantity}</span></div>
                <div><span className="text-slate-500">{t('admin.vehicle')}:</span> <span className="text-slate-300">{q.vehicle_make} {q.vehicle_model}</span></div>
              </div>
              {q.message && <p className="text-slate-400 text-sm mb-3 p-3 bg-slate-800/50 rounded-lg">{q.message}</p>}
              <div className="flex gap-2">
                {q.status === 'new' && <>
                  <button onClick={() => update(q.id, 'quoted')} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium">{t('admin.tires.quote_created')}</button>
                  <button onClick={() => update(q.id, 'rejected')} className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-sm font-medium"><X className="w-4 h-4" /> {t('admin.reject')}</button>
                </>}
                {q.status === 'quoted' && <button onClick={() => update(q.id, 'accepted')} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium"><Check className="w-4 h-4" /> {t('admin.tires.accepted')}</button>}
              </div>
            </div>
          ))}
          {quotes.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.tires.empty')}</p>}
        </div>
      )}
    </div>
  );
}
