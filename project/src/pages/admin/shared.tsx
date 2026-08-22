import { supabase } from '@/lib/supabase';
import { useLang } from '@/contexts/LanguageContext';

export async function logAction(action: string, targetType?: string, targetId?: string | null, details?: Record<string, unknown>) {
  const { data: { user } } = await supabase.auth.getUser();
  await supabase.from('audit_log').insert({
    admin_email: user?.email || 'unknown', action, target_type: targetType, target_id: targetId, details: details || {},
  });
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useLang();
  const colors: Record<string, string> = {
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    confirmed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    completed: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    cancelled: 'bg-red-500/10 text-red-400/70 border-red-500/20',
    new: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    acknowledged: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    quoted: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    accepted: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${colors[status] || colors.pending}`}>
      {t(`admin.status.${status}`)}
    </span>
  );
}

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-slate-900 border border-slate-800 rounded-2xl ${className}`}>{children}</div>;
}

export function StatCard({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center">
          <Icon className="w-5 h-5 text-blue-400" />
        </div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-slate-400 text-sm mt-1">{label}</div>
    </div>
  );
}
