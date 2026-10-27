
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Czytelnik',
  bio text,
  favorite_genres text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.invite_codes (
  code text PRIMARY KEY,
  created_by uuid,
  max_uses int NOT NULL DEFAULT 1,
  uses int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.invite_codes TO authenticated;
GRANT ALL ON public.invite_codes TO service_role;
ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "See own codes" ON public.invite_codes FOR SELECT TO authenticated USING (created_by = auth.uid());
CREATE POLICY "Create own codes" ON public.invite_codes FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND uses = 0 AND max_uses BETWEEN 1 AND 5);
CREATE POLICY "Delete own codes" ON public.invite_codes FOR DELETE TO authenticated USING (created_by = auth.uid());

INSERT INTO public.invite_codes (code, max_uses) VALUES ('ZAKLADKA-START', 10);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_code text := upper(trim(coalesce(NEW.raw_user_meta_data->>'invite_code', '')));
  v_updated int;
BEGIN
  UPDATE public.invite_codes SET uses = uses + 1
    WHERE code = v_code AND uses < max_uses;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated = 0 THEN
    RAISE EXCEPTION 'Nieprawidłowy lub wykorzystany kod zaproszenia';
  END IF;
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, coalesce(nullif(trim(NEW.raw_user_meta_data->>'display_name'), ''), split_part(NEW.email, '@', 1)));
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE DEFAULT auth.uid(),
  title text NOT NULL,
  author text NOT NULL,
  genre text,
  why text NOT NULL,
  cover_url text,
  links jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recommendations TO authenticated;
GRANT ALL ON public.recommendations TO service_role;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read recs" ON public.recommendations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert own recs" ON public.recommendations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Update own recs" ON public.recommendations FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Delete own recs" ON public.recommendations FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id uuid NOT NULL REFERENCES public.recommendations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE DEFAULT auth.uid(),
  rating smallint CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.comments TO authenticated;
GRANT ALL ON public.comments TO service_role;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read comments" ON public.comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert own comments" ON public.comments FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Delete own comments" ON public.comments FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.reading_list (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE DEFAULT auth.uid(),
  recommendation_id uuid NOT NULL REFERENCES public.recommendations(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, recommendation_id)
);
GRANT SELECT, INSERT, DELETE ON public.reading_list TO authenticated;
GRANT ALL ON public.reading_list TO service_role;
ALTER TABLE public.reading_list ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read lists" ON public.reading_list FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert own list" ON public.reading_list FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Delete own list" ON public.reading_list FOR DELETE TO authenticated USING (user_id = auth.uid());
