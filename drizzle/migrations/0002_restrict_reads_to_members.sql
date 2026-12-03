CREATE OR REPLACE FUNCTION public.is_member()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.is_member() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_member() TO authenticated, service_role;

DROP POLICY IF EXISTS "Members read profiles" ON public.profiles;
CREATE POLICY "Members read profiles" ON public.profiles FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read recs" ON public.recommendations;
CREATE POLICY "Members read recs" ON public.recommendations FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read comments" ON public.comments;
CREATE POLICY "Members read comments" ON public.comments FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read lists" ON public.reading_list;
CREATE POLICY "Members read lists" ON public.reading_list FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read messages" ON public.messages;
CREATE POLICY "Members read messages" ON public.messages FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read meetings" ON public.meetings;
CREATE POLICY "Members read meetings" ON public.meetings FOR SELECT TO authenticated USING ((select public.is_member()));
DROP POLICY IF EXISTS "Members read attendees" ON public.meeting_attendees;
CREATE POLICY "Members read attendees" ON public.meeting_attendees FOR SELECT TO authenticated USING ((select public.is_member()));