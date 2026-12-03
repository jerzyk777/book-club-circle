-- Uproszczony klub: wejście na wspólne hasło + imię, bez kont.
-- Skrypt można uruchomić wielokrotnie – nic nie zepsuje ani nie zdubluje.
-- Wszystkie odczyty i zapisy idą przez funkcje serwera (klucz service_role),
-- dlatego nowe tabele są zamknięte dla anonimowych i zalogowanych klientów.

-- 1. Ustawienia klubu (hasło)
CREATE TABLE IF NOT EXISTS public.club_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  password text NOT NULL
);
INSERT INTO public.club_settings (id, password) VALUES (1, 'zakładka')
  ON CONFLICT (id) DO NOTHING;

-- 2. Książki
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  category text,
  recommended_by text NOT NULL,
  description text,
  cover_path text,
  created_by text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_by text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX IF NOT EXISTS books_created_at_idx ON public.books (created_at DESC);

-- 3. Historia zmian (wypełniana automatycznie przez wyzwalacz)
CREATE TABLE IF NOT EXISTS public.change_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id uuid NOT NULL,
  book_title text NOT NULL,
  action text NOT NULL,
  actor text NOT NULL,
  before jsonb,
  after jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS change_log_created_at_idx ON public.change_log (created_at DESC);

CREATE OR REPLACE FUNCTION public.log_book_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  v_action text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'dodano';
  ELSIF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
    v_action := 'usunięto';
  ELSIF NEW.deleted_at IS NULL AND OLD.deleted_at IS NOT NULL THEN
    v_action := 'przywrócono';
  ELSE
    v_action := 'edytowano';
  END IF;

  INSERT INTO public.change_log (book_id, book_title, action, actor, before, after)
  VALUES (
    NEW.id,
    NEW.title,
    v_action,
    NEW.updated_by,
    CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) END,
    to_jsonb(NEW)
  );
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS books_log_change ON public.books;
CREATE TRIGGER books_log_change AFTER INSERT OR UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.log_book_change();

-- Czytelny widok historii (do podglądu w widoku bazy danych)
CREATE OR REPLACE VIEW public.historia_zmian WITH (security_invoker = true) AS
  SELECT created_at AS kiedy, actor AS kto, action AS co, book_title AS ksiazka, book_id
  FROM public.change_log
  ORDER BY created_at DESC;

-- 4. Dostęp: tylko serwer aplikacji (service_role)
ALTER TABLE public.club_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.club_settings, public.books, public.change_log, public.historia_zmian FROM anon, authenticated;
GRANT ALL ON public.club_settings, public.books, public.change_log, public.historia_zmian TO service_role;

-- 5. Okładki: publiczny odczyt (losowe nazwy plików), zapis tylko przez serwer
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('covers', 'covers', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;
