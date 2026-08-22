import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';

export default function Contact() {
  const { t } = useLang();
  const { info } = useCompany();
  const address = `${info.address_street || t('address.street')}, ${info.address_city || t('address.city')}`;

  return (
    <div className="py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">{t('contact.title')}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4">{t('contact.address')}</h2>
              <div className="flex gap-3">
                <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-slate-300 text-sm">
                  <div>{info.address_street || t('address.street')}</div>
                  <div>{info.address_city || t('address.city')}</div>
                  <div>{info.address_country || t('address.country')}</div>
                </div>
              </div>
              <a href={`https://maps.google.com/?q=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors">
                <Navigation className="w-4 h-4" /> {t('contact.route')}
              </a>
            </div>

            {info.phone && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-white font-semibold mb-4">{t('contact.phone')}</h2>
                <a href={`tel:${info.phone}`} className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors">
                  <Phone className="w-5 h-5 text-blue-400" /> {info.phone}
                </a>
              </div>
            )}

            {info.email_public && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                <h2 className="text-white font-semibold mb-4">{t('contact.email')}</h2>
                <a href={`mailto:${info.email_public}`} className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors break-all">
                  <Mail className="w-5 h-5 text-blue-400 flex-shrink-0" /> {info.email_public}
                </a>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-400" /> {t('contact.hours')}</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-300"><span>{t('contact.mon_fri')}</span><span>08:00 – 18:00</span></div>
                <div className="flex justify-between text-slate-300"><span>{t('contact.sat')}</span><span>08:00 – 14:00</span></div>
                <div className="flex justify-between text-slate-400"><span>{t('contact.sun')}</span><span>{t('common.closed')}</span></div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden h-96 lg:h-full min-h-[400px] bg-slate-800 border border-slate-700">
            <iframe title={t('contact.map_title')} width="100%" height="100%" loading="lazy" style={{ border: 0 }}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2669!2d8.5!3d47.95!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479a0ffbcf6b3a0d%3A0x0!2sAuf+Schalmen+1%2C+78166+Donaueschingen!5e0!3m2!1sde!2sde!4v1" />
          </div>
        </div>
      </div>
    </div>
  );
}
