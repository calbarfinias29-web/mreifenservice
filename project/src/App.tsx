import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { LanguageProvider, useLang } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { CompanyProvider, useCompany } from '@/contexts/CompanyContext';
import Layout from '@/components/layout/Layout';
import Home from '@/pages/Home';
import Booking from '@/pages/Booking';
import Services from '@/pages/Services';
import MobileService from '@/pages/MobileService';
import TireSales from '@/pages/TireSales';
import About from '@/pages/About';
import Gallery from '@/pages/Gallery';
import Contact from '@/pages/Contact';
import FAQ from '@/pages/FAQ';
import Impressum from '@/pages/Impressum';
import Datenschutz from '@/pages/Datenschutz';
import CookieSettings from '@/pages/CookieSettings';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminLayout from '@/pages/admin/AdminLayout';

function NotFound() {
  const { t } = useLang();
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <p className="text-slate-400">{t('common.notFound')}</p>
      </div>
    </div>
  );
}

function FaviconUpdater() {
  const { info } = useCompany();
  useEffect(() => {
    if (info.favicon_url) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = info.favicon_url;
    }
  }, [info.favicon_url]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CompanyProvider>
            <FaviconUpdater />
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="services" element={<Services />} />
                <Route path="mobile-service" element={<MobileService />} />
                <Route path="tire-sales" element={<TireSales />} />
                <Route path="booking" element={<Booking />} />
                <Route path="about" element={<About />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="contact" element={<Contact />} />
                <Route path="faq" element={<FAQ />} />
                <Route path="impressum" element={<Impressum />} />
                <Route path="datenschutz" element={<Datenschutz />} />
                <Route path="cookie-settings" element={<CookieSettings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/*" element={<AdminLayout />} />
            </Routes>
          </CompanyProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
