import { Link } from 'react-router-dom';
import {
  Phone, Calendar, AlertTriangle, ChevronRight, Shield, Zap, Award, Clock,
  Car, Truck, MapPin, ArrowRight, Wrench, RotateCw, Search
} from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';
import ServiceFinder from '@/components/ServiceFinder';

const DEFAULT_IMAGES = {
  hero: 'https://images.pexels.com/photos/6870331/pexels-photo-6870331.jpeg?auto=compress&cs=tinysrgb&h=900&w=1600',
  pkw: 'https://images.pexels.com/photos/8985609/pexels-photo-8985609.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  lkw: 'https://images.pexels.com/photos/6720515/pexels-photo-6720515.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  mobile: 'https://images.pexels.com/photos/12216205/pexels-photo-12216205.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  tires: 'https://images.pexels.com/photos/7019610/pexels-photo-7019610.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
};

const PKW_SERVICES = [
  { icon: RotateCw, nameKey: 'home.pkw.service1', minutes: 30 },
  { icon: Wrench, nameKey: 'home.pkw.service2', minutes: 45 },
  { icon: Shield, nameKey: 'home.pkw.service3', minutes: 30 },
  { icon: RotateCw, nameKey: 'home.pkw.service4', minutes: 30 },
  { icon: Search, nameKey: 'home.pkw.service5', minutes: 15 },
  { icon: Clock, nameKey: 'home.pkw.service6', minutes: 45 },
];

const FEATURES = [
  { icon: Zap, titleKey: 'home.feature.fast', descKey: 'home.feature.fast_desc' },
  { icon: Shield, titleKey: 'home.feature.quality', descKey: 'home.feature.quality_desc' },
  { icon: Award, titleKey: 'home.feature.both', descKey: 'home.feature.both_desc' },
  { icon: MapPin, titleKey: 'home.feature.mobile', descKey: 'home.feature.mobile_desc' },
];

export default function Home() {
  const { t } = useLang();
  const { info } = useCompany();
  const images = {
    hero: info.site_image_hero || DEFAULT_IMAGES.hero,
    pkw: info.site_image_pkw || DEFAULT_IMAGES.pkw,
    lkw: info.site_image_lkw || DEFAULT_IMAGES.lkw,
    mobile: info.site_image_mobile || DEFAULT_IMAGES.mobile,
    tires: info.site_image_tires || DEFAULT_IMAGES.tires,
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center">
        <div className="absolute inset-0">
          <img src={images.hero} alt="Reifenservice" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-2xl">
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                { icon: Car, label: t('hero.badge.pkw') },
                { icon: Truck, label: t('hero.badge.lkw') },
                { icon: MapPin, label: t('hero.badge.mobile') },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-blue-300 text-xs font-medium">
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </span>
              ))}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              {t('hero.title')}
            </h1>
            <p className="text-xl text-slate-300 mb-10 leading-relaxed">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-base transition-all hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5"
              >
                <Calendar className="w-5 h-5" />
                {t('hero.cta.booking')}
              </Link>
              <Link
                to="/mobile-service"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold text-base transition-all hover:shadow-xl hover:shadow-red-500/30 hover:-translate-y-0.5"
              >
                <AlertTriangle className="w-5 h-5" />
                {t('hero.cta.mobile')}
              </Link>
              {info.phone && (
                <a
                  href={`tel:${info.phone}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl font-semibold text-base transition-all hover:-translate-y-0.5 backdrop-blur"
                >
                  <Phone className="w-5 h-5" />
                  {t('hero.cta.call')}
                </a>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, titleKey, descKey }) => (
              <div key={titleKey} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{t(titleKey)}</div>
                  <div className="text-blue-100 text-xs">{t(descKey)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Finder */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">{t('finder.title')}</h2>
            <p className="text-slate-400 text-lg">{t('finder.subtitle')}</p>
          </div>
          <ServiceFinder />
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">{t('services.title')}</h2>
            <p className="text-slate-400 text-lg">{t('services.subtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { img: images.pkw, title: t('services.pkw.title'), desc: t('services.pkw.desc'), to: '/services#pkw', badge: 'PKW', color: 'blue' },
              { img: images.lkw, title: t('services.lkw.title'), desc: t('services.lkw.desc'), to: '/services#lkw', badge: 'LKW', color: 'slate' },
              { img: images.mobile, title: t('services.mobile.title'), desc: t('services.mobile.desc'), to: '/mobile-service', badge: 'Mobil', color: 'red' },
              { img: images.tires, title: t('services.tires.title'), desc: t('services.tires.desc'), to: '/tire-sales', badge: 'Reifen', color: 'emerald' },
            ].map(({ img, title, desc, to, badge, color }) => (
              <Link key={to} to={to} className="group relative overflow-hidden rounded-2xl bg-slate-800 border border-slate-700 hover:border-blue-500/50 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/10">
                <div className="relative h-48 overflow-hidden">
                  <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-800 to-transparent" />
                  <span className={`absolute top-3 right-3 px-2 py-1 rounded-lg text-xs font-bold text-white bg-${color}-600`}>
                    {badge}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-white font-bold text-lg mb-2 group-hover:text-blue-300 transition-colors">{title}</h3>
                  <p className="text-slate-400 text-sm mb-4 leading-relaxed">{desc}</p>
                  <div className="flex items-center gap-1 text-blue-400 text-sm font-medium">
                    {t('services.more')} <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PKW Services */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-blue-400 text-sm font-medium mb-4">
                <Car className="w-4 h-4" /> {t('home.pkw.badge')}
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">{t('home.pkw.heading')}</h2>
              <p className="text-slate-400 mb-8 leading-relaxed">
                {t('home.pkw.desc')}
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {PKW_SERVICES.map(({ icon: Icon, nameKey, minutes }) => (
                  <div key={nameKey} className="flex items-center gap-3 p-3 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="w-9 h-9 bg-blue-600/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-white text-sm font-medium">{t(nameKey)}</div>
                      <div className="text-slate-500 text-xs">{minutes} {t('home.pkw.min')}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link to="/booking" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25">
                <Calendar className="w-4 h-4" />
                {t('services.book')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex-1">
              <div className="relative rounded-2xl overflow-hidden">
                <img src={images.pkw} alt={t('home.pkw.heading')} className="w-full h-80 object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Service CTA */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden">
            <img src={images.mobile} alt={t('services.mobile.title')} className="w-full h-80 object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="px-8 lg:px-14 max-w-xl">
                <span className="inline-block px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
                  {t('mobile.urgent.badge')}
                </span>
                <h2 className="text-3xl font-bold text-white mb-3">{t('services.mobile.title')}</h2>
                <p className="text-slate-300 mb-6">{t('services.mobile.desc')}</p>
                <div className="flex flex-wrap gap-3">
                  <Link to="/mobile-service?mode=immediate"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold text-sm transition-all">
                    <AlertTriangle className="w-4 h-4" />
                    {t('mobile.immediate')}
                  </Link>
                  <Link to="/mobile-service"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 border border-white/20 hover:bg-white/20 text-white rounded-xl font-semibold text-sm transition-all backdrop-blur">
                    <Calendar className="w-4 h-4" />
                    {t('mobile.schedule')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LKW Section */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row-reverse gap-12 items-center">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-700 border border-slate-600 rounded-full text-slate-300 text-sm font-medium mb-4">
                <Truck className="w-4 h-4" /> {t('home.lkw.badge')}
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">{t('services.lkw.title')}</h2>
              <p className="text-slate-400 mb-6 leading-relaxed">
                {t('home.lkw.desc')}
              </p>
              <ul className="space-y-3 mb-8">
                {[t('home.lkw.service1'), t('home.lkw.service2'), t('home.lkw.service3'), t('home.lkw.service4'), t('home.lkw.service5')].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-slate-300">
                    <div className="w-5 h-5 bg-emerald-600/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/booking" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 rounded-xl font-semibold transition-all">
                <Calendar className="w-4 h-4" />
                {t('home.lkw.book')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex-1">
              <div className="relative rounded-2xl overflow-hidden">
                <img src={images.lkw} alt={t('home.lkw.heading')} className="w-full h-80 object-cover" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map / Contact CTA */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-white mb-4">{t('coverage.title')}</h2>
              <p className="text-slate-400 mb-8">{t('coverage.subtitle')}</p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="text-white font-medium">{t('address.street')}</div>
                    <div className="text-slate-400">{t('address.city')}, {t('address.country')}</div>
                  </div>
                </div>
                {info.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-blue-400 flex-shrink-0" />
                    <a href={`tel:${info.phone}`} className="text-white hover:text-blue-400 transition-colors">{info.phone}</a>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="https://maps.google.com/?q=Auf+Schalmen+1,+78166+Donaueschingen,+Deutschland"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-sm transition-all"
                >
                  <MapPin className="w-4 h-4" />
                  {t('contact.route')}
                </a>
                {info.phone && (
                  <a
                    href={`tel:${info.phone}`}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 rounded-xl font-semibold text-sm transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    {t('contact.call')}
                  </a>
                )}
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden h-80 bg-slate-800 border border-slate-700">
              <iframe
                title={t('home.map_title')}
                width="100%"
                height="100%"
                loading="lazy"
                style={{ border: 0 }}
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2669!2d8.5!3d47.95!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x479a0ffbcf6b3a0d%3A0x0!2sAuf+Schalmen+1%2C+78166+Donaueschingen!5e0!3m2!1sde!2sde!4v1"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
