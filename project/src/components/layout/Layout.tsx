import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import MobileCTA from './MobileCTA';
import CookieBanner from '@/components/CookieBanner';

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Header />
      <main className="flex-1 pt-16 lg:pt-20 pb-20 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileCTA />
      <CookieBanner />
    </div>
  );
}
