import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      company_info: { Row: { id: string; key: string; value: string | null; updated_at: string } };
      business_hours: { Row: { id: string; day_of_week: number; is_open: boolean; open_time: string | null; close_time: string | null; break_start: string | null; break_end: string | null; updated_at: string } };
      special_schedule: { Row: { id: string; schedule_date: string; is_closed: boolean; open_time: string | null; close_time: string | null; reason: string | null; created_at: string } };
      vacations: { Row: { id: string; start_date: string; end_date: string; reason: string | null; created_at: string } };
      services: { Row: { id: string; slug: string; name_de: string; name_en: string | null; name_ro: string | null; description_de: string | null; description_en: string | null; description_ro: string | null; service_type: string; duration_minutes: number; is_active: boolean; sort_order: number; image_url: string | null; created_at: string; updated_at: string } };
      appointments: { Row: { id: string; token: string; first_name: string; last_name: string; phone: string; email: string; vehicle_type: string; license_plate: string | null; service_id: string | null; service_name: string; appointment_date: string; appointment_time: string; end_time: string; message: string | null; status: string; is_urgent: boolean; admin_notes: string | null; confirmed_at: string | null; confirmed_by: string | null; cancelled_at: string | null; cancel_reason: string | null; reminder_24h_sent: boolean; reminder_2h_sent: boolean; customer_language: string; rescheduled_at: string | null; rescheduled_to_date: string | null; rescheduled_to_time: string | null; rejected_at: string | null; created_at: string; updated_at: string } };
      mobile_requests: { Row: { id: string; token: string; first_name: string; last_name: string; phone: string; email: string | null; vehicle_type: string; license_plate: string | null; problem_type: string | null; description: string | null; address: string | null; gps_lat: number | null; gps_lng: number | null; is_urgent: boolean; is_immediate: boolean; appointment_date: string | null; appointment_time: string | null; status: string; admin_notes: string | null; customer_language: string; created_at: string; updated_at: string } };
      tire_quote_requests: { Row: { id: string; token: string; first_name: string; last_name: string; phone: string; email: string | null; vehicle_make: string | null; vehicle_model: string | null; vehicle_year: string | null; tire_size: string | null; tire_type: string | null; vehicle_type: string; quantity: number; message: string | null; status: string; admin_notes: string | null; customer_language: string; created_at: string; updated_at: string } };
      gallery_images: { Row: { id: string; url: string; thumbnail_url: string | null; alt_text: string | null; category: string; is_active: boolean; sort_order: number; storage_path: string | null; created_at: string } };
      faqs: { Row: { id: string; question_de: string; answer_de: string; question_en: string | null; answer_en: string | null; question_ro: string | null; answer_ro: string | null; is_active: boolean; sort_order: number; created_at: string; updated_at: string } };
      site_content: { Row: { id: string; page: string; section: string; key: string; value_de: string | null; value_en: string | null; value_ro: string | null; is_published: boolean; updated_at: string } };
      admin_settings: { Row: { id: string; key: string; value: string | null; updated_at: string; updated_by: string | null } };
      notifications: { Row: { id: string; type: string; title: string; body: string | null; related_id: string | null; related_type: string | null; is_read: boolean; created_at: string } };
      notification_settings: { Row: { id: string; channel: string; enabled: boolean; config: Json; updated_at: string; updated_by: string | null } };
      notification_events: { Row: { id: string; event_type: string; email_enabled: boolean; whatsapp_enabled: boolean; updated_at: string } };
      notification_templates: { Row: { id: string; event_type: string; language: string; subject: string | null; body: string; updated_at: string } };
      notification_log: { Row: { id: string; appointment_id: string | null; event_type: string; channel: string; recipient: string | null; status: string; error_message: string | null; created_at: string } };
      audit_log: { Row: { id: string; admin_email: string; action: string; target_type: string | null; target_id: string | null; details: Json; created_at: string } };
    };
  };
}
