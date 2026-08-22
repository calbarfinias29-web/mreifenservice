import { Link } from 'react-router-dom';
import { Phone, Calendar, MessageCircle } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';
import { phoneValue, whatsappHref } from '@/lib/contact';

export default function MobileCTA() {
  const { t } = useLang();
  const { info } = useCompany();
  const phone = phoneValue(info.phone);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden" role="navigation" aria-label={t('common.quickActions')}>
      <div className="bg-slate-900/98 backdrop-blur-md border-t border-slate-700 px-2 py-2 safe-area-bottom">
        <div className="flex gap-1.5 max-w-md mx-auto">
          <a href={`tel:${phone}`} className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-semibold transition-colors">
            <Phone className="w-4 h-4" /> {t('contact.call')}
          </a>
          <a href={whatsappHref(info.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white py-3 rounded-xl text-xs font-semibold transition-colors">
            <MessageCircle className="w-4 h-4" /> {t('contact.whatsapp')}
          </a>
          <Link to="/booking" className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl text-xs font-semibold transition-colors">
            <Calendar className="w-4 h-4" /> {t('nav.booking')}
          </Link>
        </div>
      </div>
    </div>
  );
}
