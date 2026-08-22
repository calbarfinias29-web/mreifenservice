import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, Phone, MessageCircle, ChevronDown, Wrench } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { useCompany } from '@/contexts/CompanyContext';
import { LANGUAGES, LangCode } from '@/lib/translations';
import { phoneValue, whatsappHref } from '@/lib/contact';

export default function Header() {
  const { t, lang, setLang } = useLang();
  const { info } = useCompany();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/services', label: t('nav.services') },
    { to: '/mobile-service', label: t('nav.mobile') },
    { to: '/tire-sales', label: t('nav.tires') },
    { to: '/about', label: t('nav.about') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/contact', label: t('nav.contact') },
  ];

  const currentLang = LANGUAGES.find(l => l.code === lang);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-slate-900 shadow-2xl' : 'bg-slate-900/95 backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            {info.logo_url ? (
              <img src={info.logo_url} alt="Logo" className="w-10 h-10 object-contain rounded-xl" />
            ) : (
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                <Wrench className="w-5 h-5 text-white" />
              </div>
            )}
            <div>
              <div className="text-white font-bold text-lg leading-tight">
                {info.company_name || t('company.name')}
              </div>
              <div className="text-blue-400 text-xs font-medium tracking-wide hidden sm:block">
                {t('company.tagline')}
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'text-white bg-blue-600/20 text-blue-300'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <div ref={langRef} className="relative hidden sm:block">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors text-sm"
              >
                <Globe className="w-4 h-4" />
                <span>{currentLang?.flag}</span>
                <span className="hidden md:block">{currentLang?.nativeName}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
              </button>

              {langOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="max-h-72 overflow-y-auto">
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.code}
                        onClick={() => { setLang(l.code as LangCode); setLangOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                          lang === l.code
                            ? 'bg-blue-600/20 text-blue-300'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="text-base">{l.flag}</span>
                        <span>{l.nativeName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Phone */}
            <a
              href={`tel:${phoneValue(info.phone)}`}
              aria-label={t('contact.call')}
              className="hidden md:flex items-center gap-2 px-3 py-2 text-slate-300 hover:text-white transition-colors text-sm"
            >
              <Phone className="w-4 h-4" />
              <span className="hidden xl:inline">{t('contact.call')}</span>
            </a>
            <a
              href={whatsappHref(info.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('contact.whatsapp')}
              className="hidden md:flex items-center gap-2 px-3 py-2 text-emerald-400 hover:text-emerald-300 transition-colors text-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden xl:inline">{t('contact.whatsapp')}</span>
            </a>

            {/* Booking CTA */}
            <Link
              to="/booking"
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25"
            >
              {t('nav.booking')}
            </Link>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-slate-900 border-t border-slate-800">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`block px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-blue-600/20 text-blue-300'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <a href={`tel:${phoneValue(info.phone)}`} className="flex items-center justify-center gap-2 px-3 py-3 bg-emerald-600 text-white rounded-lg text-sm font-semibold">
                <Phone className="w-4 h-4" /> {t('contact.call')}
              </a>
              <a href={whatsappHref(info.whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-3 py-3 bg-emerald-700 text-white rounded-lg text-sm font-semibold">
                <MessageCircle className="w-4 h-4" /> {t('contact.whatsapp')}
              </a>
            </div>
            <Link
              to="/booking"
              className="block px-4 py-3 bg-blue-600 text-white rounded-lg text-sm font-semibold text-center mt-2"
            >
              {t('nav.booking')}
            </Link>

            {/* Mobile Language Selector */}
            <div className="pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-500 px-4 mb-2 uppercase tracking-wider">{t('common.language')}</div>
              <div className="grid grid-cols-2 gap-1">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code as LangCode); setMenuOpen(false); }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                      lang === l.code
                        ? 'bg-blue-600/20 text-blue-300'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{l.flag}</span>
                    <span>{l.nativeName}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
