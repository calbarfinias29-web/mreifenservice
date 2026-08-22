import { useState, useEffect, useRef } from 'react';
import { Loader, Save, Upload, Trash2, Image as ImageIcon, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';

type Msg = { type: 'success' | 'error'; text: string } | null;

export default function AdminBranding() {
  const { t } = useLang();
  const { refresh } = useCompany();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<'logo' | 'favicon' | null>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const TEXT_FIELDS = [
    { key: 'company_name', label: t('admin.branding.company_name') },
    { key: 'company_tagline', label: t('admin.branding.slogan') },
  ];

  useEffect(() => {
    const keys = [...TEXT_FIELDS.map(f => f.key), 'logo_url', 'favicon_url'];
    supabase.from('company_info').select('key, value').in('key', keys).then(({ data }) => {
      const map: Record<string, string> = {};
      (data || []).forEach(r => { if (r.value) map[r.key] = r.value; });
      setValues(map); setLoading(false);
    });
  }, []);

  const saveText = async () => {
    setSaving(true);
    for (const f of TEXT_FIELDS) {
      await supabase.from('company_info').upsert({ key: f.key, value: values[f.key] || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
    }
    await logAction('Branding actualizat', 'company_info');
    await refresh();
    setSaving(false);
    setMsg({ type: 'success', text: t('common.saved') });
    setTimeout(() => setMsg(null), 3000);
  };

  const uploadFile = async (file: File, kind: 'logo' | 'favicon') => {
    setUploading(kind);
    setMsg(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const fileName = `${kind}.${ext}`;
    const filePath = `${fileName}`;

    const { error: upErr } = await supabase.storage.from('branding').upload(filePath, file, { upsert: true });
    if (upErr) {
      setMsg({ type: 'error', text: upErr.message });
      setUploading(null);
      return;
    }

    const { data: pub } = supabase.storage.from('branding').getPublicUrl(filePath);
    const url = `${pub.publicUrl}?t=${Date.now()}`;

    const key = kind === 'logo' ? 'logo_url' : 'favicon_url';
    await supabase.from('company_info').upsert({ key, value: url, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    setValues(v => ({ ...v, [key]: url }));
    await refresh();
    await logAction(`${kind === 'logo' ? 'Logo' : 'Favicon'} încărcat`, 'company_info');

    if (kind === 'favicon') {
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (link) link.href = url;
    }

    setUploading(null);
    setMsg({ type: 'success', text: t('common.saved') });
    setTimeout(() => setMsg(null), 3000);
  };

  const removeImage = async (kind: 'logo' | 'favicon') => {
    const key = kind === 'logo' ? 'logo_url' : 'favicon_url';
    const url = values[key];
    if (!url) return;

    const path = url.split('/branding/')[1]?.split('?')[0];
    if (path) await supabase.storage.from('branding').remove([path]);

    await supabase.from('company_info').delete().eq('key', key);
    setValues(v => {
      const copy = { ...v };
      delete copy[key];
      return copy;
    });
    await refresh();

    if (kind === 'favicon') {
      const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (link) link.href = '/vite.svg';
    }

    setMsg({ type: 'success', text: t('common.saved') });
    setTimeout(() => setMsg(null), 3000);
  };

  if (loading) return <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div>;

  return (
    <div>
      <PageHeader title={t('admin.branding.title')} subtitle={t('admin.branding.subtitle')} />

      {msg && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-4 max-w-lg ${msg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
          {msg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />} {msg.text}
        </div>
      )}

      {/* Text fields */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-lg mb-6">
        {TEXT_FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-sm text-slate-400 mb-1">{f.label}</label>
            <input value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none focus:border-blue-500" />
          </div>
        ))}
        <button onClick={saveText} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold text-sm">
          {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t('common.save')}
        </button>
      </div>

      {/* Logo upload */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg mb-6">
        <div className="flex items-center gap-2 mb-3">
          <ImageIcon className="w-5 h-5 text-blue-400" />
          <h2 className="text-white font-semibold text-sm">{t('admin.branding.logo_url')}</h2>
        </div>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-24 h-24 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
            {values.logo_url ? <img src={values.logo_url} alt="Logo" className="w-full h-full object-contain" /> : <ImageIcon className="w-8 h-8 text-slate-600" />}
          </div>
          <div className="flex-1 space-y-2">
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'logo'); e.target.value = ''; }} />
            <button onClick={() => logoInputRef.current?.click()} disabled={uploading === 'logo'} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors">
              {uploading === 'logo' ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {t('admin.branding.upload_logo')}
            </button>
            {values.logo_url && (
              <button onClick={() => removeImage('logo')} className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 rounded-lg text-sm font-medium transition-colors border border-slate-700">
                <Trash2 className="w-4 h-4" /> {t('admin.branding.remove')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Favicon upload */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg">
        <div className="flex items-center gap-2 mb-3">
          <ImageIcon className="w-5 h-5 text-blue-400" />
          <h2 className="text-white font-semibold text-sm">{t('admin.branding.favicon_url')}</h2>
        </div>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden flex-shrink-0">
            {values.favicon_url ? <img src={values.favicon_url} alt="Favicon" className="w-full h-full object-contain" /> : <ImageIcon className="w-6 h-6 text-slate-600" />}
          </div>
          <div className="flex-1 space-y-2">
            <input ref={faviconInputRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) uploadFile(f, 'favicon'); e.target.value = ''; }} />
            <button onClick={() => faviconInputRef.current?.click()} disabled={uploading === 'favicon'} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium transition-colors">
              {uploading === 'favicon' ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} {t('admin.branding.upload_favicon')}
            </button>
            {values.favicon_url && (
              <button onClick={() => removeImage('favicon')} className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 rounded-lg text-sm font-medium transition-colors border border-slate-700">
                <Trash2 className="w-4 h-4" /> {t('admin.branding.remove')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
