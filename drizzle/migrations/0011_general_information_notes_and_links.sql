CREATE TABLE public.info_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES public.worlds(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (world_id, id)
);
CREATE UNIQUE INDEX info_folders_world_name_key ON public.info_folders (world_id, lower(name));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.info_folders TO authenticated;
GRANT ALL ON public.info_folders TO service_role;
ALTER TABLE public.info_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "World members read info folders" ON public.info_folders FOR SELECT TO authenticated USING (public.is_world_member(world_id, auth.uid()));
CREATE POLICY "World editors create info folders" ON public.info_folders FOR INSERT TO authenticated WITH CHECK ((public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) AND user_id = auth.uid());
CREATE POLICY "World editors update info folders" ON public.info_folders FOR UPDATE TO authenticated USING (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) WITH CHECK (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid()));
CREATE POLICY "World editors delete info folders" ON public.info_folders FOR DELETE TO authenticated USING (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid()));

CREATE TABLE public.info_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES public.worlds(id) ON DELETE CASCADE,
  folder_id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (world_id, id),
  FOREIGN KEY (world_id, folder_id) REFERENCES public.info_folders(world_id, id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.info_notes TO authenticated;
GRANT ALL ON public.info_notes TO service_role;
ALTER TABLE public.info_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "World members read info notes" ON public.info_notes FOR SELECT TO authenticated USING (public.is_world_member(world_id, auth.uid()));
CREATE POLICY "World editors create info notes" ON public.info_notes FOR INSERT TO authenticated WITH CHECK ((public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) AND user_id = auth.uid());
CREATE POLICY "World editors update info notes" ON public.info_notes FOR UPDATE TO authenticated USING (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) WITH CHECK (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid()));
CREATE POLICY "World editors delete info notes" ON public.info_notes FOR DELETE TO authenticated USING (public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid()));

CREATE TABLE public.info_note_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES public.worlds(id) ON DELETE CASCADE,
  note_a_id uuid NOT NULL,
  note_b_id uuid NOT NULL,
  created_by uuid NOT NULL,
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','ai')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (world_id, note_a_id, note_b_id),
  CHECK (note_a_id < note_b_id),
  FOREIGN KEY (world_id, note_a_id) REFERENCES public.info_notes(world_id, id) ON DELETE CASCADE,
  FOREIGN KEY (world_id, note_b_id) REFERENCES public.info_notes(world_id, id) ON DELETE CASCADE
);
GRANT SELECT, INSERT ON public.info_note_links TO authenticated;
GRANT ALL ON public.info_note_links TO service_role;
ALTER TABLE public.info_note_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "World members read info links" ON public.info_note_links FOR SELECT TO authenticated USING (public.is_world_member(world_id, auth.uid()));
CREATE POLICY "World editors create manual info links" ON public.info_note_links FOR INSERT TO authenticated WITH CHECK ((public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) AND created_by = auth.uid() AND source = 'manual');

CREATE TABLE public.info_link_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  world_id uuid NOT NULL REFERENCES public.worlds(id) ON DELETE CASCADE,
  note_id uuid NOT NULL,
  suggested_note_id uuid NOT NULL,
  created_by uuid NOT NULL,
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','dismissed','undone')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (note_id <> suggested_note_id),
  FOREIGN KEY (world_id, note_id) REFERENCES public.info_notes(world_id, id) ON DELETE CASCADE,
  FOREIGN KEY (world_id, suggested_note_id) REFERENCES public.info_notes(world_id, id) ON DELETE CASCADE
);
CREATE UNIQUE INDEX info_pending_suggestion_pair_key ON public.info_link_suggestions (world_id, note_id, suggested_note_id) WHERE status = 'pending';
GRANT SELECT, INSERT ON public.info_link_suggestions TO authenticated;
GRANT ALL ON public.info_link_suggestions TO service_role;
ALTER TABLE public.info_link_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "World members read info suggestions" ON public.info_link_suggestions FOR SELECT TO authenticated USING (public.is_world_member(world_id, auth.uid()));
CREATE POLICY "World editors create info suggestions" ON public.info_link_suggestions FOR INSERT TO authenticated WITH CHECK ((public.is_world_editor(world_id, auth.uid()) OR public.is_world_owner(world_id, auth.uid())) AND created_by = auth.uid() AND status = 'pending');

CREATE TRIGGER touch_info_folders_updated_at BEFORE UPDATE ON public.info_folders FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_info_notes_updated_at BEFORE UPDATE ON public.info_notes FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_info_suggestions_updated_at BEFORE UPDATE ON public.info_link_suggestions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.info_accept_link_suggestion(_suggestion_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s public.info_link_suggestions%ROWTYPE;
  a uuid;
  b uuid;
  link_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Přihlášení je vyžadováno'; END IF;
  SELECT * INTO s FROM public.info_link_suggestions WHERE id = _suggestion_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.is_world_editor(s.world_id, auth.uid()) OR public.is_world_owner(s.world_id, auth.uid())) THEN
    RAISE EXCEPTION 'Návrh neexistuje nebo nemáte oprávnění';
  END IF;
  IF s.status <> 'pending' THEN RAISE EXCEPTION 'Návrh už byl vyřízen'; END IF;
  a := least(s.note_id, s.suggested_note_id);
  b := greatest(s.note_id, s.suggested_note_id);
  INSERT INTO public.info_note_links (world_id, note_a_id, note_b_id, created_by, source)
  VALUES (s.world_id, a, b, auth.uid(), 'ai')
  ON CONFLICT (world_id, note_a_id, note_b_id) DO NOTHING
  RETURNING id INTO link_id;
  IF link_id IS NULL THEN
    SELECT id INTO link_id FROM public.info_note_links WHERE world_id = s.world_id AND note_a_id = a AND note_b_id = b;
  END IF;
  UPDATE public.info_link_suggestions SET status = 'accepted' WHERE id = s.id;
  RETURN link_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.info_dismiss_link_suggestion(_suggestion_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s public.info_link_suggestions%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Přihlášení je vyžadováno'; END IF;
  SELECT * INTO s FROM public.info_link_suggestions WHERE id = _suggestion_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.is_world_editor(s.world_id, auth.uid()) OR public.is_world_owner(s.world_id, auth.uid())) THEN
    RAISE EXCEPTION 'Návrh neexistuje nebo nemáte oprávnění';
  END IF;
  IF s.status <> 'pending' THEN RAISE EXCEPTION 'Návrh už byl vyřízen'; END IF;
  UPDATE public.info_link_suggestions SET status = 'dismissed' WHERE id = s.id;
END;
$$;

CREATE OR REPLACE FUNCTION public.info_unlink_notes(_link_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  link public.info_note_links%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Přihlášení je vyžadováno'; END IF;
  SELECT * INTO link FROM public.info_note_links WHERE id = _link_id FOR UPDATE;
  IF NOT FOUND OR NOT (public.is_world_editor(link.world_id, auth.uid()) OR public.is_world_owner(link.world_id, auth.uid())) THEN
    RAISE EXCEPTION 'Propojení neexistuje nebo nemáte oprávnění';
  END IF;
  DELETE FROM public.info_note_links WHERE id = link.id;
  UPDATE public.info_link_suggestions
  SET status = 'undone'
  WHERE world_id = link.world_id AND status = 'accepted'
    AND ((note_id = link.note_a_id AND suggested_note_id = link.note_b_id) OR (note_id = link.note_b_id AND suggested_note_id = link.note_a_id));
END;
$$;

REVOKE EXECUTE ON FUNCTION public.info_accept_link_suggestion(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.info_dismiss_link_suggestion(uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.info_unlink_notes(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.info_accept_link_suggestion(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.info_dismiss_link_suggestion(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.info_unlink_notes(uuid) TO authenticated, service_role;

INSERT INTO public.role_permissions (role, page, can_view, can_edit) VALUES
  ('admin', 'information', true, true),
  ('editor', 'information', true, true),
  ('viewer', 'information', true, false)
ON CONFLICT (role, page) DO UPDATE SET can_view = EXCLUDED.can_view, can_edit = EXCLUDED.can_edit;