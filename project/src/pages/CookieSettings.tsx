import { useState, useEffect } from 'react';
import { Cookie, Check } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';

export default function CookieSettings() {
  const { t } = useLang();
  const [consent, setConsent] = useState<string | null>(null);

  useEffect(() => { setConsent(localStorage.getItem('em_cookie_consent')); }, []);

  const set = (val: string) => { localStorage.setItem('em_cookie_consent', val); setConsent(val); };

  return (
    <div className="py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Cookie className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-white">{t('cookie.settings_title')}</h1>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            {t('cookie.settings_desc')}
          </p>
          {consent && (
            <div className="mb-6 flex items-center gap-2 text-emerald-400 text-sm">
              <Check className="w-4 h-4" /> {t('cookie.current')} {consent === 'accepted' ? t('cookie.accepted') : t('cookie.rejected')}
            </div>
          )}
          <div className="flex gap-3">
            <button onClick={() => set('declined')} className="flex-1 py-3 border border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl font-medium transition-colors">
              {t('cookie.decline')}
            </button>
            <button onClick={() => set('accepted')} className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-colors">
              {t('cookie.accept')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
