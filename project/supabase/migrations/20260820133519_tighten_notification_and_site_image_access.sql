/* Restrict notification configuration and site-image management to the two existing admin accounts. */

DROP POLICY IF EXISTS "select_notification_settings" ON notification_settings;
CREATE POLICY "select_notification_settings" ON notification_settings FOR SELECT TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "insert_notification_settings" ON notification_settings;
CREATE POLICY "insert_notification_settings" ON notification_settings FOR INSERT TO authenticated
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "update_notification_settings" ON notification_settings;
CREATE POLICY "update_notification_settings" ON notification_settings FOR UPDATE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'))
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "delete_notification_settings" ON notification_settings;
CREATE POLICY "delete_notification_settings" ON notification_settings FOR DELETE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));

DROP POLICY IF EXISTS "select_notification_events" ON notification_events;
CREATE POLICY "select_notification_events" ON notification_events FOR SELECT TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "insert_notification_events" ON notification_events;
CREATE POLICY "insert_notification_events" ON notification_events FOR INSERT TO authenticated
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "update_notification_events" ON notification_events;
CREATE POLICY "update_notification_events" ON notification_events FOR UPDATE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'))
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "delete_notification_events" ON notification_events;
CREATE POLICY "delete_notification_events" ON notification_events FOR DELETE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));

DROP POLICY IF EXISTS "select_notification_templates" ON notification_templates;
CREATE POLICY "select_notification_templates" ON notification_templates FOR SELECT TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "insert_notification_templates" ON notification_templates;
CREATE POLICY "insert_notification_templates" ON notification_templates FOR INSERT TO authenticated
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "update_notification_templates" ON notification_templates;
CREATE POLICY "update_notification_templates" ON notification_templates FOR UPDATE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'))
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "delete_notification_templates" ON notification_templates;
CREATE POLICY "delete_notification_templates" ON notification_templates FOR DELETE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));

DROP POLICY IF EXISTS "select_notification_log" ON notification_log;
CREATE POLICY "select_notification_log" ON notification_log FOR SELECT TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "insert_notification_log" ON notification_log;
CREATE POLICY "insert_notification_log" ON notification_log FOR INSERT TO authenticated
WITH CHECK ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "delete_notification_log" ON notification_log;
CREATE POLICY "delete_notification_log" ON notification_log FOR DELETE TO authenticated
USING ((auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));

DROP POLICY IF EXISTS "site_images_public_read" ON storage.objects;
CREATE POLICY "site_images_public_read" ON storage.objects FOR SELECT
USING (bucket_id = 'site-images');
DROP POLICY IF EXISTS "site_images_auth_upload" ON storage.objects;
CREATE POLICY "site_images_auth_upload" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'site-images' AND (auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "site_images_auth_update" ON storage.objects;
CREATE POLICY "site_images_auth_update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'site-images' AND (auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'))
WITH CHECK (bucket_id = 'site-images' AND (auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
DROP POLICY IF EXISTS "site_images_auth_delete" ON storage.objects;
CREATE POLICY "site_images_auth_delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'site-images' AND (auth.jwt() ->> 'email') IN ('calbarfinias29@gmail.com', 'emreifenservice@gmail.com'));
