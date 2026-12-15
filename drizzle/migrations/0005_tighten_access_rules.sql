-- Admin/system tables: admin only
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['admin_global_config','alert_thresholds','api_usage_stats','database_backups','database_maintenance_logs','feature_flags','notification_channels','old_files','rate_limit_logs','scheduled_tasks','system_alerts','system_metrics','system_performance_logs'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_all', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('CREATE POLICY "Admins manage %s" ON public.%I FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), ''admin''))) WITH CHECK ((select public.has_role((select auth.uid()), ''admin'')))', t, t);
  END LOOP;
END $$;

-- Audit log: admins read (existing) and append own entries only
DROP POLICY IF EXISTS admin_audit_logs_all ON public.admin_audit_logs;
REVOKE ALL ON public.admin_audit_logs FROM anon;
GRANT SELECT, INSERT ON public.admin_audit_logs TO authenticated;
GRANT ALL ON public.admin_audit_logs TO service_role;
CREATE POLICY "Admins append audit logs" ON public.admin_audit_logs FOR INSERT TO authenticated
  WITH CHECK (actor_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'admin')));

-- Ads
DROP POLICY IF EXISTS "Ads are viewable by everyone" ON public.ads;
DROP POLICY IF EXISTS "Admins can manage ads" ON public.ads;
GRANT SELECT ON public.ads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ads TO authenticated;
CREATE POLICY "Visitors see active ads" ON public.ads FOR SELECT TO anon USING (is_active = true);
CREATE POLICY "Users see active ads, admins see all" ON public.ads FOR SELECT TO authenticated
  USING (is_active = true OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins insert ads" ON public.ads FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update ads" ON public.ads FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete ads" ON public.ads FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));

-- Profiles honour privacy setting
CREATE OR REPLACE FUNCTION public.hidden_profile_user_ids()
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT us.user_id FROM public.user_settings us
  WHERE us.profile_visibility IN ('private','followers')
    AND (auth.uid() IS NULL OR (
      us.user_id <> auth.uid()
      AND NOT public.has_role(auth.uid(), 'admin')
      AND NOT (us.profile_visibility = 'followers' AND EXISTS (
        SELECT 1 FROM public.connections c WHERE c.follower_id = auth.uid() AND c.following_id = us.user_id))
      AND NOT EXISTS (
        SELECT 1 FROM public.conversation_participants a
        JOIN public.conversation_participants b ON b.conversation_id = a.conversation_id
        WHERE a.user_id = auth.uid() AND b.user_id = us.user_id)
    ))
$$;
REVOKE EXECUTE ON FUNCTION public.hidden_profile_user_ids() FROM public;
GRANT EXECUTE ON FUNCTION public.hidden_profile_user_ids() TO anon, authenticated, service_role;
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles follow owner visibility" ON public.profiles FOR SELECT
  USING (user_id NOT IN (SELECT public.hidden_profile_user_ids()));

-- Project-scoped
DROP POLICY IF EXISTS "Likes viewable by all" ON public.likes;
CREATE POLICY "Likes visible on visible projects" ON public.likes FOR SELECT USING (project_id IN (SELECT id FROM public.projects));
DROP POLICY IF EXISTS "Media viewable by all" ON public.project_media;
CREATE POLICY "Media visible on visible projects" ON public.project_media FOR SELECT USING (project_id IN (SELECT id FROM public.projects));

-- Event-scoped
DROP POLICY IF EXISTS "Anyone can view ratings" ON public.event_ratings;
CREATE POLICY "Ratings visible on visible events" ON public.event_ratings FOR SELECT USING (event_id IN (SELECT id FROM public.events));
DROP POLICY IF EXISTS "RSVPs viewable by all" ON public.event_rsvps;
CREATE POLICY "RSVPs visible on visible events" ON public.event_rsvps FOR SELECT USING (event_id IN (SELECT id FROM public.events));
DROP POLICY IF EXISTS "Anyone can view waitlist" ON public.event_waitlist;
CREATE POLICY "Waitlist visible on visible events" ON public.event_waitlist FOR SELECT USING (event_id IN (SELECT id FROM public.events));

-- Post-scoped
DROP POLICY IF EXISTS post_comments_select ON public.post_comments;
CREATE POLICY post_comments_select ON public.post_comments FOR SELECT USING (post_id IN (SELECT id FROM public.posts));
DROP POLICY IF EXISTS post_polls_select ON public.post_polls;
CREATE POLICY post_polls_select ON public.post_polls FOR SELECT USING (post_id IN (SELECT id FROM public.posts));
DROP POLICY IF EXISTS poll_votes_select ON public.post_poll_votes;
CREATE POLICY poll_votes_select ON public.post_poll_votes FOR SELECT USING (poll_id IN (SELECT id FROM public.post_polls));
DROP POLICY IF EXISTS post_views_insert ON public.post_views;
DROP POLICY IF EXISTS post_views_select ON public.post_views;
CREATE POLICY post_views_insert ON public.post_views FOR INSERT TO authenticated
  WITH CHECK (viewer_id = (select auth.uid()) AND post_id IN (SELECT id FROM public.posts));
CREATE POLICY post_views_select ON public.post_views FOR SELECT TO authenticated
  USING (viewer_id = (select auth.uid()) OR post_id IN (SELECT id FROM public.posts WHERE user_id = (select auth.uid())));

-- Marketplace item-scoped
DROP POLICY IF EXISTS "Users can see their bookmarks" ON public.digital_product_bookmarks;
DROP POLICY IF EXISTS "Anyone can see interactions" ON public.digital_product_interactions;
CREATE POLICY "Interactions visible on visible items" ON public.digital_product_interactions FOR SELECT TO authenticated USING (item_id IN (SELECT id FROM public.selling_items));
DROP POLICY IF EXISTS "Anyone can see product likes" ON public.digital_product_likes;
CREATE POLICY "Likes visible on visible items" ON public.digital_product_likes FOR SELECT TO authenticated USING (item_id IN (SELECT id FROM public.selling_items));
DROP POLICY IF EXISTS "Anyone can see shares" ON public.digital_product_shares;
CREATE POLICY "Shares visible on visible items" ON public.digital_product_shares FOR SELECT TO authenticated USING (item_id IN (SELECT id FROM public.selling_items));
DROP POLICY IF EXISTS "Anyone can view product views" ON public.digital_product_views;
CREATE POLICY "Views visible on visible items" ON public.digital_product_views FOR SELECT TO authenticated USING (item_id IN (SELECT id FROM public.selling_items));

-- Livestreams: creator only (contains stream keys)
DROP POLICY IF EXISTS livestream_public ON public.livestream_sessions;

-- Event series: enable RLS, creator only
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_series TO authenticated;
GRANT ALL ON public.event_series TO service_role;
REVOKE ALL ON public.event_series FROM anon;
ALTER TABLE public.event_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Creators manage their series" ON public.event_series FOR ALL TO authenticated
  USING (creator_id = (select auth.uid())) WITH CHECK (creator_id = (select auth.uid()));
CREATE INDEX IF NOT EXISTS event_series_creator_id_idx ON public.event_series (creator_id);

-- Conversations: only group chats created by their admin; 1:1 via function
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
CREATE POLICY "Users create group chats they admin" ON public.conversations FOR INSERT TO authenticated
  WITH CHECK (is_group = true AND group_admin_id = (select auth.uid()));

-- Function search path
CREATE OR REPLACE FUNCTION public.delete_own_comment(comment_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
DECLARE
  comment_user_id uuid;
  current_user_id uuid;
BEGIN
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT c.user_id INTO comment_user_id FROM public.digital_product_comments c WHERE c.id = comment_id;
  IF comment_user_id IS NULL THEN RAISE EXCEPTION 'Comment not found'; END IF;
  IF comment_user_id <> current_user_id THEN RAISE EXCEPTION 'You can only delete your own comments'; END IF;
  UPDATE public.digital_product_comments SET is_deleted = true, updated_at = pg_catalog.now() WHERE id = comment_id;
  RETURN true;
END;
$function$;

-- Storage: uploads go into the uploader's own folder
DROP POLICY IF EXISTS "Authenticated users can upload project files" ON storage.objects;
CREATE POLICY "Users upload project files to own folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'project-files' AND (storage.foldername(name))[1] = (select auth.uid()::text));