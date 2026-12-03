ALTER TABLE public.service_requests ALTER COLUMN assigned_member_id DROP NOT NULL;

CREATE TABLE public.peticao_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL DEFAULT public.current_org_id() REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text,
  member_id uuid REFERENCES public.team_members(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.peticao_tags TO authenticated;
GRANT ALL ON public.peticao_tags TO service_role;
ALTER TABLE public.peticao_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY peticao_tags_select ON public.peticao_tags FOR SELECT TO authenticated USING (organization_id = public.current_org_id());
CREATE POLICY peticao_tags_insert ON public.peticao_tags FOR INSERT TO authenticated WITH CHECK (organization_id = public.current_org_id());
CREATE POLICY peticao_tags_update ON public.peticao_tags FOR UPDATE TO authenticated USING (organization_id = public.current_org_id()) WITH CHECK (organization_id = public.current_org_id());
CREATE POLICY peticao_tags_delete ON public.peticao_tags FOR DELETE TO authenticated USING (organization_id = public.current_org_id());

CREATE TABLE public.peticao_tag_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL DEFAULT public.current_org_id() REFERENCES public.organizations(id) ON DELETE CASCADE,
  service_request_id uuid NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.peticao_tags(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (service_request_id, tag_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.peticao_tag_links TO authenticated;
GRANT ALL ON public.peticao_tag_links TO service_role;
ALTER TABLE public.peticao_tag_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY peticao_tag_links_select ON public.peticao_tag_links FOR SELECT TO authenticated USING (organization_id = public.current_org_id());
CREATE POLICY peticao_tag_links_insert ON public.peticao_tag_links FOR INSERT TO authenticated WITH CHECK (organization_id = public.current_org_id());
CREATE POLICY peticao_tag_links_update ON public.peticao_tag_links FOR UPDATE TO authenticated USING (organization_id = public.current_org_id()) WITH CHECK (organization_id = public.current_org_id());
CREATE POLICY peticao_tag_links_delete ON public.peticao_tag_links FOR DELETE TO authenticated USING (organization_id = public.current_org_id());