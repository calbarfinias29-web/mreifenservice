import { useLang } from '@/contexts/LanguageContext';
import { Shield, Zap, Award, MapPin } from 'lucide-react';

export default function About() {
  const { t } = useLang();

  return (
    <div className="py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-3">{t('about.title')}</h1>
          <p className="text-slate-400 text-lg">{t('about.subtitle')}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 lg:p-12 mb-10">
          <p className="text-slate-300 leading-relaxed text-lg mb-6">
            {t('about.desc1')}
          </p>
          <p className="text-slate-400 leading-relaxed">
            {t('about.desc2')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {[
            { icon: Zap, title: t('about.feature.fast'), desc: t('about.feature.fast_desc') },
            { icon: Shield, title: t('about.feature.reliable'), desc: t('about.feature.reliable_desc') },
            { icon: Award, title: t('about.feature.experienced'), desc: t('about.feature.experienced_desc') },
            { icon: MapPin, title: t('about.feature.mobile'), desc: t('about.feature.mobile_desc') },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-slate-800 border border-slate-700 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-blue-600/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Icon className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-white font-semibold mb-1">{title}</h3>
              <p className="text-slate-400 text-sm">{desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
