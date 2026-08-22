import { useState, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, StatCard } from '../shared';
import { Calendar, Truck, Package, CheckCircle, Clock } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminStatistics() {
  const { t } = useLang();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
      const [{ data: appts }, { data: mobile }, { data: tireQ }, { data: services }] = await Promise.all([
        supabase.from('appointments').select('status, vehicle_type, service_name').gte('appointment_date', monthAgo),
        supabase.from('mobile_requests').select('status').gte('created_at', monthAgo),
        supabase.from('tire_quote_requests').select('status').gte('created_at', monthAgo),
        supabase.from('services').select('name_de, service_type').eq('is_active', true),
      ]);

      const a = appts || [];
      const pkw = a.filter(x => x.vehicle_type === 'pkw').length;
      const lkw = a.filter(x => x.vehicle_type === 'lkw').length;
      const completed = a.filter(x => x.status === 'completed').length;
      const serviceCount: Record<string, number> = {};
      a.forEach(x => { serviceCount[x.service_name] = (serviceCount[x.service_name] || 0) + 1; });
      const topServices = Object.entries(serviceCount).sort((a, b) => b[1] - a[1]).slice(0, 5);

      setStats({
        total: a.length, completed, mobile: (mobile || []).length, tireQuotes: (tireQ || []).length,
        pkw, lkw, topServices,
      });
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div>;

  return (
    <div>
      <PageHeader title={t('admin.stats.title')} subtitle={t('admin.stats.subtitle')} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label={t('admin.stats.appointments')} value={stats.total} icon={Calendar} />
        <StatCard label={t('admin.stats.completed')} value={stats.completed} icon={CheckCircle} />
        <StatCard label={t('admin.stats.mobile')} value={stats.mobile} icon={Truck} />
        <StatCard label={t('admin.stats.tire_quotes')} value={stats.tireQuotes} icon={Package} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">{t('admin.stats.pkw_lkw')}</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="text-sm text-slate-400 mb-1">{t('admin.stats.pkw')}</div>
              <div className="h-6 bg-slate-800 rounded-lg overflow-hidden">
                <div className="h-full bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ width: `${stats.total ? (stats.pkw / stats.total) * 100 : 0}%` }}>{stats.pkw}</div>
              </div>
            </div>
            <div className="flex-1">
              <div className="text-sm text-slate-400 mb-1">{t('admin.stats.lkw')}</div>
              <div className="h-6 bg-slate-800 rounded-lg overflow-hidden">
                <div className="h-full bg-slate-600 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ width: `${stats.total ? (stats.lkw / stats.total) * 100 : 0}%` }}>{stats.lkw}</div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">{t('admin.stats.top_services')}</h2>
          <div className="space-y-2">
            {stats.topServices?.map(([name, count]: any) => (
              <div key={name} className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{name}</span>
                <span className="text-white font-medium">{count}x</span>
              </div>
            ))}
            {!stats.topServices?.length && <p className="text-slate-500 text-sm">{t('admin.stats.no_data')}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
