import { useState, useEffect } from 'react';
import { Loader, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminCompany() {
  const { t } = useLang();
  const FIELDS = [
    { key: 'company_name', label: t('admin.company.name') },
    { key: 'address_street', label: t('admin.company.street') },
    { key: 'address_city', label: t('admin.company.zip_city') },
    { key: 'address_country', label: t('admin.company.country') },
    { key: 'phone', label: t('admin.company.phone') },
    { key: 'whatsapp', label: t('admin.company.whatsapp') },
    { key: 'email_public', label: t('admin.company.email_public') },
    { key: 'google_maps_url', label: t('admin.company.maps_url') },
    { key: 'facebook_url', label: t('admin.company.facebook') },
    { key: 'instagram_url', label: t('admin.company.instagram') },
  ];
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('company_info').select('key, value').in('key', FIELDS.map(f => f.key)).then(({ data }) => {
      const map: Record<string, string> = {};
      (data || []).forEach(r => { if (r.value) map[r.key] = r.value; });
      setValues(map); setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    for (const f of FIELDS) {
      await supabase.from('company_info').upsert({ key: f.key, value: values[f.key] || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
    }
    await logAction('Date firmă actualizate', 'company_info');
    setSaving(false);
  };

  if (loading) return <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div>;

  return (
    <div>
      <PageHeader title={t('admin.company.title')} subtitle={t('admin.company.subtitle')} />
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-lg">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-sm text-slate-400 mb-1">{f.label}</label>
            <input value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none focus:border-blue-500" />
          </div>
        ))}
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold text-sm">
          {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t('common.save')}
        </button>
      </div>
    </div>
  );
}
