import { useState, useEffect } from 'react';
import { CheckCircle, Calendar, Clock, Car, Truck, ChevronLeft, ChevronRight, AlertCircle, Loader } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';
import { useAvailability } from '@/hooks/useAvailability';

interface Service { id: string; name_de: string; name_en: string | null; name_ro: string | null; service_type: string; duration_minutes: number; }

type Step = 'service' | 'vehicle' | 'datetime' | 'details' | 'confirm' | 'success';

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export default function Booking() {
  const { t, lang } = useLang();
  const { getAvailableSlots, checkSlotAvailability } = useAvailability();

  const MONTHS = t('booking.calendar.months').split(',');
  const DAYS = t('booking.calendar.days').split(',');

  const [step, setStep] = useState<Step>('service');
  const [services, setServices] = useState<Service[]>([]);
  const [bookingsEnabled, setBookingsEnabled] = useState(true);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [vehicleType, setVehicleType] = useState<'pkw' | 'lkw'>('pkw');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [dayStatus, setDayStatus] = useState<'open' | 'closed' | 'vacation' | null>(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', licensePlate: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [appointmentToken, setAppointmentToken] = useState('');

  useEffect(() => {
    Promise.all([
      supabase.from('services').select('id, name_de, name_en, name_ro, service_type, duration_minutes').eq('is_active', true).order('sort_order'),
      supabase.from('admin_settings').select('key, value').eq('key', 'online_bookings_enabled').maybeSingle()
    ]).then(([{ data: svcData }, { data: setting }]) => {
      setServices(svcData || []);
      setBookingsEnabled(setting?.value !== 'false');
    });
  }, []);

  const loadSlots = async (dateStr: string) => {
    if (!selectedService) return;
    setSlotsLoading(true);
    const { slots: s, dayStatus: ds } = await getAvailableSlots(dateStr, selectedService.duration_minutes);
    setSlots(s);
    setDayStatus(ds);
    setSlotsLoading(false);
    setSelectedTime('');
  };

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDayClick = (day: number) => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const clicked = new Date(year, month, day);
    if (clicked < today) return;
    setSelectedDate(dateStr);
    loadSlots(dateStr);
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    setSubmitting(true);
    setError('');

    const available = await checkSlotAvailability(selectedDate, selectedTime, selectedService.duration_minutes);
    if (!available) {
      setError(t('booking.unavailable'));
      setSubmitting(false);
      return;
    }

    const endTime = addMinutes(selectedTime, selectedService.duration_minutes);
    const serviceName = lang === 'ro' && selectedService.name_ro ? selectedService.name_ro : lang === 'en' && selectedService.name_en ? selectedService.name_en : selectedService.name_de;

    const { data, error: err } = await supabase.from('appointments').insert({
      first_name: form.firstName,
      last_name: form.lastName,
      phone: form.phone,
      email: form.email,
      vehicle_type: vehicleType,
      license_plate: form.licensePlate || null,
      service_id: selectedService.id,
      service_name: serviceName,
      appointment_date: selectedDate,
      appointment_time: selectedTime,
      end_time: endTime,
      message: form.message || null,
      status: 'pending',
      customer_language: lang,
    }).select('token').single();

    if (err || !data) {
      setError(t('common.error'));
      setSubmitting(false);
      return;
    }

    // Create notification for admin
    await supabase.from('notifications').insert({
      type: 'new_appointment',
      title: `${t('notification.booking.title')}: ${form.firstName} ${form.lastName}`,
      body: `${t('notification.booking.service')}: ${serviceName} | ${t('notification.booking.date')}: ${selectedDate} | ${t('notification.booking.time')}: ${selectedTime} | ${t('notification.booking.phone')}: ${form.phone}`,
      related_id: data.token,
      related_type: 'appointment',
    });

    setAppointmentToken(data.token);
    setStep('success');
    setSubmitting(false);
  };

  if (!bookingsEnabled) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-amber-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-3">{t('booking.disabled.title')}</h1>
          <p className="text-slate-400 mb-6">{t('booking.disabled')}</p>
        </div>
      </div>
    );
  }

  const steps: Step[] = ['service', 'vehicle', 'datetime', 'details', 'confirm'];
  const stepLabels = [t('booking.step.service'), t('booking.step.vehicle'), t('booking.step.datetime'), t('booking.step.details'), t('booking.step.confirm')];
  const currentStepIdx = steps.indexOf(step);

  return (
    <div className="min-h-screen bg-slate-950 py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {step !== 'success' && (
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-white mb-2">{t('booking.title')}</h1>
            <p className="text-slate-400">{t('booking.subtitle')}</p>

            {/* Progress */}
            <div className="mt-8 flex items-center gap-2">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
                    i < currentStepIdx ? 'bg-blue-600 text-white' :
                    i === currentStepIdx ? 'bg-blue-600 text-white ring-4 ring-blue-600/30' :
                    'bg-slate-800 text-slate-500'
                  }`}>
                    {i < currentStepIdx ? '✓' : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 ${i < currentStepIdx ? 'bg-blue-600' : 'bg-slate-700'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {stepLabels.map((label, i) => (
                <span key={label} className={`text-xs ${i === currentStepIdx ? 'text-blue-400 font-medium' : 'text-slate-500'}`}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:p-8">
          {/* Step 1: Service */}
          {step === 'service' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">{t('booking.step.service')}</h2>
              <div className="grid grid-cols-1 gap-3">
                {services.filter(s => s.service_type !== 'tire_sales').map((svc) => (
                  <button
                    key={svc.id}
                    onClick={() => { setSelectedService(svc); setStep('vehicle'); }}
                    className="flex items-center justify-between p-4 border-2 border-slate-700 hover:border-blue-500 rounded-xl bg-slate-800/50 hover:bg-blue-500/5 transition-all group text-left"
                  >
                    <div>
                      <div className="text-white font-medium group-hover:text-blue-300 transition-colors">
                        {lang === 'ro' && svc.name_ro ? svc.name_ro : lang === 'en' && svc.name_en ? svc.name_en : svc.name_de}
                      </div>
                      <div className="text-slate-400 text-sm mt-0.5">
                        {svc.service_type.toUpperCase()} · {svc.duration_minutes} {t('booking.minutes')}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Vehicle */}
          {step === 'vehicle' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">{t('booking.step.vehicle')}</h2>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { value: 'pkw' as const, icon: Car, label: t('booking.pkw'), sub: t('finder.pkw_sub') },
                  { value: 'lkw' as const, icon: Truck, label: t('booking.lkw'), sub: t('finder.lkw_sub') },
                ].map(({ value, icon: Icon, label, sub }) => (
                  <button
                    key={value}
                    onClick={() => { setVehicleType(value); setStep('datetime'); }}
                    className={`flex flex-col items-center gap-3 p-6 border-2 rounded-xl transition-all ${
                      vehicleType === value ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-blue-500/50 bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-10 h-10 text-blue-400" />
                    <div className="text-center">
                      <div className="text-white font-semibold">{label}</div>
                      <div className="text-slate-400 text-sm">{sub}</div>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep('service')} className="mt-6 flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                <ChevronLeft className="w-4 h-4" /> {t('booking.back')}
              </button>
            </div>
          )}

          {/* Step 3: Date & Time */}
          {step === 'datetime' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">{t('booking.step.datetime')}</h2>
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Calendar */}
                <div className="flex-1">
                  <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={() => setCalendarDate(d => new Date(d.getFullYear(), d.getMonth() - 1))}
                        className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-white font-medium text-sm">
                        {MONTHS[calendarDate.getMonth()]} {calendarDate.getFullYear()}
                      </span>
                      <button
                        onClick={() => setCalendarDate(d => new Date(d.getFullYear(), d.getMonth() + 1))}
                        className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    {/* Day Labels */}
                    <div className="grid grid-cols-7 mb-2">
                      {DAYS.map(d => (
                        <div key={d} className="text-center text-xs font-medium text-slate-500 py-1">{d}</div>
                      ))}
                    </div>
                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {Array.from({ length: firstDayOfMonth(calendarDate.getFullYear(), calendarDate.getMonth()) }).map((_, i) => (
                        <div key={`empty-${i}`} />
                      ))}
                      {Array.from({ length: daysInMonth(calendarDate.getFullYear(), calendarDate.getMonth()) }).map((_, i) => {
                        const day = i + 1;
                        const dateStr = `${calendarDate.getFullYear()}-${String(calendarDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const today = new Date(); today.setHours(0, 0, 0, 0);
                        const dayDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), day);
                        const isPast = dayDate < today;
                        const isSelected = dateStr === selectedDate;
                        return (
                          <button
                            key={day}
                            disabled={isPast}
                            onClick={() => handleDayClick(day)}
                            className={`h-9 w-full flex items-center justify-center rounded-lg text-sm transition-all ${
                              isSelected ? 'bg-blue-600 text-white font-semibold' :
                              isPast ? 'text-slate-700 cursor-not-allowed' :
                              'text-slate-300 hover:bg-slate-700 hover:text-white'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-600 rounded-full inline-block" /> {t('booking.calendar.selected')}</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-slate-700 rounded-full inline-block" /> {t('booking.calendar.past')}</span>
                  </div>
                </div>

                {/* Time Slots */}
                <div className="flex-1">
                  {!selectedDate ? (
                    <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                      <div className="text-center">
                        <Calendar className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                        <p>{t('booking.select.date')}</p>
                      </div>
                    </div>
                  ) : slotsLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <Loader className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                  ) : dayStatus === 'closed' || dayStatus === 'vacation' ? (
                    <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center">
                      <div>
                        <Clock className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                        <p className="text-red-400 font-medium">{t('common.closed')}</p>
                        <p className="mt-1">{dayStatus === 'vacation' ? t('booking.vacation') : t('booking.closed_day')}</p>
                      </div>
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-500 text-sm text-center">
                      <div>
                        <AlertCircle className="w-10 h-10 mx-auto mb-3 text-slate-600" />
                        <p>{t('booking.no_slots')}</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-white font-medium text-sm mb-3">
                        {t('booking.slots_for')} {selectedDate.split('-').reverse().join('.')}
                      </h3>
                      <div className="grid grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
                        {slots.map(({ time, available }) => (
                          <button
                            key={time}
                            disabled={!available}
                            onClick={() => setSelectedTime(time)}
                            className={`py-2.5 px-1 rounded-lg text-sm font-medium transition-all text-center ${
                              time === selectedTime ? 'bg-blue-600 text-white' :
                              available ? 'bg-slate-800 text-slate-300 hover:bg-blue-500/20 hover:text-blue-300 border border-slate-700 hover:border-blue-500/50' :
                              'bg-red-500/10 text-red-400/50 border border-red-500/20 cursor-not-allowed line-through'
                            }`}
                          >
                            {time}
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-600 rounded-full inline-block" /> {t('common.available')}</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-red-500/30 rounded-full inline-block" /> {t('common.unavailable')}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep('vehicle')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                  <ChevronLeft className="w-4 h-4" /> {t('booking.back')}
                </button>
                <button
                  disabled={!selectedDate || !selectedTime}
                  onClick={() => setStep('details')}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-semibold transition-colors flex items-center gap-2"
                >
                  {t('booking.next')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Details */}
          {step === 'details' && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">{t('booking.step.details')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'firstName', label: t('booking.firstname'), type: 'text', required: true, colSpan: false },
                  { key: 'lastName', label: t('booking.lastname'), type: 'text', required: true, colSpan: false },
                  { key: 'phone', label: t('booking.phone'), type: 'tel', required: true, colSpan: false },
                  { key: 'email', label: t('booking.email'), type: 'email', required: true, colSpan: false },
                  { key: 'licensePlate', label: t('booking.plate'), type: 'text', required: false, colSpan: false },
                ].map(({ key, label, type, required }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-slate-400 mb-1.5">
                      {label} {required && <span className="text-red-400">*</span>}
                    </label>
                    <input
                      type={type}
                      value={form[key as keyof typeof form]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white placeholder-slate-500 outline-none transition-colors text-sm"
                      required={required}
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">
                    {t('booking.message')}
                  </label>
                  <textarea
                    value={form.message}
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white placeholder-slate-500 outline-none transition-colors text-sm resize-none"
                  />
                </div>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep('datetime')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                  <ChevronLeft className="w-4 h-4" /> {t('booking.back')}
                </button>
                <button
                  disabled={!form.firstName || !form.lastName || !form.phone || !form.email}
                  onClick={() => setStep('confirm')}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-semibold transition-colors flex items-center gap-2"
                >
                  {t('booking.next')} <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Confirm */}
          {step === 'confirm' && selectedService && (
            <div>
              <h2 className="text-xl font-bold text-white mb-6">{t('booking.step.confirm')}</h2>
              <div className="space-y-3 mb-8">
                {[
                  { label: t('booking.confirm.service'), value: lang === 'ro' && selectedService.name_ro ? selectedService.name_ro : lang === 'en' && selectedService.name_en ? selectedService.name_en : selectedService.name_de },
                  { label: t('booking.confirm.vehicle'), value: vehicleType.toUpperCase() },
                  { label: t('booking.confirm.date'), value: selectedDate.split('-').reverse().join('.') },
                  { label: t('booking.confirm.time'), value: `${selectedTime} (ca. ${selectedService.duration_minutes} ${t('booking.minutes')})` },
                  { label: t('booking.confirm.name'), value: `${form.firstName} ${form.lastName}` },
                  { label: t('booking.confirm.phone'), value: form.phone },
                  { label: t('booking.confirm.email'), value: form.email },
                  ...(form.licensePlate ? [{ label: t('booking.confirm.plate'), value: form.licensePlate }] : []),
                  ...(form.message ? [{ label: t('booking.confirm.message'), value: form.message }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-slate-800">
                    <span className="text-slate-400 text-sm">{label}</span>
                    <span className="text-white text-sm font-medium text-right max-w-[60%]">{value}</span>
                  </div>
                ))}
              </div>
              <p className="text-slate-400 text-sm mb-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                {t('booking.confirm.note')}
              </p>
              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                  {error}
                </div>
              )}
              <div className="flex items-center justify-between">
                <button onClick={() => setStep('details')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
                  <ChevronLeft className="w-4 h-4" /> {t('booking.back')}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold transition-colors flex items-center gap-2"
                >
                  {submitting ? <Loader className="w-4 h-4 animate-spin" /> : null}
                  {t('booking.submit')}
                </button>
              </div>
            </div>
          )}

          {/* Success */}
          {step === 'success' && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-emerald-600/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-emerald-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-3">{t('booking.success.title')}</h2>
              <p className="text-slate-400 mb-8 max-w-sm mx-auto">{t('booking.success.desc')}</p>
              <div className="bg-slate-800 rounded-xl p-4 mb-8 text-sm">
                <p className="text-slate-400 mb-1">{t('booking.success.code')}</p>
                <p className="text-blue-300 font-mono text-xs break-all">{appointmentToken.slice(0, 16)}...</p>
                <p className="text-slate-500 text-xs mt-2">{t('booking.success.code_hint')}</p>
              </div>
              <button
                onClick={() => { setStep('service'); setSelectedService(null); setSelectedDate(''); setSelectedTime(''); setForm({ firstName: '', lastName: '', phone: '', email: '', licensePlate: '', message: '' }); }}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-colors"
              >
                {t('booking.new_appointment')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
