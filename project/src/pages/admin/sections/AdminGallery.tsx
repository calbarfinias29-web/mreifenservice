import { useState, useEffect } from 'react';
import { Loader, Trash2, Plus, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminGallery() {
  const { t } = useLang();
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newImg, setNewImg] = useState({ url: '', alt_text: '', category: 'gallery' });
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('gallery_images').select('*').order('sort_order');
    setImages(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!newImg.url) return;
    await supabase.from('gallery_images').insert({ ...newImg, is_active: true, sort_order: 0 });
    await logAction('Imagine galerie adăugată', 'gallery_image');
    setNewImg({ url: '', alt_text: '', category: 'gallery' }); load();
  };

  const upload = async (file: File) => {
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) return;
    setUploading(true);
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `gallery/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('site-images').upload(path, file, { contentType: file.type });
    if (!error) {
      const { data } = supabase.storage.from('site-images').getPublicUrl(path);
      await supabase.from('gallery_images').insert({ url: data.publicUrl, alt_text: newImg.alt_text, category: newImg.category, is_active: true, sort_order: 0, storage_path: path });
      await logAction('Imagine galerie încărcată', 'gallery_image');
      setNewImg({ url: '', alt_text: '', category: 'gallery' });
      load();
    }
    setUploading(false);
  };

  const del = async (id: string) => {
    const image = images.find(item => item.id === id);
    if (image?.storage_path) await supabase.storage.from('site-images').remove([image.storage_path]);
    await supabase.from('gallery_images').delete().eq('id', id);
    load();
  };
  const toggle = async (img: any) => { await supabase.from('gallery_images').update({ is_active: !img.is_active }).eq('id', img.id); load(); };

  return (
    <div>
      <PageHeader title={t('admin.gallery.title')} subtitle={t('admin.gallery.subtitle')} />
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input placeholder={t('admin.gallery.image_url')} value={newImg.url} onChange={e => setNewImg(v => ({ ...v, url: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
          <input placeholder={t('admin.gallery.alt_text')} value={newImg.alt_text} onChange={e => setNewImg(v => ({ ...v, alt_text: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
          <select value={newImg.category} onChange={e => setNewImg(v => ({ ...v, category: e.target.value }))} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm">
            <option value="gallery">{t('gallery.all')}</option><option value="pkw">{t('vehicle.pkw')}</option><option value="lkw">{t('vehicle.lkw')}</option><option value="mobile">{t('gallery.mobile')}</option><option value="workshop">{t('gallery.workshop')}</option><option value="reifen">{t('gallery.tires')}</option>
          </select>
          <button onClick={add} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> {t('admin.vacations.add')}</button>
          <label className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium cursor-pointer"><Upload className="w-4 h-4" /> {uploading ? 'Se încarcă...' : 'Încarcă imagine'}<input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={e => { const file = e.target.files?.[0]; if (file) upload(file); e.target.value = ''; }} /></label>
        </div>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {images.map(img => (
            <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden bg-slate-800 border border-slate-700">
              <img src={img.url} alt={img.alt_text || ''} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <button onClick={() => toggle(img)} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs">{img.is_active ? t('admin.services.disable') : t('admin.services.enable')}</button>
                <button onClick={() => del(img.id)} className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg"><Trash2 className="w-4 h-4" /></button>
              </div>
              <span className="absolute top-1 left-1 px-1.5 py-0.5 bg-black/60 text-white text-xs rounded">{img.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
