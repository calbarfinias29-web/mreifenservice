import { useState, useEffect } from 'react';
import { Loader, Save, ToggleLeft, ToggleRight, Lock, KeyRound, LogOut, AlertCircle, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { PageHeader, logAction } from '../shared';

export default function AdminSettings() {
  const { t } = useLang();
  const { user, signOut } = useAuth();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notificationSaving, setNotificationSaving] = useState(false);
  const [emailConfig, setEmailConfig] = useState({ primary: '', secondary: '', sender: '' });
  const [whatsappConfig, setWhatsappConfig] = useState({ phoneNumberId: '', businessAccountId: '' });
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [events, setEvents] = useState<Record<string, { email_enabled: boolean; whatsapp_enabled: boolean }>>({});

  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Reset state
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const SETTING_KEYS = [
    { key: 'online_bookings_enabled', labelKey: 'admin.settings.bookings_enabled', type: 'toggle' },
    { key: 'max_concurrent_appointments', labelKey: 'admin.settings.max_concurrent', type: 'number' },
    { key: 'booking_advance_days', labelKey: 'admin.settings.advance_days', type: 'number' },
    { key: 'min_booking_hours_ahead', labelKey: 'admin.settings.min_hours', type: 'number' },
    { key: 'test_mode', labelKey: 'admin.settings.test_mode', type: 'toggle' },
  ];

  useEffect(() => {
    supabase.from('admin_settings').select('key, value').in('key', SETTING_KEYS.map(s => s.key)).then(({ data }) => {
      const map: Record<string, string> = {};
      (data || []).forEach(r => { if (r.value) map[r.key] = r.value; });
      setValues(map); setLoading(false);
    });
    Promise.all([
      supabase.from('notification_settings').select('channel, enabled, config'),
      supabase.from('notification_events').select('event_type, email_enabled, whatsapp_enabled'),
    ]).then(([settingsResult, eventsResult]) => {
      (settingsResult.data || []).forEach(setting => {
        const config = setting.config && typeof setting.config === 'object' ? setting.config as Record<string, unknown> : {};
        if (setting.channel === 'email') {
          setEmailEnabled(setting.enabled);
          setEmailConfig({ primary: String(config.primary || ''), secondary: String(config.secondary || ''), sender: String(config.sender || '') });
        }
        if (setting.channel === 'whatsapp') {
          setWhatsappEnabled(setting.enabled);
          setWhatsappConfig({ phoneNumberId: String(config.phoneNumberId || ''), businessAccountId: String(config.businessAccountId || '') });
        }
      });
      const eventMap: Record<string, { email_enabled: boolean; whatsapp_enabled: boolean }> = {};
      (eventsResult.data || []).forEach(event => { eventMap[event.event_type] = { email_enabled: event.email_enabled, whatsapp_enabled: event.whatsapp_enabled }; });
      setEvents(eventMap);
    });
  }, []);

  const saveNotificationSettings = async () => {
    setNotificationSaving(true);
    await supabase.from('notification_settings').upsert([
      { channel: 'email', enabled: emailEnabled, config: emailConfig, updated_at: new Date().toISOString(), updated_by: user?.email || null },
      { channel: 'whatsapp', enabled: whatsappEnabled, config: whatsappConfig, updated_at: new Date().toISOString(), updated_by: user?.email || null },
    ], { onConflict: 'channel' });
    await Promise.all(Object.entries(events).map(([event_type, flags]) => supabase.from('notification_events').upsert({ event_type, ...flags, updated_at: new Date().toISOString() }, { onConflict: 'event_type' })));
    setNotificationSaving(false);
  };

  const save = async () => {
    setSaving(true);
    for (const s of SETTING_KEYS) {
      await supabase.from('admin_settings').upsert({ key: s.key, value: values[s.key] || '', updated_at: new Date().toISOString() }, { onConflict: 'key' });
    }
    await logAction(t('admin.settings.system'), 'admin_settings');
    setSaving(false);
  };

  const changePassword = async () => {
    setPwMsg(null);
    if (newPw.length < 8) { setPwMsg({ type: 'error', text: t('admin.security.too_short') }); return; }
    if (newPw !== confirmPw) { setPwMsg({ type: 'error', text: t('admin.security.mismatch') }); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setPwLoading(false);
    if (error) {
      setPwMsg({ type: 'error', text: t('admin.security.error') });
    } else {
      setPwMsg({ type: 'success', text: t('admin.security.changed') });
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
      await logAction(t('admin.security.change'), 'auth');
    }
  };

  const resetPassword = async () => {
    if (!user?.email) return;
    setResetMsg(null);
    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    setResetLoading(false);
    if (error) {
      setResetMsg({ type: 'error', text: t('admin.security.reset_error') });
    } else {
      setResetMsg({ type: 'success', text: t('admin.security.reset_sent') });
    }
  };

  if (loading) return <div className="text-center py-8"><Loader className="w-6 h-6 text-blue-400 animate-spin mx-auto" /></div>;

  return (
    <div>
      <PageHeader title={t('admin.settings')} subtitle={t('admin.settings.subtitle')} />

      {/* System Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-lg">
        {SETTING_KEYS.map(s => (
          <div key={s.key} className="flex items-center justify-between">
            <label className="text-slate-300 text-sm">{t(s.labelKey)}</label>
            {s.type === 'toggle' ? (
              <button onClick={() => setValues(v => ({ ...v, [s.key]: v[s.key] === 'true' ? 'false' : 'true' }))} className="text-slate-400 hover:text-white">
                {values[s.key] === 'true' ? <ToggleRight className="w-8 h-8 text-emerald-400" /> : <ToggleLeft className="w-8 h-8" />}
              </button>
            ) : (
              <input type="number" value={values[s.key] || ''} onChange={e => setValues(v => ({ ...v, [s.key]: e.target.value }))} className="w-24 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm text-center" />
            )}
          </div>
        ))}
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold text-sm">
          {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {t('common.save')}
        </button>
      </div>

      {/* Notification settings */}
      <div className="mt-8 max-w-3xl">
        <h2 className="text-lg font-bold text-white mb-2">Notificări</h2>
        <p className="text-slate-400 text-sm mb-4">Pregătire pentru notificări prin e-mail și WhatsApp. Nicio notificare nu este trimisă până la configurarea unui serviciu extern.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between"><h3 className="text-white font-semibold">E-mail</h3><button onClick={() => setEmailEnabled(value => !value)} className="text-sm text-blue-400">{emailEnabled ? 'Activat' : 'Dezactivat'}</button></div>
            <input value={emailConfig.primary} onChange={e => setEmailConfig(v => ({ ...v, primary: e.target.value }))} placeholder="E-mail administrator principal" className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
            <input value={emailConfig.secondary} onChange={e => setEmailConfig(v => ({ ...v, secondary: e.target.value }))} placeholder="E-mail administrator secundar" className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
            <input value={emailConfig.sender} onChange={e => setEmailConfig(v => ({ ...v, sender: e.target.value }))} placeholder="Adresă expeditor" className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
            <p className="text-xs text-slate-500">Cheia furnizorului de e-mail se configurează ulterior ca secret pe server și nu este salvată aici.</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between"><h3 className="text-white font-semibold">WhatsApp</h3><button onClick={() => setWhatsappEnabled(value => !value)} className="text-sm text-blue-400">{whatsappEnabled ? 'Activat' : 'Dezactivat'}</button></div>
            <input value={whatsappConfig.phoneNumberId} onChange={e => setWhatsappConfig(v => ({ ...v, phoneNumberId: e.target.value }))} placeholder="ID număr telefon" className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
            <input value={whatsappConfig.businessAccountId} onChange={e => setWhatsappConfig(v => ({ ...v, businessAccountId: e.target.value }))} placeholder="ID cont business" className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm" />
            <p className="text-xs text-slate-500">Tokenul API se configurează ulterior ca secret pe server și nu este afișat sau salvat în aplicație.</p>
          </div>
        </div>
        <div className="mt-4 bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-3">Tipuri de notificări</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[['new_appointment', 'Programare nouă'], ['confirmed', 'Programare confirmată'], ['rejected', 'Programare respinsă'], ['cancelled', 'Programare anulată'], ['rescheduled', 'Programare reprogramată']].map(([key, label]) => {
              const flags = events[key] || { email_enabled: true, whatsapp_enabled: false };
              return <div key={key} className="flex items-center justify-between gap-3 text-sm"><span className="text-slate-300">{label}</span><div className="flex gap-3"><label className="text-slate-400"><input type="checkbox" checked={flags.email_enabled} onChange={e => setEvents(v => ({ ...v, [key]: { ...flags, email_enabled: e.target.checked } }))} /> E-mail</label><label className="text-slate-400"><input type="checkbox" checked={flags.whatsapp_enabled} onChange={e => setEvents(v => ({ ...v, [key]: { ...flags, whatsapp_enabled: e.target.checked } }))} /> WhatsApp</label></div></div>;
            })}
          </div>
          <button onClick={saveNotificationSettings} disabled={notificationSaving} className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold text-sm"><Save className="w-4 h-4" /> {notificationSaving ? 'Se salvează...' : 'Salvează notificările'}</button>
        </div>
      </div>

      {/* Integrations */}
      <div className="mt-6 p-4 bg-slate-800/50 border border-slate-700 rounded-xl max-w-lg">
        <h3 className="text-white text-sm font-semibold mb-2">{t('admin.settings.integrations')}</h3>
        <ul className="space-y-1 text-xs text-slate-400">
          <li>{t('admin.settings.int_email')}</li>
          <li>{t('admin.settings.int_whatsapp')}</li>
        </ul>
      </div>

      {/* Security Section */}
      <div className="mt-8 max-w-lg">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-bold text-white">{t('admin.security')}</h2>
        </div>
        <p className="text-slate-400 text-sm mb-4">{t('admin.security.subtitle')}</p>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          {/* Account info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">{t('admin.security.account')}</span>
            <span className="text-white font-medium">{user?.email}</span>
          </div>

          {/* Change Password */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <div className="flex items-center gap-2 text-slate-300 text-sm font-medium">
              <KeyRound className="w-4 h-4" /> {t('admin.security.change')}
            </div>
            <input type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} placeholder={t('admin.security.current_password')}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm" />
            <input type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder={t('admin.security.new_password')}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm" />
            <input type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder={t('admin.security.confirm_password')}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 focus:border-blue-500 rounded-xl text-white outline-none text-sm" />
            {pwMsg && (
              <div className={`flex items-center gap-2 p-3 rounded-xl text-sm ${pwMsg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                {pwMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />} {pwMsg.text}
              </div>
            )}
            <button onClick={changePassword} disabled={pwLoading || !currentPw || !newPw || !confirmPw}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white rounded-xl font-semibold text-sm">
              {pwLoading ? <Loader className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} {t('admin.security.change')}
            </button>
          </div>

          {/* Reset Password */}
          <div className="border-t border-slate-800 pt-4 space-y-3">
            <button onClick={resetPassword} disabled={resetLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-700 text-slate-300 rounded-xl font-medium text-sm border border-slate-700">
              {resetLoading ? <Loader className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} {t('admin.security.reset')}
            </button>
            {resetMsg && (
              <div className={`flex items-center gap-2 p-3 rounded-xl text-sm ${resetMsg.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                {resetMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />} {resetMsg.text}
              </div>
            )}
          </div>

          {/* Logout */}
          <div className="border-t border-slate-800 pt-4">
            <button onClick={signOut}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-xl font-medium text-sm border border-red-500/30">
              <LogOut className="w-4 h-4" /> {t('admin.logout')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
