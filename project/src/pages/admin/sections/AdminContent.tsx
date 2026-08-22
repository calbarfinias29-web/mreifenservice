import { useState, useEffect } from 'react';
import { Loader, Save, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminContent() {
  const { t } = useLang();
  const [contents, setContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('site_content').select('*').order('page').order('section').order('key');
    setContents(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (c: any) => {
    if (c.id) {
      await supabase.from('site_content').update({ ...c, updated_at: new Date().toISOString() }).eq('id', c.id);
      await logAction('Conținut actualizat', 'site_content', c.id);
    } else {
      await supabase.from('site_content').insert(c);
      await logAction('Conținut adăugat', 'site_content');
    }
    setEditing(null); load();
  };

  const del = async (id: string) => { await supabase.from('site_content').delete().eq('id', id); load(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">{t('admin.content.title')}</h1>
        <button onClick={() => setEditing({ page: '', section: '', key: '', value_de: '', value_en: '', value_ro: '', is_published: true })}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> {t('admin.content.add')}</button>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-2">
          {contents.map(c => (
            <div key={c.id} className="flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium">{c.page} / {c.section} / {c.key}</div>
                <div className="text-slate-400 text-xs truncate">{c.value_de || '–'}</div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs ${c.is_published ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>{c.is_published ? t('admin.content.published') : t('admin.content.draft')}</span>
              <button onClick={() => setEditing(c)} className="p-2 text-slate-400 hover:text-blue-400 text-sm">{t('admin.content.edit')}</button>
              <button onClick={() => del(c.id)} className="p-2 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          {contents.length === 0 && <p className="text-center text-slate-500 py-8">{t('admin.content.empty')}</p>}
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-lg mb-4">{t('admin.content.edit_title')}</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <input placeholder={t('admin.content.page')} value={editing.page} onChange={e => setEditing({ ...editing, page: e.target.value })} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
                <input placeholder={t('admin.content.section')} value={editing.section} onChange={e => setEditing({ ...editing, section: e.target.value })} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
                <input placeholder="Cheie" value={editing.key} onChange={e => setEditing({ ...editing, key: e.target.value })} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
              </div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.content.value_de')}</label><textarea value={editing.value_de || ''} onChange={e => setEditing({ ...editing, value_de: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.content.value_en')}</label><textarea value={editing.value_en || ''} onChange={e => setEditing({ ...editing, value_en: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.content.value_ro')}</label><textarea value={editing.value_ro || ''} onChange={e => setEditing({ ...editing, value_ro: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <label className="flex items-center gap-2 text-slate-300 text-sm"><input type="checkbox" checked={editing.is_published} onChange={e => setEditing({ ...editing, is_published: e.target.checked })} className="w-4 h-4 accent-blue-600" /> {t('admin.content.published')}</label>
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
