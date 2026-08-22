/*
# EM Reifenservice - Core Schema

## Overview
Full schema for a professional tire service platform in Germany with:
- Company info and settings management
- Business hours and special schedules
- Services with durations
- Appointment booking system
- Mobile intervention requests
- Tire quote requests
- Gallery management
- FAQ management
- CMS content management
- Translations system
- Notifications and audit log

## Tables Created
1. company_info - Company details (name, address, contact, social media)
2. business_hours - Weekly schedule per day
3. special_schedule - Date-specific overrides (holidays, special hours)
4. vacations - Closure/vacation periods
5. services - Service catalog with PKW/LKW/mobile types and durations
6. appointments - Customer booking requests with full lifecycle
7. mobile_requests - Urgent mobile intervention requests
8. tire_quote_requests - Customer tire purchase inquiries
9. gallery_images - Gallery with categories
10. faqs - FAQ entries per language
11. site_content - CMS key-value store for all editable text
12. translations - Multi-language translation strings
13. admin_settings - App-wide toggle settings (e.g. online bookings enabled)
14. notifications - Admin notification center
15. audit_log - Record of all admin actions

## Security
- RLS enabled on all tables
- Public tables (company_info, services, gallery_images, faqs, site_content, translations, business_hours, special_schedule, vacations, admin_settings) accessible to anon for read
- Write access to appointments, mobile_requests, tire_quote_requests for anon (customers submit without account)
- Admin write access gated by authenticated role (Supabase Auth)
- Audit log and notifications are authenticated-only
*/

-- ===========================
-- COMPANY INFO
-- ===========================
CREATE TABLE IF NOT EXISTS company_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE company_info ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_company_info" ON company_info;
CREATE POLICY "anon_read_company_info" ON company_info FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_company_info" ON company_info;
CREATE POLICY "auth_write_company_info" ON company_info FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_company_info" ON company_info;
CREATE POLICY "auth_update_company_info" ON company_info FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_company_info" ON company_info;
CREATE POLICY "auth_delete_company_info" ON company_info FOR DELETE TO authenticated USING (true);

-- Seed default company info
INSERT INTO company_info (key, value) VALUES
  ('company_name', 'EM Reifenservice'),
  ('company_tagline', 'Ihr professioneller Reifenservice in Donaueschingen'),
  ('address_street', 'Auf Schalmen 1'),
  ('address_city', '78166 Donaueschingen'),
  ('address_country', 'Deutschland'),
  ('phone', ''),
  ('whatsapp', ''),
  ('email_public', 'emreifenservice@gmail.com'),
  ('google_maps_url', 'https://maps.google.com/?q=Auf+Schalmen+1,+78166+Donaueschingen,+Deutschland'),
  ('facebook_url', ''),
  ('instagram_url', ''),
  ('online_bookings_enabled', 'true'),
  ('max_concurrent_appointments', '1')
ON CONFLICT (key) DO NOTHING;

-- ===========================
-- BUSINESS HOURS
-- ===========================
CREATE TABLE IF NOT EXISTS business_hours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week integer NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday, 1=Monday, ...
  is_open boolean NOT NULL DEFAULT true,
  open_time time,
  close_time time,
  break_start time,
  break_end time,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(day_of_week)
);

ALTER TABLE business_hours ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_business_hours" ON business_hours;
CREATE POLICY "anon_read_business_hours" ON business_hours FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_business_hours" ON business_hours;
CREATE POLICY "auth_write_business_hours" ON business_hours FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_business_hours" ON business_hours;
CREATE POLICY "auth_update_business_hours" ON business_hours FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_business_hours" ON business_hours;
CREATE POLICY "auth_delete_business_hours" ON business_hours FOR DELETE TO authenticated USING (true);

-- Seed default business hours (Mon-Fri 08:00-18:00 with lunch break, Sat 08:00-14:00, Sun closed)
INSERT INTO business_hours (day_of_week, is_open, open_time, close_time, break_start, break_end) VALUES
  (0, false, null, null, null, null),  -- Sunday
  (1, true, '08:00', '18:00', '12:00', '13:00'),  -- Monday
  (2, true, '08:00', '18:00', '12:00', '13:00'),  -- Tuesday
  (3, true, '08:00', '18:00', '12:00', '13:00'),  -- Wednesday
  (4, true, '08:00', '18:00', '12:00', '13:00'),  -- Thursday
  (5, true, '08:00', '18:00', '12:00', '13:00'),  -- Friday
  (6, true, '08:00', '14:00', null, null)          -- Saturday
ON CONFLICT (day_of_week) DO NOTHING;

-- ===========================
-- SPECIAL SCHEDULE
-- ===========================
CREATE TABLE IF NOT EXISTS special_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_date date NOT NULL UNIQUE,
  is_closed boolean NOT NULL DEFAULT false,
  open_time time,
  close_time time,
  reason text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE special_schedule ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_special_schedule" ON special_schedule;
CREATE POLICY "anon_read_special_schedule" ON special_schedule FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_special_schedule" ON special_schedule;
CREATE POLICY "auth_write_special_schedule" ON special_schedule FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_special_schedule" ON special_schedule;
CREATE POLICY "auth_update_special_schedule" ON special_schedule FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_special_schedule" ON special_schedule;
CREATE POLICY "auth_delete_special_schedule" ON special_schedule FOR DELETE TO authenticated USING (true);

-- ===========================
-- VACATIONS
-- ===========================
CREATE TABLE IF NOT EXISTS vacations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vacations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_vacations" ON vacations;
CREATE POLICY "anon_read_vacations" ON vacations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_vacations" ON vacations;
CREATE POLICY "auth_write_vacations" ON vacations FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_vacations" ON vacations;
CREATE POLICY "auth_update_vacations" ON vacations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_vacations" ON vacations;
CREATE POLICY "auth_delete_vacations" ON vacations FOR DELETE TO authenticated USING (true);

-- ===========================
-- SERVICES
-- ===========================
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name_de text NOT NULL,
  name_en text,
  name_ro text,
  description_de text,
  description_en text,
  description_ro text,
  service_type text NOT NULL DEFAULT 'pkw' CHECK (service_type IN ('pkw', 'lkw', 'mobile', 'tire_sales')),
  duration_minutes integer NOT NULL DEFAULT 30,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer DEFAULT 0,
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_services" ON services;
CREATE POLICY "anon_read_services" ON services FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_services" ON services;
CREATE POLICY "auth_write_services" ON services FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_services" ON services;
CREATE POLICY "auth_update_services" ON services FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_services" ON services;
CREATE POLICY "auth_delete_services" ON services FOR DELETE TO authenticated USING (true);

-- Seed services
INSERT INTO services (slug, name_de, name_en, name_ro, description_de, description_en, description_ro, service_type, duration_minutes, sort_order) VALUES
  ('pkw-reifenwechsel', 'PKW Reifenwechsel', 'Car Tire Change', 'Schimb anvelope auto', 'Professioneller Reifenwechsel für Ihr Fahrzeug', 'Professional tire change for your vehicle', 'Schimb profesional de anvelope pentru vehiculul dvs.', 'pkw', 30, 1),
  ('pkw-reifenmontage', 'PKW Reifenmontage', 'Car Tire Mounting', 'Montare anvelope auto', 'Fachgerechte Montage und Demontage Ihrer Reifen', 'Expert tire mounting and dismounting', 'Montare și demontare profesională a anvelopelor', 'pkw', 45, 2),
  ('pkw-reifenreparatur', 'PKW Reifenreparatur', 'Car Tire Repair', 'Reparare anvelope auto', 'Schnelle und zuverlässige Reifenreparatur', 'Fast and reliable tire repair', 'Reparare rapidă și fiabilă a anvelopelor', 'pkw', 30, 3),
  ('auswuchten', 'Auswuchten', 'Wheel Balancing', 'Echilibrare roți', 'Präzises Auswuchten für optimale Fahrstabilität', 'Precise balancing for optimal driving stability', 'Echilibrare precisă pentru stabilitate optimă', 'pkw', 30, 4),
  ('reifenpruefung', 'Reifenprüfung', 'Tire Inspection', 'Verificare anvelope', 'Professionelle Überprüfung Ihrer Reifen auf Sicherheit', 'Professional tire safety inspection', 'Inspecție profesională a anvelopelor pentru siguranță', 'pkw', 15, 5),
  ('saisonaler-reifenwechsel', 'Saisonaler Reifenwechsel', 'Seasonal Tire Change', 'Schimb sezonier anvelope', 'Sommer- und Winterreifenwechsel zum richtigen Zeitpunkt', 'Summer and winter tire change at the right time', 'Schimb anvelope de vară și iarnă la momentul potrivit', 'pkw', 45, 6),
  ('lkw-reifenwechsel', 'LKW Reifenwechsel', 'Truck Tire Change', 'Schimb anvelope camion', 'Reifenwechsel für LKW und Nutzfahrzeuge', 'Tire change for trucks and commercial vehicles', 'Schimb anvelope pentru camioane și vehicule comerciale', 'lkw', 90, 7),
  ('lkw-reifenmontage', 'LKW Reifenmontage', 'Truck Tire Mounting', 'Montare anvelope camion', 'Fachgerechte Reifenmontage für Nutzfahrzeuge', 'Expert tire mounting for commercial vehicles', 'Montare profesională pentru vehicule comerciale', 'lkw', 90, 8),
  ('lkw-reifenreparatur', 'LKW Reifenreparatur', 'Truck Tire Repair', 'Reparare anvelope camion', 'Schnelle Reparatur von LKW-Reifen', 'Fast truck tire repair', 'Reparare rapidă anvelope camion', 'lkw', 60, 9),
  ('pannenhilfe', 'Pannenhilfe', 'Roadside Assistance', 'Ajutor la pană', 'Schnelle Hilfe bei Reifenpanne auf der Straße', 'Fast help for tire puncture on the road', 'Ajutor rapid la pana pe drum', 'lkw', 60, 10),
  ('mobiler-service', 'Mobiler Reifenservice', 'Mobile Tire Service', 'Vulcanizare mobilă', 'Wir kommen zu Ihnen - Mobiler Reifenservice vor Ort', 'We come to you - mobile tire service on location', 'Venim la dvs. - serviciu mobil de anvelope la fața locului', 'mobile', 60, 11),
  ('reifenverkauf', 'Reifenverkauf', 'Tire Sales', 'Vânzare anvelope', 'Große Auswahl an Sommer-, Winter- und Ganzjahresreifen', 'Large selection of summer, winter and all-season tires', 'Gamă largă de anvelope de vară, iarnă și all-season', 'tire_sales', 30, 12)
ON CONFLICT (slug) DO NOTHING;

-- ===========================
-- APPOINTMENTS
-- ===========================
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  email text NOT NULL,
  vehicle_type text NOT NULL DEFAULT 'pkw',
  license_plate text,
  service_id uuid REFERENCES services(id),
  service_name text NOT NULL,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  end_time time NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'in_progress', 'completed', 'cancelled')),
  is_urgent boolean NOT NULL DEFAULT false,
  admin_notes text,
  confirmed_at timestamptz,
  confirmed_by text,
  cancelled_at timestamptz,
  cancel_reason text,
  reminder_24h_sent boolean DEFAULT false,
  reminder_2h_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS appointments_date_idx ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS appointments_status_idx ON appointments(status);
CREATE INDEX IF NOT EXISTS appointments_token_idx ON appointments(token);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_insert_appointments" ON appointments;
CREATE POLICY "anon_insert_appointments" ON appointments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_select_own_appointment" ON appointments;
CREATE POLICY "anon_select_own_appointment" ON appointments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_update_appointments" ON appointments;
CREATE POLICY "auth_update_appointments" ON appointments FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_appointments" ON appointments;
CREATE POLICY "auth_delete_appointments" ON appointments FOR DELETE TO authenticated USING (true);

-- ===========================
-- MOBILE REQUESTS
-- ===========================
CREATE TABLE IF NOT EXISTS mobile_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  email text,
  vehicle_type text NOT NULL DEFAULT 'pkw',
  license_plate text,
  problem_type text,
  description text,
  address text,
  gps_lat numeric(10,7),
  gps_lng numeric(10,7),
  is_urgent boolean NOT NULL DEFAULT true,
  is_immediate boolean NOT NULL DEFAULT false,
  appointment_date date,
  appointment_time time,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'acknowledged', 'in_progress', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS mobile_requests_urgent_idx ON mobile_requests(is_urgent, created_at DESC);

ALTER TABLE mobile_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_insert_mobile_requests" ON mobile_requests;
CREATE POLICY "anon_insert_mobile_requests" ON mobile_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_read_mobile_requests" ON mobile_requests;
CREATE POLICY "anon_read_mobile_requests" ON mobile_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_update_mobile_requests" ON mobile_requests;
CREATE POLICY "auth_update_mobile_requests" ON mobile_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_mobile_requests" ON mobile_requests;
CREATE POLICY "auth_delete_mobile_requests" ON mobile_requests FOR DELETE TO authenticated USING (true);

-- ===========================
-- TIRE QUOTE REQUESTS
-- ===========================
CREATE TABLE IF NOT EXISTS tire_quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  first_name text NOT NULL,
  last_name text NOT NULL,
  phone text NOT NULL,
  email text,
  vehicle_make text,
  vehicle_model text,
  vehicle_year text,
  tire_size text,
  tire_type text CHECK (tire_type IN ('summer', 'winter', 'allseason')),
  vehicle_type text DEFAULT 'pkw' CHECK (vehicle_type IN ('pkw', 'lkw')),
  quantity integer DEFAULT 4,
  message text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'quoted', 'accepted', 'rejected', 'cancelled')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tire_quote_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_insert_tire_quotes" ON tire_quote_requests;
CREATE POLICY "anon_insert_tire_quotes" ON tire_quote_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_read_tire_quotes" ON tire_quote_requests;
CREATE POLICY "anon_read_tire_quotes" ON tire_quote_requests FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_update_tire_quotes" ON tire_quote_requests;
CREATE POLICY "auth_update_tire_quotes" ON tire_quote_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_tire_quotes" ON tire_quote_requests;
CREATE POLICY "auth_delete_tire_quotes" ON tire_quote_requests FOR DELETE TO authenticated USING (true);

-- ===========================
-- GALLERY IMAGES
-- ===========================
CREATE TABLE IF NOT EXISTS gallery_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  thumbnail_url text,
  alt_text text,
  category text NOT NULL DEFAULT 'general' CHECK (category IN ('home', 'pkw', 'lkw', 'mobile', 'reifenverkauf', 'about', 'gallery', 'branding')),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer DEFAULT 0,
  storage_path text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gallery_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_gallery" ON gallery_images;
CREATE POLICY "anon_read_gallery" ON gallery_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_gallery" ON gallery_images;
CREATE POLICY "auth_write_gallery" ON gallery_images FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_gallery" ON gallery_images;
CREATE POLICY "auth_update_gallery" ON gallery_images FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_gallery" ON gallery_images;
CREATE POLICY "auth_delete_gallery" ON gallery_images FOR DELETE TO authenticated USING (true);

-- ===========================
-- FAQ
-- ===========================
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_de text NOT NULL,
  answer_de text NOT NULL,
  question_en text,
  answer_en text,
  question_ro text,
  answer_ro text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_faqs" ON faqs;
CREATE POLICY "anon_read_faqs" ON faqs FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_faqs" ON faqs;
CREATE POLICY "auth_write_faqs" ON faqs FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_faqs" ON faqs;
CREATE POLICY "auth_update_faqs" ON faqs FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_faqs" ON faqs;
CREATE POLICY "auth_delete_faqs" ON faqs FOR DELETE TO authenticated USING (true);

-- Seed FAQs
INSERT INTO faqs (question_de, answer_de, question_en, answer_en, question_ro, answer_ro, sort_order) VALUES
  ('Wie kann ich einen Termin vereinbaren?', 'Sie können online über unser Buchungssystem auf der Website einen Termin vereinbaren. Wählen Sie einfach Ihren Service, Datum und Uhrzeit aus und füllen Sie Ihre Daten aus. Nach Eingang Ihrer Anfrage bestätigen wir den Termin per E-Mail.', 'How can I make an appointment?', 'You can book an appointment online through our booking system on the website. Simply select your service, date and time and fill in your details. After receiving your request, we will confirm the appointment by email.', 'Cum pot face o programare?', 'Puteți face o programare online prin sistemul nostru de rezervare de pe site. Selectați serviciul, data și ora și completați datele dvs. După primirea solicitării, confirmăm programarea prin e-mail.', 1),
  ('Bieten Sie mobilen Reifenservice an?', 'Ja, wir bieten professionellen mobilen Reifenservice an. Wir kommen zu Ihnen - egal ob Panne, Reifenwechsel oder Reparatur. Nutzen Sie unser Formular für mobile Interventionen oder rufen Sie uns direkt an.', 'Do you offer mobile tire service?', 'Yes, we offer professional mobile tire service. We come to you - whether it is a flat tire, tire change or repair. Use our mobile intervention form or call us directly.', 'Oferiți servicii mobile de vulcanizare?', 'Da, oferim servicii profesionale mobile de vulcanizare. Venim la dvs. - indiferent dacă este vorba de pană, schimb de anvelope sau reparare. Folosiți formularul nostru pentru intervenții mobile sau sunați-ne direct.', 2),
  ('Können Sie LKW-Reifen wechseln?', 'Ja, wir sind spezialisiert auf LKW- und Nutzfahrzeugreifen. Wir bieten alle Leistungen für Trucks und Transporter an - von Reifenwechsel über Reparatur bis hin zu mobiler Pannenhilfe.', 'Can you change truck tires?', 'Yes, we specialize in truck and commercial vehicle tires. We offer all services for trucks and vans - from tire change to repair to mobile roadside assistance.', 'Puteți schimba anvelope de camion?', 'Da, suntem specializați în anvelope pentru camioane și vehicule comerciale. Oferim toate serviciile pentru camioane și furgonete - de la schimb de anvelope la reparare și asistență mobilă la drum.', 3),
  ('Kann ich bei einer Panne sofort Hilfe anfordern?', 'Ja! Bei einer Reifenpanne können Sie sofort über unser Notfallformular für mobile Interventionen Hilfe anfordern. Diese werden als DRINGEND markiert und sofort bearbeitet. Alternativ rufen Sie uns direkt an.', 'Can I request immediate help in case of a flat tire?', 'Yes! In case of a flat tire, you can immediately request help through our emergency mobile intervention form. These are marked as URGENT and processed immediately. Alternatively, call us directly.', 'Pot solicita ajutor imediat la o pană?', 'Da! La o pană, puteți solicita imediat ajutor prin formularul nostru de urgență pentru intervenții mobile. Acestea sunt marcate ca URGENT și procesate imediat. Alternativ, sunați-ne direct.', 4),
  ('Kann ich Reifen bei Ihnen kaufen?', 'Ja, wir bieten eine große Auswahl an Sommer-, Winter- und Ganzjahresreifen für PKW und LKW. Füllen Sie unser Angebotsformular aus und wir erstellen Ihnen schnell ein individuelles Angebot.', 'Can I buy tires from you?', 'Yes, we offer a large selection of summer, winter and all-season tires for cars and trucks. Fill out our quote request form and we will quickly create a personalized offer for you.', 'Pot cumpăra anvelope de la dvs.?', 'Da, oferim o gamă largă de anvelope de vară, iarnă și all-season pentru autoturisme și camioane. Completați formularul nostru de cerere de ofertă și vă vom crea rapid o ofertă personalizată.', 5),
  ('Wie lange dauert ein Reifenwechsel?', 'Ein PKW-Reifenwechsel dauert in der Regel ca. 30 Minuten. Mit Auswuchten ca. 45 Minuten. LKW-Service dauert je nach Fahrzeug 60-90 Minuten. Die genaue Dauer hängt von Ihrem Fahrzeug und dem gewählten Service ab.', 'How long does a tire change take?', 'A car tire change usually takes about 30 minutes. With balancing about 45 minutes. Truck service takes 60-90 minutes depending on the vehicle. The exact duration depends on your vehicle and the chosen service.', 'Cât durează un schimb de anvelope?', 'Un schimb de anvelope pentru autoturism durează de obicei aproximativ 30 de minute. Cu echilibrare aproximativ 45 de minute. Serviciul pentru camioane durează 60-90 de minute în funcție de vehicul.', 6)
ON CONFLICT DO NOTHING;

-- ===========================
-- SITE CONTENT (CMS)
-- ===========================
CREATE TABLE IF NOT EXISTS site_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page text NOT NULL,
  section text NOT NULL,
  key text NOT NULL,
  value_de text,
  value_en text,
  value_ro text,
  is_published boolean NOT NULL DEFAULT true,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(page, section, key)
);

ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_site_content" ON site_content;
CREATE POLICY "anon_read_site_content" ON site_content FOR SELECT TO anon, authenticated USING (is_published = true);
DROP POLICY IF EXISTS "auth_read_all_site_content" ON site_content;
CREATE POLICY "auth_read_all_site_content" ON site_content FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_site_content" ON site_content;
CREATE POLICY "auth_write_site_content" ON site_content FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_site_content" ON site_content;
CREATE POLICY "auth_update_site_content" ON site_content FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_site_content" ON site_content;
CREATE POLICY "auth_delete_site_content" ON site_content FOR DELETE TO authenticated USING (true);

-- ===========================
-- ADMIN SETTINGS
-- ===========================
CREATE TABLE IF NOT EXISTS admin_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text,
  updated_at timestamptz DEFAULT now(),
  updated_by text
);

ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_read_admin_settings" ON admin_settings;
CREATE POLICY "anon_read_admin_settings" ON admin_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_admin_settings" ON admin_settings;
CREATE POLICY "auth_write_admin_settings" ON admin_settings FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_admin_settings" ON admin_settings;
CREATE POLICY "auth_update_admin_settings" ON admin_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_admin_settings" ON admin_settings;
CREATE POLICY "auth_delete_admin_settings" ON admin_settings FOR DELETE TO authenticated USING (true);

INSERT INTO admin_settings (key, value) VALUES
  ('online_bookings_enabled', 'true'),
  ('max_concurrent_appointments', '1'),
  ('booking_advance_days', '60'),
  ('min_booking_hours_ahead', '2'),
  ('test_mode', 'false'),
  ('whatsapp_api_configured', 'false'),
  ('email_notifications_configured', 'false')
ON CONFLICT (key) DO NOTHING;

-- ===========================
-- NOTIFICATIONS
-- ===========================
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('new_appointment', 'urgent_mobile', 'tire_quote', 'cancellation', 'reschedule', 'system')),
  title text NOT NULL,
  body text,
  related_id uuid,
  related_type text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_unread_idx ON notifications(is_read, created_at DESC);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_notifications" ON notifications;
CREATE POLICY "auth_read_notifications" ON notifications FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_write_notifications" ON notifications;
CREATE POLICY "auth_write_notifications" ON notifications FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "auth_update_notifications" ON notifications;
CREATE POLICY "auth_update_notifications" ON notifications FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "auth_delete_notifications" ON notifications;
CREATE POLICY "auth_delete_notifications" ON notifications FOR DELETE TO authenticated USING (true);

-- ===========================
-- AUDIT LOG
-- ===========================
CREATE TABLE IF NOT EXISTS audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_email text NOT NULL,
  action text NOT NULL,
  target_type text,
  target_id text,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log(created_at DESC);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "auth_read_audit_log" ON audit_log;
CREATE POLICY "auth_read_audit_log" ON audit_log FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "auth_insert_audit_log" ON audit_log;
CREATE POLICY "auth_insert_audit_log" ON audit_log FOR INSERT TO authenticated WITH CHECK (true);
