import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';

export default function CookieBanner() {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('em_cookie_consent');
    if (!consent) setVisible(true);
  }, []);

  const accept = () => {
    localStorage.setItem('em_cookie_consent', 'accepted');
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem('em_cookie_consent', 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-auto lg:right-6 lg:max-w-md z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-2xl">
        <div className="flex items-start gap-3 mb-4">
          <Cookie className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-white font-semibold text-sm mb-1">{t('cookie.banner_title')}</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              {t('cookie.banner_text')}{' '}
              <Link to="/datenschutz" className="text-blue-400 hover:underline">{t('cookie.privacy_link')}</Link>.
            </p>
          </div>
          <button onClick={decline} className="text-slate-500 hover:text-slate-300 flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={decline}
            className="flex-1 py-2 px-3 text-xs border border-slate-600 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors"
          >
            {t('cookie.decline')}
          </button>
          <button
            onClick={accept}
            className="flex-1 py-2 px-3 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-colors"
          >
            {t('cookie.accept')}
          </button>
        </div>
      </div>
    </div>
  );
}
