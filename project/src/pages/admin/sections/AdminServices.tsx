import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader, Save, GripVertical, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminServices() {
  const { t } = useLang();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('sort_order');
    setServices(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (svc: any) => {
    if (svc.id) {
      await supabase.from('services').update({ ...svc, updated_at: new Date().toISOString() }).eq('id', svc.id);
      await logAction('Serviciu actualizat', 'service', svc.id);
    } else {
      await supabase.from('services').insert(svc);
      await logAction('Serviciu adăugat', 'service', null, { name: svc.name_de });
    }
    setEditing(null); load();
  };

  const del = async (id: string) => {
    if (!confirm(t('admin.services.delete_confirm'))) return;
    await supabase.from('services').delete().eq('id', id);
    await logAction('Serviciu șters', 'service', id); load();
  };

  const toggle = async (svc: any) => {
    await supabase.from('services').update({ is_active: !svc.is_active }).eq('id', svc.id);
    load();
  };

  const uploadImage = async (svc: any, file: File) => {
    if (!svc.id || !file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) return;
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `services/${svc.id}.${extension}`;
    const { error } = await supabase.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
    if (error) return;
    const { data } = supabase.storage.from('site-images').getPublicUrl(path);
    await supabase.from('services').update({ image_url: `${data.publicUrl}?v=${Date.now()}`, updated_at: new Date().toISOString() }).eq('id', svc.id);
    await logAction('Imagine serviciu încărcată', 'service', svc.id);
    setEditing({ ...svc, image_url: `${data.publicUrl}?v=${Date.now()}` });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">{t('admin.services.title')}</h1>
        <button onClick={() => setEditing({ name_de: '', name_en: '', name_ro: '', description_de: '', description_en: '', description_ro: '', service_type: 'pkw', duration_minutes: 30, is_active: true, sort_order: 0, slug: '' })}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> {t('admin.services.add')}</button>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-2">
          {services.map(s => (
            <div key={s.id} className="flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <GripVertical className="w-4 h-4 text-slate-600" />
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium">{s.name_de} <span className="text-slate-500 text-xs">· {s.service_type} · {s.duration_minutes} {t('booking.minutes')}</span></div>
                {s.description_de && <div className="text-slate-400 text-xs truncate">{s.description_de}</div>}
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>{s.is_active ? t('admin.services.active') : t('admin.services.inactive')}</span>
              <button onClick={() => toggle(s)} className="p-2 text-slate-400 hover:text-white">{s.is_active ? t('admin.services.disable') : t('admin.services.enable')}</button>
              <button onClick={() => setEditing(s)} className="p-2 text-slate-400 hover:text-blue-400">{t('admin.services.edit')}</button>
              <button onClick={() => del(s.id)} className="p-2 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-lg mb-4">{editing.id ? t('admin.services.edit_title') : t('admin.services.new_title')}</h2>
            <div className="space-y-3">
              <Input label={t('admin.services.name_de')} value={editing.name_de} onChange={v => setEditing({ ...editing, name_de: v })} />
              <Input label={t('admin.services.name_en')} value={editing.name_en || ''} onChange={v => setEditing({ ...editing, name_en: v })} />
              <Input label={t('admin.services.name_ro')} value={editing.name_ro || ''} onChange={v => setEditing({ ...editing, name_ro: v })} />
              <Input label="Identificator" value={editing.slug || ''} onChange={v => setEditing({ ...editing, slug: v })} />
              <div>
                <label className="block text-sm text-slate-400 mb-1">{t('admin.services.type')}</label>
                <select value={editing.service_type} onChange={e => setEditing({ ...editing, service_type: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
                  <option value="pkw">{t('vehicle.pkw')}</option><option value="lkw">{t('vehicle.lkw')}</option><option value="mobile">{t('gallery.mobile')}</option><option value="tire_sales">{t('services.tires.title')}</option>
                </select>
              </div>
              <Input label={t('admin.services.duration')} type="number" value={String(editing.duration_minutes)} onChange={v => setEditing({ ...editing, duration_minutes: parseInt(v) || 30 })} />
              <Input label={t('admin.services.sort')} type="number" value={String(editing.sort_order)} onChange={v => setEditing({ ...editing, sort_order: parseInt(v) || 0 })} />
              <Input label={t('admin.services.image_url')} value={editing.image_url || ''} onChange={v => setEditing({ ...editing, image_url: v })} />
              {editing.id && <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium cursor-pointer"><Upload className="w-4 h-4" /> Încarcă sau înlocuiește imaginea<input type="file" accept="image/*" className="hidden" onChange={e => { const file = e.target.files?.[0]; if (file) uploadImage(editing, file); e.target.value = ''; }} /></label>}
              {editing.image_url && <img src={editing.image_url} alt={editing.name_de} className="w-full h-32 object-cover rounded-lg" />}
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.services.desc_de')}</label><textarea value={editing.description_de || ''} onChange={e => setEditing({ ...editing, description_de: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.services.desc_en')}</label><textarea value={editing.description_en || ''} onChange={e => setEditing({ ...editing, description_en: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.services.desc_ro')}</label><textarea value={editing.description_ro || ''} onChange={e => setEditing({ ...editing, description_ro: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <label className="flex items-center gap-2 text-slate-300 text-sm"><input type="checkbox" checked={editing.is_active} onChange={e => setEditing({ ...editing, is_active: e.target.checked })} className="w-4 h-4 accent-blue-600" /> {t('admin.services.is_active')}</label>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={() => save(editing)} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Save className="w-4 h-4" /> {t('common.save')}</button>
              <button onClick={() => setEditing(null)} className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-lg text-sm">{t('common.cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return <div><label className="block text-sm text-slate-400 mb-1">{label}</label><input type={type} value={value} onChange={e => onChange(e.target.value)} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm outline-none focus:border-blue-500" /></div>;
}
