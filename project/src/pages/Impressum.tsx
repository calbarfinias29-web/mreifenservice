import { useCompany } from '@/contexts/CompanyContext';
import { useLang } from '@/contexts/LanguageContext';

export default function Impressum() {
  const { info } = useCompany();
  const { t } = useLang();
  return (
    <div className="py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white mb-8">{t('impressum.title')}</h1>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-4 text-slate-300 text-sm leading-relaxed">
          <p><strong className="text-white">{info.company_name || t('impressum.company')}</strong></p>
          <p>{info.address_street || t('impressum.street')}<br />{info.address_city || t('impressum.city')}<br />{info.address_country || t('impressum.country')}</p>
          {info.phone && <p>{t('impressum.phone_label')} {info.phone}</p>}
          {info.email_public && <p>{t('impressum.email_label')} {info.email_public}</p>}
          <p className="text-slate-500 text-xs mt-8">{t('impressum.footer')}</p>
        </div>
      </div>
    </div>
  );
}
