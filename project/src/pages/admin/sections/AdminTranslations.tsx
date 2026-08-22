import { PageHeader } from '../shared';
import { Languages } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';

export default function AdminTranslations() {
  const { t } = useLang();
  return (
    <div>
      <PageHeader title={t('admin.translations.title')} subtitle={t('admin.translations.subtitle')} />
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <Languages className="w-12 h-12 text-slate-600 mx-auto mb-4" />
        <p className="text-slate-400 text-sm">{t('admin.translations.info')}</p>
        <p className="text-slate-500 text-xs mt-2">{t('admin.translations.info')}</p>
      </div>
    </div>
  );
}
