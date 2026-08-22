import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, Image as ImageIcon, Loader, Save, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';

type ImageKey = 'site_image_hero' | 'site_image_pkw' | 'site_image_lkw' | 'site_image_mobile' | 'site_image_tires';
type Message = { type: 'success' | 'error'; text: string } | null;

const IMAGE_FIELDS: { key: ImageKey; label: string; description: string }[] = [
  { key: 'site_image_hero', label: 'Imagine principală', description: 'Imaginea mare din partea de sus a paginii principale.' },
  { key: 'site_image_pkw', label: 'PKW', description: 'Imaginea pentru servicii autoturisme.' },
  { key: 'site_image_lkw', label: 'LKW', description: 'Imaginea pentru servicii camioane.' },
  { key: 'site_image_mobile', label: 'Serviciu mobil', description: 'Imaginea pentru serviciul mobil.' },
  { key: 'site_image_tires', label: 'Vânzare anvelope', description: 'Imaginea pentru vânzarea de anvelope.' },
];

export default function AdminImages() {
  const [values, setValues] = useState<Record<ImageKey, string>>({} as Record<ImageKey, string>);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<ImageKey | null>(null);
  const [uploading, setUploading] = useState<ImageKey | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const inputRefs = useRef<Partial<Record<ImageKey, HTMLInputElement | null>>>({});

  const load = async () => {
    const { data } = await supabase.from('company_info').select('key, value').in('key', IMAGE_FIELDS.map(field => field.key));
    const next = {} as Record<ImageKey, string>;
    (data || []).forEach(row => {
      if (IMAGE_FIELDS.some(field => field.key === row.key)) next[row.key as ImageKey] = row.value || '';
    });
    setValues(next);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const showMessage = (next: Message) => {
    setMessage(next);
    window.setTimeout(() => setMessage(null), 3500);
  };

  const saveUrl = async (key: ImageKey) => {
    setSaving(key);
    const { error } = await supabase.from('company_info').upsert({
      key,
      value: values[key] || '',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'key' });
    setSaving(null);
    if (error) {
      showMessage({ type: 'error', text: 'Imaginea nu a putut fi salvată.' });
      return;
    }
    await logAction('Imagine site salvată', 'company_info', key);
    showMessage({ type: 'success', text: 'Imaginea a fost salvată.' });
  };

  const uploadImage = async (key: ImageKey, file: File) => {
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      showMessage({ type: 'error', text: 'Alege o imagine de maximum 10 MB.' });
      return;
    }
    setUploading(key);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `site/${key}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) {
      setUploading(null);
      showMessage({ type: 'error', text: 'Imaginea nu a putut fi încărcată.' });
      return;
    }
    const { data } = supabase.storage.from('site-images').getPublicUrl(path);
    const url = `${data.publicUrl}?v=${Date.now()}`;
    setValues(current => ({ ...current, [key]: url }));
    setUploading(null);
    await saveUrlAfterUpload(key, url);
  };

  const saveUrlAfterUpload = async (key: ImageKey, url: string) => {
    const { error } = await supabase.from('company_info').upsert({ key, value: url, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) {
      showMessage({ type: 'error', text: 'Imaginea a fost încărcată, dar adresa nu a putut fi salvată.' });
      return;
    }
    await logAction('Imagine site încărcată', 'company_info', key);
    showMessage({ type: 'success', text: 'Imaginea a fost încărcată și salvată.' });
  };

  const removeImage = async (key: ImageKey) => {
    setSaving(key);
    const currentUrl = values[key];
    const storagePath = currentUrl?.split('/site-images/')[1]?.split('?')[0];
    if (storagePath) await supabase.storage.from('site-images').remove([storagePath]);
    const { error } = await supabase.from('company_info').delete().eq('key', key);
    setSaving(null);
    if (error) {
      showMessage({ type: 'error', text: 'Imaginea nu a putut fi ștearsă.' });
      return;
    }
    setValues(current => ({ ...current, [key]: '' }));
    await logAction('Imagine site ștearsă', 'company_info', key);
    showMessage({ type: 'success', text: 'Imaginea a fost ștearsă.' });
  };

  if (loading) return <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div>;

  return (
    <div>
      <PageHeader title="Imagini site" subtitle="Administrează imaginile afișate pe site-ul public." />
      {message && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-sm mb-6 max-w-2xl ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
          {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}
      <div className="grid gap-6 max-w-4xl">
        {IMAGE_FIELDS.map(field => (
          <div key={field.key} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row gap-5">
              <div className="w-full md:w-64 aspect-video rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center">
                {values[field.key] ? <img src={values[field.key]} alt={field.label} className="w-full h-full object-cover" /> : <ImageIcon className="w-10 h-10 text-slate-600" />}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-white font-semibold mb-1">{field.label}</h2>
                <p className="text-slate-500 text-sm mb-4">{field.description}</p>
                <input ref={element => { inputRefs.current[field.key] = element; }} type="file" accept="image/*" className="hidden" onChange={event => { const file = event.target.files?.[0]; if (file) uploadImage(field.key, file); event.target.value = ''; }} />
                <div className="flex flex-wrap gap-2 mb-4">
                  <button onClick={() => inputRefs.current[field.key]?.click()} disabled={uploading === field.key} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-lg text-sm font-medium">
                    {uploading === field.key ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {values[field.key] ? 'Înlocuiește imaginea' : 'Încarcă imagine'}
                  </button>
                  {values[field.key] && <button onClick={() => removeImage(field.key)} disabled={saving === field.key} className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-red-600/20 text-slate-400 hover:text-red-400 rounded-lg text-sm border border-slate-700"><Trash2 className="w-4 h-4" /> Șterge</button>}
                </div>
                <label className="block text-xs text-slate-500 mb-1">Adresă imagine</label>
                <div className="flex gap-2">
                  <input value={values[field.key] || ''} onChange={event => setValues(current => ({ ...current, [field.key]: event.target.value }))} placeholder="Adresă imagine" className="min-w-0 flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
                  <button onClick={() => saveUrl(field.key)} disabled={saving === field.key} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm"><Save className="w-4 h-4" /> Salvează</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
