import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { LangCode, getTranslation } from '@/lib/translations';

interface LanguageContextType {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'de',
  setLang: () => {},
  t: (k) => k,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  const [lang, setLangState] = useState<LangCode>(() => {
    const saved = localStorage.getItem('em_lang') as LangCode;
    return saved || 'de';
  });

  const setLang = (newLang: LangCode) => {
    setLangState(newLang);
    localStorage.setItem('em_lang', newLang);
  };

  const effectiveLang: LangCode = isAdmin ? 'ro' : lang;
  const t = (key: string) => getTranslation(effectiveLang, key);

  useEffect(() => {
    document.documentElement.lang = effectiveLang;
  }, [effectiveLang]);

  return (
    <LanguageContext.Provider value={{ lang: effectiveLang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
