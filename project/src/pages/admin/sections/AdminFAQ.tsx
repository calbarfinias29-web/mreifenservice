import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PageHeader, logAction } from '../shared';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminFAQ() {
  const { t } = useLang();
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('faqs').select('*').order('sort_order');
    setFaqs(data || []); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async (f: any) => {
    if (f.id) {
      await supabase.from('faqs').update({ ...f, updated_at: new Date().toISOString() }).eq('id', f.id);
      await logAction('FAQ actualizat', 'faq', f.id);
    } else {
      await supabase.from('faqs').insert(f);
      await logAction('FAQ adăugat', 'faq');
    }
    setEditing(null); load();
  };

  const del = async (id: string) => { await supabase.from('faqs').delete().eq('id', id); load(); };
  const toggle = async (f: any) => { await supabase.from('faqs').update({ is_active: !f.is_active }).eq('id', f.id); load(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">{t('admin.faq.title')}</h1>
        <button onClick={() => setEditing({ question_de: '', answer_de: '', question_en: '', answer_en: '', question_ro: '', answer_ro: '', is_active: true, sort_order: 0 })}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium"><Plus className="w-4 h-4" /> {t('admin.faq.add')}</button>
      </div>
      {loading ? <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div> : (
        <div className="space-y-2">
          {faqs.map(f => (
            <div key={f.id} className="flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium">{f.question_de}</div>
                <div className="text-slate-400 text-xs truncate">{f.answer_de}</div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-xs ${f.is_active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>{f.is_active ? t('admin.faq.active') : t('admin.faq.inactive')}</span>
              <button onClick={() => toggle(f)} className="p-2 text-slate-400 hover:text-white text-xs">{f.is_active ? t('admin.services.disable') : t('admin.services.enable')}</button>
              <button onClick={() => setEditing(f)} className="p-2 text-slate-400 hover:text-blue-400 text-sm">{t('admin.faq.edit')}</button>
              <button onClick={() => del(f.id)} className="p-2 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h2 className="text-white font-bold text-lg mb-4">{t('admin.faq.edit_title')}</h2>
            <div className="space-y-3">
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.question_de')}</label><input value={editing.question_de} onChange={e => setEditing({ ...editing, question_de: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.answer_de')}</label><textarea value={editing.answer_de} onChange={e => setEditing({ ...editing, answer_de: e.target.value })} rows={4} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.question_en')}</label><input value={editing.question_en || ''} onChange={e => setEditing({ ...editing, question_en: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.answer_en')}</label><textarea value={editing.answer_en || ''} onChange={e => setEditing({ ...editing, answer_en: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.question_ro')}</label><input value={editing.question_ro || ''} onChange={e => setEditing({ ...editing, question_ro: e.target.value })} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.answer_ro')}</label><textarea value={editing.answer_ro || ''} onChange={e => setEditing({ ...editing, answer_ro: e.target.value })} rows={3} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm resize-none" /></div>
              <div><label className="block text-sm text-slate-400 mb-1">{t('admin.faq.sort')}</label><input type="number" value={String(editing.sort_order || 0)} onChange={e => setEditing({ ...editing, sort_order: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" /></div>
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
