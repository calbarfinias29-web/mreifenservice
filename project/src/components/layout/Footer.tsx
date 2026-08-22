import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Wrench, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';
import { phoneValue, whatsappHref } from '@/lib/contact';

export default function Footer() {
  const { t } = useLang();
  const { info } = useCompany();

  const year = new Date().getFullYear();

  const services = [
    { to: '/services#pkw', label: t('footer.serviceChange') },
    { to: '/services#pkw', label: t('footer.serviceMount') },
    { to: '/services#pkw', label: t('footer.serviceBalance') },
    { to: '/services#lkw', label: t('footer.serviceTruck') },
    { to: '/mobile-service', label: t('footer.serviceMobile') },
    { to: '/tire-sales', label: t('footer.serviceSales') },
  ];

  return (
    <footer className="bg-slate-950 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Wrench className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-lg leading-tight">
                  {info.company_name || t('company.name')}
                </div>
                <div className="text-blue-400 text-xs">{t('company.tagline')}</div>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6">
              {t('footer.description')}
            </p>
            {/* Social */}
            <div className="flex flex-wrap gap-3">
              <a href={`tel:${phoneValue(info.phone)}`} className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors">
                <Phone className="w-4 h-4" /> {t('contact.call')}
              </a>
              <a href={whatsappHref(info.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-colors">
                <MessageCircle className="w-4 h-4" /> {t('contact.whatsapp')}
              </a>
              {info.facebook_url && (
                <a href={info.facebook_url} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 bg-slate-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors">
                  <Facebook className="w-4 h-4 text-slate-300" />
                </a>
              )}
              {info.instagram_url && (
                <a href={info.instagram_url} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 bg-slate-800 hover:bg-pink-600 rounded-lg flex items-center justify-center transition-colors">
                  <Instagram className="w-4 h-4 text-slate-300" />
                </a>
              )}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer.services')}</h3>
            <ul className="space-y-2.5">
              {services.map((s) => (
                <li key={s.to + s.label}>
                  <Link to={s.to} className="text-slate-400 hover:text-blue-400 text-sm transition-colors">
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('contact.title')}</h3>
            <ul className="space-y-3">
              <li className="flex gap-3">
                <MapPin className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <span className="text-slate-400 text-sm">
                  {info.address_street || t('address.street')}<br />
                  {info.address_city || t('address.city')}<br />
                  {info.address_country || t('address.country')}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <a href={`tel:${phoneValue(info.phone)}`} className="text-slate-400 hover:text-white text-sm transition-colors">
                  {phoneValue(info.phone)}
                </a>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                <a href={whatsappHref(info.whatsapp)} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white text-sm transition-colors">
                  {t('contact.whatsapp')}
                </a>
              </li>
              {info.email_public && (
                <li className="flex gap-3">
                  <Mail className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <a href={`mailto:${info.email_public}`} className="text-slate-400 hover:text-white text-sm transition-colors break-all">
                    {info.email_public}
                  </a>
                </li>
              )}
              <li className="flex gap-3">
                <Clock className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-slate-400 text-sm">
                  <div>{t('hours.weekdays')}: 08:00–18:00</div>
                  <div>{t('hours.saturday')}: 08:00–14:00</div>
                  <div>{t('hours.sunday')}: {t('common.closed')}</div>
                </div>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer.legal')}</h3>
            <ul className="space-y-2.5">
              <li><Link to="/impressum" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">{t('footer.impressum')}</Link></li>
              <li><Link to="/datenschutz" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">{t('footer.datenschutz')}</Link></li>
              <li><Link to="/cookie-settings" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">{t('footer.cookies')}</Link></li>
              <li><Link to="/faq" className="text-slate-400 hover:text-blue-400 text-sm transition-colors">FAQ</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">
            © {year} {info.company_name || t('company.name')}. {t('footer.rights')}.
          </p>
          <div className="flex gap-4 text-sm">
            <Link to="/impressum" className="text-slate-500 hover:text-slate-300 transition-colors">{t('footer.impressum')}</Link>
            <Link to="/datenschutz" className="text-slate-500 hover:text-slate-300 transition-colors">{t('footer.datenschutz')}</Link>
          </div>
        </div>

        {/* Credits */}
        <div className="mt-8 pt-6 border-t border-slate-800/50 text-center">
          <p className="text-slate-600 text-xs">
            Created by F.D.J. ·{' '}
            <a href="mailto:calbarfinias29@gmail.com" className="text-slate-500 hover:text-blue-400 transition-colors">
              calbarfinias29@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
