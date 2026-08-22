import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, CalendarDays, Clock, Palmtree, Truck, Package,
  Bell, Wrench, FileText, Image, Images, Palette, Languages, Building2,
  HelpCircle, BarChart3, ScrollText, Settings, LogOut, Menu, X
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import AdminOverview from './sections/AdminOverview';
import AdminAppointments from './sections/AdminAppointments';
import AdminCalendar from './sections/AdminCalendar';
import AdminAvailability from './sections/AdminAvailability';
import AdminVacations from './sections/AdminVacations';
import AdminMobileRequests from './sections/AdminMobileRequests';
import AdminTireQuotes from './sections/AdminTireQuotes';
import AdminNotifications from './sections/AdminNotifications';
import AdminServices from './sections/AdminServices';
import AdminContent from './sections/AdminContent';
import AdminImages from './sections/AdminImages';
import AdminGallery from './sections/AdminGallery';
import AdminBranding from './sections/AdminBranding';
import AdminTranslations from './sections/AdminTranslations';
import AdminCompany from './sections/AdminCompany';
import AdminFAQ from './sections/AdminFAQ';
import AdminStatistics from './sections/AdminStatistics';
import AdminAuditLog from './sections/AdminAuditLog';
import AdminSettings from './sections/AdminSettings';

export default function AdminLayout() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate('/admin/login');
  }, [user, isAdmin, loading, navigate]);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="text-slate-400">{t('admin.loading')}</div></div>;
  }
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace />;

  const menuItems = [
    { to: '/admin', label: t('admin.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/appointments', label: t('admin.appointments'), icon: Calendar },
    { to: '/admin/calendar', label: t('admin.calendar'), icon: CalendarDays },
    { to: '/admin/availability', label: t('admin.availability'), icon: Clock },
    { to: '/admin/vacations', label: t('admin.vacations'), icon: Palmtree },
    { to: '/admin/mobile', label: t('admin.mobile_requests'), icon: Truck },
    { to: '/admin/tire-quotes', label: t('admin.tire_quotes'), icon: Package },
    { to: '/admin/notifications', label: t('admin.notifications'), icon: Bell },
    { to: '/admin/services', label: t('admin.services'), icon: Wrench },
    { to: '/admin/content', label: t('admin.content'), icon: FileText },
    { to: '/admin/images', label: t('admin.images'), icon: Image },
    { to: '/admin/gallery', label: t('admin.gallery'), icon: Images },
    { to: '/admin/branding', label: t('admin.branding'), icon: Palette },
    { to: '/admin/translations', label: t('admin.translations'), icon: Languages },
    { to: '/admin/company', label: t('admin.company'), icon: Building2 },
    { to: '/admin/faq', label: t('admin.faq'), icon: HelpCircle },
    { to: '/admin/statistics', label: t('admin.statistics'), icon: BarChart3 },
    { to: '/admin/audit', label: t('admin.audit'), icon: ScrollText },
    { to: '/admin/settings', label: t('admin.settings'), icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-slate-900 border-r border-slate-800 z-40 transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 border-b border-slate-800">
          <Link to="/admin" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm">EM Reifenservice</div>
              <div className="text-blue-400 text-xs">{t('admin.panel')}</div>
            </div>
          </Link>
        </div>
        <nav className="px-3 pb-3 overflow-y-auto h-[calc(100vh-220px)] space-y-0.5">
          {menuItems.map(({ to, label, icon: Icon, end }) => {
            const isActive = end ? location.pathname === to : location.pathname.startsWith(to);
            return (
            <Link key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
              <Icon className="w-4 h-4 flex-shrink-0" /> {label}
            </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
            <button onClick={() => signOut()} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-30 lg:hidden" />}

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 bg-slate-900 border-b border-slate-800 px-4 py-3 flex items-center justify-between z-20">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-400"><Menu className="w-6 h-6" /></button>
          <span className="text-white font-semibold text-sm">{t('admin.dashboard_mobile')}</span>
        </header>
        <div className="p-4 lg:p-8">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route path="calendar" element={<AdminCalendar />} />
            <Route path="availability" element={<AdminAvailability />} />
            <Route path="vacations" element={<AdminVacations />} />
            <Route path="mobile" element={<AdminMobileRequests />} />
            <Route path="tire-quotes" element={<AdminTireQuotes />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="images" element={<AdminImages />} />
            <Route path="gallery" element={<AdminGallery />} />
            <Route path="branding" element={<AdminBranding />} />
            <Route path="translations" element={<AdminTranslations />} />
            <Route path="company" element={<AdminCompany />} />
            <Route path="faq" element={<AdminFAQ />} />
            <Route path="statistics" element={<AdminStatistics />} />
            <Route path="audit" element={<AdminAuditLog />} />
            <Route path="settings" element={<AdminSettings />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
