import { useState } from 'react';
import { Loader, CheckCircle, Link as LinkIcon } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

export default function TireSales() {
  const { t, lang } = useLang();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', phone: '', email: '', vehicleMake: '', vehicleModel: '', vehicleYear: '',
    tireSize: '', tireType: 'summer', vehicleType: 'pkw', quantity: 4, message: '',
  });

  const handleSubmit = async () => {
    setSubmitting(true);
    const { error } = await supabase.from('tire_quote_requests').insert({
      first_name: form.firstName, last_name: form.lastName, phone: form.phone, email: form.email || null,
      vehicle_make: form.vehicleMake || null, vehicle_model: form.vehicleModel || null, vehicle_year: form.vehicleYear || null,
      tire_size: form.tireSize || null, tire_type: form.tireType, vehicle_type: form.vehicleType,
      quantity: form.quantity, message: form.message || null, status: 'new', customer_language: lang,
    });
    if (!error) {
      await supabase.from('notifications').insert({
        type: 'tire_quote',
        title: `${t('notification.tire.title')}: ${form.firstName} ${form.lastName}`,
        body: `${t('notification.tire.size')}: ${form.tireSize || '–'} | ${t('notification.tire.type')}: ${form.tireType} | ${t('notification.tire.quantity')}: ${form.quantity} | ${t('notification.tire.phone')}: ${form.phone}`,
        related_type: 'tire_quote',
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
          <h1 className="text-2xl font-bold text-white mb-3">{t('tires.success')}</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">{t('tires.title')}</h1>
          <p className="text-slate-400 text-lg">{t('tires.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { key: 'summer', label: t('tires.summer'), emoji: '☀️' },
            { key: 'winter', label: t('tires.winter'), emoji: '❄️' },
            { key: 'allseason', label: t('tires.allseason'), emoji: '🌤️' },
          ].map(({ key, label, emoji }) => (
            <button key={key} onClick={() => setForm(f => ({ ...f, tireType: key }))}
              className={`p-6 border-2 rounded-2xl transition-all text-center ${form.tireType === key ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-blue-500/50 bg-slate-800/50'}`}>
              <div className="text-3xl mb-2">{emoji}</div>
              <div className="text-white font-semibold">{label}</div>
            </button>
          ))}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={t('booking.firstname')} value={form.firstName} onChange={v => setForm(f => ({ ...f, firstName: v }))} required />
            <Field label={t('booking.lastname')} value={form.lastName} onChange={v => setForm(f => ({ ...f, lastName: v }))} required />
            <Field label={t('booking.phone')} value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} type="tel" required />
            <Field label={t('booking.email')} value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} type="email" />
            <Field label={t('tires.make')} value={form.vehicleMake} onChange={v => setForm(f => ({ ...f, vehicleMake: v }))} />
            <Field label={t('tires.model')} value={form.vehicleModel} onChange={v => setForm(f => ({ ...f, vehicleModel: v }))} />
            <Field label={t('tires.year')} value={form.vehicleYear} onChange={v => setForm(f => ({ ...f, vehicleYear: v }))} />
            <Field label={t('tires.size')} value={form.tireSize} onChange={v => setForm(f => ({ ...f, tireSize: v }))} placeholder={t('tires.size_placeholder')} />
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('tires.vehicle')}</label>
              <select value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm">
                <option value="pkw">{t('vehicle.pkw')}</option>
                <option value="lkw">{t('vehicle.lkw')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('tires.quantity')}</label>
              <input type="number" min={1} max={20} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: parseInt(e.target.value) || 1 }))}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-400 mb-1.5">{t('booking.message')}</label>
              <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} rows={3}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm resize-none" />
            </div>
          </div>
          <button onClick={handleSubmit} disabled={submitting || !form.firstName || !form.lastName || !form.phone}
            className="w-full mt-6 py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2">
            {submitting ? <Loader className="w-5 h-5 animate-spin" /> : <LinkIcon className="w-5 h-5" />}
            {t('tires.request')}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required, placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; placeholder?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1.5">{label} {required && <span className="text-red-400">*</span>}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} required={required} placeholder={placeholder}
        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none transition-colors text-sm" />
    </div>
  );
}
