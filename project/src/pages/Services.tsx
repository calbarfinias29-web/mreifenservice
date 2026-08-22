import { Link } from 'react-router-dom';
import { Calendar, ChevronRight, Car, Truck, Wrench, Shield, RotateCw, Search, Clock } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface Service {
  id: string; slug: string; name_de: string; name_en: string | null; name_ro: string | null; description_de: string | null; description_en: string | null; description_ro: string | null;
  service_type: string; duration_minutes: number; image_url: string | null;
}

const FALLBACK_IMG = 'https://images.pexels.com/photos/6870331/pexels-photo-6870331.jpeg?auto=compress&cs=tinysrgb&h=400&w=600';

export default function Services() {
  const { t, lang } = useLang();
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    supabase.from('services').select('*').eq('is_active', true).order('sort_order').then(({ data }) => setServices(data || []));
  }, []);

  const pkw = services.filter(s => s.service_type === 'pkw');
  const lkw = services.filter(s => s.service_type === 'lkw');
  const mobile = services.filter(s => s.service_type === 'mobile');

  const name = (s: Service) => lang === 'ro' && s.name_ro ? s.name_ro : lang === 'en' && s.name_en ? s.name_en : s.name_de;
  const desc = (s: Service) => (lang === 'ro' && s.description_ro ? s.description_ro : lang === 'en' && s.description_en ? s.description_en : s.description_de) || '';

  const Section = ({ id, title, icon: Icon, items }: { id: string; title: string; icon: typeof Car; items: Service[] }) => (
    <section id={id} className="py-16 scroll-mt-24">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center">
          <Icon className="w-6 h-6 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((s) => (
          <div key={s.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/50 transition-all hover:-translate-y-1 group">
            <div className="h-40 overflow-hidden">
              <img src={s.image_url || FALLBACK_IMG} alt={name(s)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            </div>
            <div className="p-5">
              <h3 className="text-white font-bold text-lg mb-2">{name(s)}</h3>
              <p className="text-slate-400 text-sm mb-4 leading-relaxed">{desc(s)}</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs">{s.duration_minutes} {t('booking.minutes')}</span>
                <Link to="/booking" className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors">
                  {t('services.book')} <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-3">{t('services.title')}</h1>
          <p className="text-slate-400 text-lg">{t('services.subtitle')}</p>
        </div>

        {pkw.length > 0 && <Section id="pkw" title={t('services.pkw.title')} icon={Car} items={pkw} />}
        {lkw.length > 0 && <Section id="lkw" title={t('services.lkw.title')} icon={Truck} items={lkw} />}
        {mobile.length > 0 && <Section id="mobile" title={t('services.mobile.title')} icon={Wrench} items={mobile} />}

        {services.length === 0 && (
          <div className="text-center py-20 text-slate-500">
            <p>{t('common.loading')}</p>
          </div>
        )}

        <div className="mt-12 text-center">
          <Link to="/booking" className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all hover:shadow-xl hover:shadow-blue-500/25">
            <Calendar className="w-5 h-5" />
            {t('nav.booking')}
          </Link>
        </div>
      </div>
    </div>
  );
}
