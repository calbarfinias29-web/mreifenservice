import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Truck, AlertTriangle, RotateCw, Wrench, MapPin, HelpCircle, ArrowRight, ChevronLeft } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';

type Step = 'vehicle' | 'problem' | 'result';

const PROBLEMS = [
  { id: 'flat', icon: AlertTriangle, label: 'finder.flat', color: 'red', recommendationKey: 'finder.recommendation_flat', link: '/mobile-service?mode=immediate' },
  { id: 'change', icon: RotateCw, label: 'finder.change', color: 'blue', recommendationKey: 'finder.recommendation_change', link: '/booking' },
  { id: 'repair', icon: Wrench, label: 'finder.repair', color: 'amber', recommendationKey: 'finder.recommendation_repair', link: '/booking' },
  { id: 'mount', icon: Wrench, label: 'finder.mount', color: 'emerald', recommendationKey: 'finder.recommendation_mount', link: '/booking' },
  { id: 'mobile', icon: MapPin, label: 'finder.mobile', color: 'purple', recommendationKey: 'finder.recommendation_mobile', link: '/mobile-service' },
  { id: 'other', icon: HelpCircle, label: 'finder.other', color: 'slate', recommendationKey: 'finder.recommendation_other', link: '/contact' },
];

const COLOR_MAP: Record<string, string> = {
  red: 'border-red-500/50 bg-red-500/10 text-red-400 hover:bg-red-500/20',
  blue: 'border-blue-500/50 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20',
  amber: 'border-amber-500/50 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20',
  emerald: 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20',
  purple: 'border-purple-500/50 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20',
  slate: 'border-slate-500/50 bg-slate-500/10 text-slate-400 hover:bg-slate-500/20',
};

export default function ServiceFinder() {
  const { t } = useLang();
  const [step, setStep] = useState<Step>('vehicle');
  const [vehicle, setVehicle] = useState<'pkw' | 'lkw' | null>(null);
  const [problem, setProblem] = useState<typeof PROBLEMS[0] | null>(null);

  const reset = () => { setStep('vehicle'); setVehicle(null); setProblem(null); };

  const selectVehicle = (v: 'pkw' | 'lkw') => { setVehicle(v); setStep('problem'); };
  const selectProblem = (p: typeof PROBLEMS[0]) => { setProblem(p); setStep('result'); };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 lg:p-8">
        {step === 'vehicle' && (
          <div>
            <h3 className="text-white font-semibold text-center mb-6 text-lg">{t('finder.step_vehicle')}</h3>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => selectVehicle('pkw')}
                className="flex flex-col items-center gap-3 p-6 border-2 border-slate-600 hover:border-blue-500 rounded-xl bg-slate-700/50 hover:bg-blue-500/10 transition-all group"
              >
                <Car className="w-12 h-12 text-slate-400 group-hover:text-blue-400 transition-colors" />
                <span className="text-white font-semibold text-lg">{t('booking.pkw')}</span>
                <span className="text-slate-400 text-sm">{t('finder.pkw_sub')}</span>
              </button>
              <button
                onClick={() => selectVehicle('lkw')}
                className="flex flex-col items-center gap-3 p-6 border-2 border-slate-600 hover:border-blue-500 rounded-xl bg-slate-700/50 hover:bg-blue-500/10 transition-all group"
              >
                <Truck className="w-12 h-12 text-slate-400 group-hover:text-blue-400 transition-colors" />
                <span className="text-white font-semibold text-lg">{t('booking.lkw')}</span>
                <span className="text-slate-400 text-sm">{t('finder.lkw_sub')}</span>
              </button>
            </div>
          </div>
        )}

        {step === 'problem' && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <button onClick={reset} className="text-slate-400 hover:text-white transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="text-white font-semibold text-lg">{t('finder.step_problem')}</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PROBLEMS.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    onClick={() => selectProblem(p)}
                    className={`flex flex-col items-center gap-2 p-4 border-2 rounded-xl transition-all ${COLOR_MAP[p.color]}`}
                  >
                    <Icon className="w-8 h-8" />
                    <span className="text-sm font-medium text-center">{t(p.label)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'result' && problem && (
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <problem.icon className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">{t('finder.recommend')}</h3>
            <p className="text-blue-300 font-semibold text-lg mb-2">{t(problem.recommendationKey)}</p>
            <p className="text-slate-400 text-sm mb-8">
              {vehicle === 'pkw' ? t('finder.for_pkw') : t('finder.for_lkw')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={problem.link}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all"
              >
                {t('finder.continue')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={reset}
                className="px-6 py-3 border border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700 rounded-xl font-medium transition-all"
              >
                {t('finder.restart')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
