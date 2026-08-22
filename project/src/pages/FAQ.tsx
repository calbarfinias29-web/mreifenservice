import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

interface FAQ { id: string; question_de: string; answer_de: string; question_en: string | null; answer_en: string | null; question_ro: string | null; answer_ro: string | null; }

export default function FAQ() {
  const { t, lang } = useLang();
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('faqs').select('*').eq('is_active', true).order('sort_order').then(({ data }) => setFaqs(data || []));
  }, []);

  const q = (f: FAQ) => lang === 'en' && f.question_en ? f.question_en : lang === 'ro' && f.question_ro ? f.question_ro : f.question_de;
  const a = (f: FAQ) => lang === 'en' && f.answer_en ? f.answer_en : lang === 'ro' && f.answer_ro ? f.answer_ro : f.answer_de;

  return (
    <div className="py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">{t('faq.title')}</h1>
          <p className="text-slate-400">{t('faq.subtitle')}</p>
        </div>

        <div className="space-y-3">
          {faqs.map((f) => (
            <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <button onClick={() => setOpen(open === f.id ? null : f.id)}
                className="w-full flex items-center justify-between p-5 text-left">
                <span className="text-white font-medium">{q(f)}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${open === f.id ? 'rotate-180' : ''}`} />
              </button>
              {open === f.id && (
                <div className="px-5 pb-5 text-slate-400 text-sm leading-relaxed">{a(f)}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
