import { useState, useEffect } from 'react';
import { AlertTriangle, MapPin, Navigation, Loader, Check, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, StatusBadge, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';
import { localeFor } from '@/lib/translations';

export default function AdminMobileRequests() {
  const { t, lang } = useLang();
  const [reqs, setReqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('mobile_requests').select('*').order('is_urgent', { ascending: false }).order('created_at', { ascending: false });
    setReqs(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from('mobile_requests').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    await logAction(`Serviciu mobil ${status}`, 'mobile_request', id); load();
  };

  return (
    <div>
      <PageHeader title={t('admin.mobile.title')} subtitle={t('admin.mobile.subtitle')} />
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-3">
          {reqs.map(r => (
            <div key={r.id} className={`bg-slate-900 border rounded-2xl p-5 ${r.is_urgent && r.status === 'new' ? 'border-red-500/50' : 'border-slate-800'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  {r.is_urgent && r.status === 'new' && <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded-full mb-2"><AlertTriangle className="w-3 h-3" /> {t('admin.mobile.urgent')}</span>}
                  <div className="text-white font-semibold">{r.first_name} {r.last_name}</div>
                  <div className="text-slate-400 text-sm">{r.phone} {r.email ? `· ${r.email}` : ''}</div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm mb-3">
                <div><span className="text-slate-500">{t('admin.vehicle')}:</span> <span className="text-slate-300">{r.vehicle_type} {r.license_plate || ''}</span></div>
                <div><span className="text-slate-500">{t('mobile.problem')}:</span> <span className="text-slate-300">{r.problem_type || '–'}</span></div>
                <div><span className="text-slate-500">{t('admin.created')}:</span> <span className="text-slate-300">{new Date(r.created_at).toLocaleString(localeFor(lang))}</span></div>
              </div>
              {r.description && <p className="text-slate-400 text-sm mb-3 p-3 bg-slate-800/50 rounded-lg">{r.description}</p>}
              {(r.address || (r.gps_lat && r.gps_lng)) && (
                <div className="flex items-center gap-3 mb-3">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span className="text-slate-300 text-sm">{r.address || `GPS: ${r.gps_lat}, ${r.gps_lng}`}</span>
                  {r.gps_lat && r.gps_lng && (
                    <a href={`https://maps.google.com/?q=${r.gps_lat},${r.gps_lng}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 rounded-lg text-sm font-medium transition-colors">
                      <Navigation className="w-3.5 h-3.5" /> {t('admin.mobile.plan_route')}
                    </a>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {r.status === 'new' && <button onClick={() => updateStatus(r.id, 'acknowledged')} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">{t('admin.confirm')}</button>}
                {r.status === 'acknowledged' && <button onClick={() => updateStatus(r.id, 'in_progress')} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">{t('admin.in_progress')}</button>}
                {r.status === 'in_progress' && <button onClick={() => updateStatus(r.id, 'completed')} className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium transition-colors"><Check className="w-4 h-4" /> {t('admin.status.completed')}</button>}
                <button onClick={() => updateStatus(r.id, 'cancelled')} className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors"><X className="w-4 h-4" /> {t('common.cancel')}</button>
              </div>
            </div>
          ))}
          {reqs.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.mobile.empty')}</p>}
        </div>
      )}
    </div>
  );
}
