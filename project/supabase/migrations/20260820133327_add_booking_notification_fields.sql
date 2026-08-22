/*
# Add booking notification fields and notification settings

1. New Columns on `appointments`
- `customer_language` (text, default 'de') — stores the website language the customer was using when booking, for future multilingual notifications.
- `rescheduled_at` (timestamptz, nullable) — when the admin rescheduled the appointment.
- `rescheduled_to_date` (text, nullable) — the new date after rescheduling.
- `rescheduled_to_time` (text, nullable) — the new time after rescheduling.
- `rejected_at` (timestamptz, nullable) — when the admin rejected the appointment.

2. New Columns on `mobile_requests`
- `customer_language` (text, default 'de') — same purpose.

3. New Columns on `tire_quote_requests`
- `customer_language` (text, default 'de') — same purpose.

4. New Table: `notification_settings`
- Stores admin configuration for email and WhatsApp notification channels.
- `id` (uuid PK), `channel` (text — 'email' or 'whatsapp'), `enabled` (boolean, default false),
  `config` (jsonb — stores non-secret configuration like admin emails, sender email, phone number IDs, etc.),
  `updated_at` (timestamptz), `updated_by` (text, nullable).

5. New Table: `notification_events`
- Stores per-event enable/disable flags for each notification type.
- `id` (uuid PK), `event_type` (text — 'new_appointment', 'confirmed', 'rejected', 'cancelled', 'rescheduled'),
  `email_enabled` (boolean, default true), `whatsapp_enabled` (boolean, default false),
  `updated_at` (timestamptz).

6. New Table: `notification_templates`
- Stores message templates per event per language, ready for future provider integration.
- `id` (uuid PK), `event_type` (text), `language` (text), `subject` (text, nullable), `body` (text),
  `updated_at` (timestamptz).

7. New Table: `notification_log`
- Audit trail of notifications dispatched (or attempted) for each appointment action.
- `id` (uuid PK), `appointment_id` (text, nullable), `event_type` (text), `channel` (text),
  `recipient` (text, nullable), `status` (text — 'pending', 'sent', 'failed'),
  `error_message` (text, nullable), `created_at` (timestamptz).

8. Storage Bucket
- Creates a `site-images` bucket for admin-managed website images (hero, services, etc.).

9. Security
- RLS enabled on all new tables.
- `notification_settings`, `notification_events`, `notification_templates`, `notification_log` are admin-only (TO authenticated).
- Storage bucket policies allow authenticated users to upload/manage, public read.
*/

-- 1. Add columns to appointments
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS customer_language text DEFAULT 'de',
  ADD COLUMN IF NOT EXISTS rescheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS rescheduled_to_date text,
  ADD COLUMN IF NOT EXISTS rescheduled_to_time text,
  ADD COLUMN IF NOT EXISTS rejected_at timestamptz;

-- 2. Add column to mobile_requests
ALTER TABLE mobile_requests
  ADD COLUMN IF NOT EXISTS customer_language text DEFAULT 'de';

-- 3. Add column to tire_quote_requests
ALTER TABLE tire_quote_requests
  ADD COLUMN IF NOT EXISTS customer_language text DEFAULT 'de';

-- 4. notification_settings table
CREATE TABLE IF NOT EXISTS notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel text NOT NULL UNIQUE,
  enabled boolean NOT NULL DEFAULT false,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz DEFAULT now(),
  updated_by text
);
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_notification_settings" ON notification_settings;
CREATE POLICY "select_notification_settings" ON notification_settings FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "update_notification_settings" ON notification_settings;
CREATE POLICY "update_notification_settings" ON notification_settings FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "insert_notification_settings" ON notification_settings;
CREATE POLICY "insert_notification_settings" ON notification_settings FOR INSERT
  TO authenticated WITH CHECK (true);

-- 5. notification_events table
CREATE TABLE IF NOT EXISTS notification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL UNIQUE,
  email_enabled boolean NOT NULL DEFAULT true,
  whatsapp_enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE notification_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_notification_events" ON notification_events;
CREATE POLICY "select_notification_events" ON notification_events FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "update_notification_events" ON notification_events;
CREATE POLICY "update_notification_events" ON notification_events FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "insert_notification_events" ON notification_events;
CREATE POLICY "insert_notification_events" ON notification_events FOR INSERT
  TO authenticated WITH CHECK (true);

-- Seed default event types
INSERT INTO notification_events (event_type) VALUES
  ('new_appointment'), ('confirmed'), ('rejected'), ('cancelled'), ('rescheduled')
ON CONFLICT (event_type) DO NOTHING;

-- 6. notification_templates table
CREATE TABLE IF NOT EXISTS notification_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  language text NOT NULL,
  subject text,
  body text NOT NULL,
  updated_at timestamptz DEFAULT now(),
  UNIQUE (event_type, language)
);
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_notification_templates" ON notification_templates;
CREATE POLICY "select_notification_templates" ON notification_templates FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "update_notification_templates" ON notification_templates;
CREATE POLICY "update_notification_templates" ON notification_templates FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "insert_notification_templates" ON notification_templates;
CREATE POLICY "insert_notification_templates" ON notification_templates FOR INSERT
  TO authenticated WITH CHECK (true);

-- 7. notification_log table
CREATE TABLE IF NOT EXISTS notification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id text,
  event_type text NOT NULL,
  channel text NOT NULL,
  recipient text,
  status text NOT NULL DEFAULT 'pending',
  error_message text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE notification_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_notification_log" ON notification_log;
CREATE POLICY "select_notification_log" ON notification_log FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_notification_log" ON notification_log;
CREATE POLICY "insert_notification_log" ON notification_log FOR INSERT
  TO authenticated WITH CHECK (true);

-- 8. Storage bucket for site images
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-images', 'site-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read, authenticated write
DROP POLICY IF EXISTS "site_images_public_read" ON storage.objects;
CREATE POLICY "site_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'site-images');

DROP POLICY IF EXISTS "site_images_auth_upload" ON storage.objects;
CREATE POLICY "site_images_auth_upload" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-images');

DROP POLICY IF EXISTS "site_images_auth_update" ON storage.objects;
CREATE POLICY "site_images_auth_update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'site-images') WITH CHECK (bucket_id = 'site-images');

DROP POLICY IF EXISTS "site_images_auth_delete" ON storage.objects;
CREATE POLICY "site_images_auth_delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'site-images');
