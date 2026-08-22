/**
 * Notification service — prepares (but does NOT send) customer notifications.
 *
 * This module records notification intents in the `notification_log` table.
 * A future edge function or server-side worker will pick up 'pending' entries
 * and dispatch them via the configured email/WhatsApp provider.
 *
 * No secrets or API keys live here. The actual sending will be handled
 * server-side by an edge function that reads credentials from Supabase secrets.
 */

import { supabase } from './supabase';

export type NotificationEventType =
  | 'new_appointment'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'rescheduled';

export type NotificationChannel = 'email' | 'whatsapp';

interface AppointmentData {
  token: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  service_name: string;
  appointment_date: string;
  appointment_time: string;
  customer_language: string;
}

/**
 * Checks whether a given notification event + channel is enabled in admin settings.
 */
async function isEventEnabled(
  eventType: NotificationEventType,
  channel: NotificationChannel
): Promise<boolean> {
  const { data } = await supabase
    .from('notification_events')
    .select('email_enabled, whatsapp_enabled')
    .eq('event_type', eventType)
    .maybeSingle();

  if (!data) return false;
  return channel === 'email' ? data.email_enabled : data.whatsapp_enabled;
}

/**
 * Checks whether a channel (email/whatsapp) is globally enabled in admin settings.
 */
async function isChannelEnabled(channel: NotificationChannel): Promise<boolean> {
  const { data } = await supabase
    .from('notification_settings')
    .select('enabled')
    .eq('channel', channel)
    .maybeSingle();

  // A missing row means "not configured" (the migration only seeds
  // notification_events, not notification_settings). Mirror the edge function,
  // which only treats an explicit `enabled === false` as OFF. Default the email
  // channel to ON when unconfigured so status-change emails are queued;
  // whatsapp stays OFF unless already enabled.
  if (!data) return channel === 'email';
  return data.enabled;
}

/**
 * Records a notification intent in the notification_log table.
 * The actual dispatch is handled server-side by a future edge function.
 *
 * Returns silently if the channel or event is disabled — no errors thrown.
 */
export async function queueNotification(
  eventType: NotificationEventType,
  channel: NotificationChannel,
  appointment: AppointmentData,
  recipient?: string
): Promise<void> {
  const [channelOn, eventOn] = await Promise.all([
    isChannelEnabled(channel),
    isEventEnabled(eventType, channel),
  ]);

  if (!channelOn || !eventOn) return;

  await supabase.from('notification_log').insert({
    appointment_id: appointment.token,
    event_type: eventType,
    channel,
    recipient: recipient || (channel === 'email' ? appointment.email : appointment.phone),
    status: 'pending',
  });
}

/**
 * Convenience: queues all enabled channels for a given event.
 */
export async function queueAllChannels(
  eventType: NotificationEventType,
  appointment: AppointmentData
): Promise<void> {
  await Promise.all([
    queueNotification(eventType, 'email', appointment),
    queueNotification(eventType, 'whatsapp', appointment),
  ]);
}
