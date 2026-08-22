import { useLang } from '@/contexts/LanguageContext';

export default function Datenschutz() {
  const { t } = useLang();

  return (
    <div className="py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white mb-8">{t('datenschutz.title')}</h1>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 text-slate-300 text-sm leading-relaxed">
          <section>
            <h2 className="text-white font-semibold text-lg mb-3">{t('datenschutz.s1_title')}</h2>
            <p>{t('datenschutz.s1_text')}</p>
          </section>
          <section>
            <h2 className="text-white font-semibold text-lg mb-3">{t('datenschutz.s2_title')}</h2>
            <p>{t('datenschutz.s2_text')}</p>
          </section>
          <section>
            <h2 className="text-white font-semibold text-lg mb-3">{t('datenschutz.s3_title')}</h2>
            <p>{t('datenschutz.s3_text')}</p>
          </section>
          <section>
            <h2 className="text-white font-semibold text-lg mb-3">{t('datenschutz.s4_title')}</h2>
            <p>{t('datenschutz.s4_text')}</p>
          </section>
          <section>
            <h2 className="text-white font-semibold text-lg mb-3">{t('datenschutz.s5_title')}</h2>
            <p>{t('datenschutz.s5_text')}</p>
          </section>
          <p className="text-slate-500 text-xs mt-8">{t('datenschutz.footer')}</p>
        </div>
      </div>
    </div>
  );
}
