import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * Edge function: send-notifications
 *
 * This function is a STUB for future notification dispatch.
 * It reads 'pending' entries from notification_log and would dispatch
 * them via the configured email/WhatsApp provider.
 *
 * To activate:
 * 1. Set these Supabase secrets:
 *    - EMAIL_PROVIDER_API_KEY  (e.g. Resend API key)
 *    - EMAIL_FROM              (sender email address)
 *    - ADMIN_EMAIL_PRIMARY     (primary admin notification email)
 *    - ADMIN_EMAIL_SECONDARY   (secondary admin notification email)
 *    - WHATSAPP_ACCESS_TOKEN   (WhatsApp Cloud API token)
 *    - WHATSAPP_PHONE_NUMBER_ID
 *    - WHATSAPP_BUSINESS_ACCOUNT_ID
 * 2. Call this function via a cron job or webhook after appointment status changes.
 *
 * Until secrets are configured, this function logs pending entries but does NOT send anything.
 */

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    // Fetch pending notifications
    const { data: pending, error } = await supabase
      .from("notification_log")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(50);

    if (error) throw error;

    const providersConfigured = Boolean(Deno.env.get("EMAIL_PROVIDER_API_KEY") || Deno.env.get("WHATSAPP_ACCESS_TOKEN"));

    return new Response(
      JSON.stringify({
        message: providersConfigured ? "Dispatch is not implemented yet." : "Notification providers not yet configured.",
        pending_count: pending?.length ?? 0,
        sent: 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unexpected error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
