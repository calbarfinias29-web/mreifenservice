import { useState, useEffect } from 'react';
import { Loader } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '../shared';
import { useLang } from '@/contexts/LanguageContext';
import { localeFor } from '@/lib/translations';

export default function AdminAuditLog() {
  const { t, lang } = useLang();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('audit_log').select('*').order('created_at', { ascending: false }).limit(100).then(({ data }) => {
      setLogs(data || []); setLoading(false);
    });
  }, []);

  return (
    <div>
      <PageHeader title={t('admin.audit.title')} subtitle={t('admin.audit.subtitle')} />
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="divide-y divide-slate-800">
            {logs.map(l => (
              <div key={l.id} className="flex items-start gap-3 p-4">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-medium">{l.action}</div>
                  <div className="text-slate-400 text-xs">{l.admin_email} · {new Date(l.created_at).toLocaleString(localeFor(lang))}</div>
                </div>
                {l.target_type && <span className="text-slate-500 text-xs">{l.target_type}</span>}
              </div>
            ))}
            {logs.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.audit.empty')}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
