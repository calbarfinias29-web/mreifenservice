import { Globe } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { LANGUAGES, LangCode } from '@/lib/translations';

export default function AdminLangSelector({ variant = 'sidebar' }: { variant?: 'sidebar' | 'header' | 'settings' }) {
  const { lang, setLang } = useLang();
  const current = LANGUAGES.find(l => l.code === lang);

  if (variant === 'header') {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-base">{current?.flag}</span>
        <select
          value={lang}
          onChange={e => setLang(e.target.value as LangCode)}
          className="bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg px-2 py-1.5 outline-none focus:border-blue-500 cursor-pointer"
        >
          {LANGUAGES.map(l => (
            <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
          ))}
        </select>
      </div>
    );
  }

  if (variant === 'settings') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {LANGUAGES.map(l => (
          <button key={l.code} onClick={() => setLang(l.code as LangCode)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${lang === l.code ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' : 'text-slate-300 hover:bg-slate-800 border border-transparent'}`}>
            <span className="text-base">{l.flag}</span>
            <span>{l.nativeName}</span>
            {lang === l.code && <span className="ml-auto text-blue-400">✓</span>}
          </button>
        ))}
      </div>
    );
  }

  // sidebar variant — prominent, always visible, native select
  return (
    <div className="bg-blue-600/10 border border-blue-500/30 rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <Globe className="w-4 h-4 text-blue-400" />
        <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider">Language / Sprache / Limbă</span>
      </div>
      <select
        value={lang}
        onChange={e => setLang(e.target.value as LangCode)}
        className="w-full bg-slate-800 border border-slate-600 text-white text-sm rounded-lg px-3 py-2.5 outline-none focus:border-blue-500 cursor-pointer font-medium"
      >
        {LANGUAGES.map(l => (
          <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>
        ))}
      </select>
    </div>
  );
}
