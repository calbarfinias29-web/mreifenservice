import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AlertTriangle, Calendar, MapPin, Loader, CheckCircle, Navigation } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

export default function MobileService() {
  const { t, lang } = useLang();
  const [params] = useSearchParams();
  const isImmediate = params.get('mode') === 'immediate';

  const [mode, setMode] = useState<'choose' | 'form'>('choose');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'detecting' | 'success' | 'denied'>('idle');
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', email: '', vehicleType: 'pkw', licensePlate: '',
    problemType: '', description: '', address: '', gpsLat: null as number | null, gpsLng: null as number | null,
  });

  useEffect(() => { if (isImmediate) { setMode('form'); } }, [isImmediate]);

  const requestGps = () => {
    setGpsStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, gpsLat: pos.coords.latitude, gpsLng: pos.coords.longitude }));
        setGpsStatus('success');
      },
      () => setGpsStatus('denied')
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const { error } = await supabase.from('mobile_requests').insert({
      first_name: form.firstName, last_name: form.lastName, phone: form.phone, email: form.email || null,
      vehicle_type: form.vehicleType, license_plate: form.licensePlate || null,
      problem_type: form.problemType || null, description: form.description || null,
      address: form.address || null, gps_lat: form.gpsLat, gps_lng: form.gpsLng,
      is_urgent: true, is_immediate: isImmediate || mode === 'form',
      status: 'new',
      customer_language: lang,
    });
    if (!error) {
      await supabase.from('notifications').insert({
        type: 'urgent_mobile',
        title: `${t('notification.mobile.title')}: ${form.firstName} ${form.lastName}`,
        body: `${t('notification.mobile.problem')}: ${form.problemType || '–'} | ${t('notification.mobile.phone')}: ${form.phone} | ${t('notification.mobile.address')}: ${form.address || t('notification.mobile.gps')}`,
        related_type: 'mobile_request',
      });
      setSuccess(true);
    }
    setSubmitting(false);
  };

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-3">{t('mobile.success')}</h1>
          <Link to="/" className="mt-6 inline-block px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-colors">{t('mobile.home_link')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">{t('mobile.title')}</h1>
          <p className="text-slate-400 text-lg">{t('mobile.subtitle')}</p>
        </div>

        {mode === 'choose' && !isImmediate && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button onClick={() => setMode('form')}
              className="p-8 border-2 border-red-500/50 bg-red-500/10 hover:bg-red-500/20 rounded-2xl transition-all group">
              <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-white font-bold text-xl mb-2">{t('mobile.immediate')}</h3>
              <p className="text-slate-400 text-sm">{t('mobile.immediate_desc')}</p>
            </button>
            <button onClick={() => setMode('form')}
              className="p-8 border-2 border-blue-500/50 bg-blue-500/10 hover:bg-blue-500/20 rounded-2xl transition-all group">
              <Calendar className="w-12 h-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-white font-bold text-xl mb-2">{t('mobile.schedule')}</h3>
              <p className="text-slate-400 text-sm">{t('mobile.schedule_desc')}</p>
            </button>
          </div>
        )}

        {mode === 'form' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8">
            {isImmediate && (
              <div className="mb-6 flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <span className="text-red-400 font-semibold text-sm">{t('mobile.urgent.badge')}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label={t('booking.firstname')} value={form.firstName} onChange={v => setForm(f => ({ ...f, firstName: v }))} required />
              <Input label={t('booking.lastname')} value={form.lastName} onChange={v => setForm(f => ({ ...f, lastName: v }))} required />
              <Input label={t('booking.phone')} value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} type="tel" required />
              <Input label={t('mobile.email')} value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} type="email" />
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('mobile.vehicle')}</label>
                <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm">
                  <option value="pkw">{t('vehicle.pkw')}</option>
                  <option value="lkw">{t('vehicle.lkw')}</option>
                </select>
              </div>
              <Input label={t('mobile.plate')} value={form.licensePlate} onChange={v => setForm(f => ({ ...f, licensePlate: v }))} />
              <Input label={t('mobile.problem')} value={form.problemType} onChange={v => setForm(f => ({ ...f, problemType: v }))} />
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('mobile.description')}</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm resize-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('mobile.address')}</label>
                <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} rows={2}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm resize-none" />
              </div>
            </div>

            <div className="mt-4">
              <button onClick={requestGps}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/30 text-blue-300 rounded-xl text-sm font-medium transition-colors">
                <MapPin className="w-4 h-4" />
                {gpsStatus === 'detecting' ? t('mobile.gps.detecting') : gpsStatus === 'success' ? t('mobile.gps.success') : t('mobile.gps')}
              </button>
              {gpsStatus === 'denied' && <p className="text-amber-400 text-xs mt-2">{t('mobile.gps.denied')}</p>}
              {gpsStatus === 'success' && form.gpsLat && form.gpsLng && (
                <a href={`https://maps.google.com/?q=${form.gpsLat},${form.gpsLng}`} target="_blank" rel="noopener noreferrer"
                  className="ml-3 inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 rounded-xl text-sm font-medium transition-colors">
                  <Navigation className="w-4 h-4" />
                  {t('mobile.route')}
                </a>
              )}
            </div>

            <button onClick={handleSubmit} disabled={submitting || !form.firstName || !form.lastName || !form.phone}
              className="w-full mt-6 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2">
              {submitting ? <Loader className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5" />}
              {t('mobile.submit')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1.5">{label} {required && <span className="text-red-400">*</span>}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} required={required}
        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none transition-colors text-sm" />
    </div>
  );
}
