import { useState, useEffect } from 'react';
import { Calendar, Truck, Package, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { StatCard, PageHeader, StatusBadge } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminOverview() {
  const { t } = useLang();
  const [stats, setStats] = useState({ today: 0, week: 0, month: 0, completed: 0, mobile: 0, tireQuotes: 0, urgent: 0 });
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const today = new Date().toISOString().split('T')[0];
      const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

      const [{ count: todayCount }, { count: weekCount }, { count: monthCount }, { count: completedCount }, { count: mobileCount }, { count: tireCount }, { count: urgentCount }, { data: recentData }] = await Promise.all([
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('appointment_date', today),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).gte('appointment_date', weekAgo),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).gte('appointment_date', monthAgo),
        supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase.from('mobile_requests').select('*', { count: 'exact', head: true }).eq('status', 'new'),
        supabase.from('tire_quote_requests').select('*', { count: 'exact', head: true }).eq('status', 'new'),
        supabase.from('mobile_requests').select('*', { count: 'exact', head: true }).eq('is_urgent', true).eq('status', 'new'),
        supabase.from('appointments').select('*').order('created_at', { ascending: false }).limit(5),
      ]);

      setStats({ today: todayCount || 0, week: weekCount || 0, month: monthCount || 0, completed: completedCount || 0, mobile: mobileCount || 0, tireQuotes: tireCount || 0, urgent: urgentCount || 0 });
      setRecent(recentData || []);
    })();
  }, []);

  return (
    <div>
      <PageHeader title={t('admin.overview')} subtitle={t('admin.overview.welcome')} />
      {stats.urgent > 0 && (
        <div className="mb-6 flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <span className="text-red-400 font-semibold">{stats.urgent} {t('admin.overview.urgent_alert')}</span>
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label={t('admin.overview.today')} value={stats.today} icon={Calendar} />
        <StatCard label={t('admin.overview.week')} value={stats.week} icon={Calendar} />
        <StatCard label={t('admin.overview.month')} value={stats.month} icon={Calendar} />
        <StatCard label={t('admin.overview.completed')} value={stats.completed} icon={CheckCircle} />
        <StatCard label={t('admin.overview.mobile')} value={stats.mobile} icon={Truck} />
        <StatCard label={t('admin.overview.tire_quotes')} value={stats.tireQuotes} icon={Package} />
        <StatCard label={t('admin.overview.urgent')} value={stats.urgent} icon={AlertTriangle} />
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">{t('admin.overview.recent')}</h2>
        {recent.length === 0 ? (
          <p className="text-slate-500 text-sm">{t('admin.overview.no_appointments')}</p>
        ) : (
          <div className="space-y-2">
            {recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <div className="text-white text-sm font-medium">{a.first_name} {a.last_name}</div>
                  <div className="text-slate-400 text-xs">{a.service_name} · {a.appointment_date} · {a.appointment_time}</div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
