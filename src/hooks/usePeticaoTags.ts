import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useOrganization } from "@/hooks/useOrganization";

export interface PeticaoTag {
  id: string;
  name: string;
  color: string | null;
}

export function usePeticaoTags() {
  const { data: organization } = useOrganization();
  return useQuery({
    queryKey: ["peticao-tags", organization?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("peticao_tags").select("id, name, color").order("name");
      if (error) throw error;
      return (data || []) as PeticaoTag[];
    },
    enabled: !!organization?.id,
  });
}

/** Map of service_request_id -> tags */
export function usePeticaoTagLinks() {
  const { data: organization } = useOrganization();
  return useQuery({
    queryKey: ["peticao-tag-links", organization?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("peticao_tag_links")
        .select("id, service_request_id, tag_id, peticao_tags:tag_id (id, name, color)");
      if (error) throw error;
      const map: Record<string, PeticaoTag[]> = {};
      (data || []).forEach((row: any) => {
        if (!row.peticao_tags) return;
        (map[row.service_request_id] ||= []).push(row.peticao_tags as PeticaoTag);
      });
      Object.values(map).forEach((t) => t.sort((a, b) => a.name.localeCompare(b.name)));
      return map;
    },
    enabled: !!organization?.id,
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["peticao-tags"] });
    qc.invalidateQueries({ queryKey: ["peticao-tag-links"] });
  };
}

export function useSavePeticaoTag() {
  const { data: organization } = useOrganization();
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ id, name, color }: { id?: string; name: string; color: string | null }) => {
      if (id) {
        const { error } = await supabase.from("peticao_tags").update({ name: name.trim(), color }).eq("id", id);
        if (error) throw error;
        return null;
      }
      if (!organization?.id) throw new Error("Organização não encontrada");
      const { data, error } = await supabase
        .from("peticao_tags")
        .insert({ organization_id: organization.id, name: name.trim(), color })
        .select("id, name, color")
        .single();
      if (error) throw error;
      return data as PeticaoTag;
    },
    onSuccess: invalidate,
  });
}

export function useDeletePeticaoTag() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error: e1 } = await supabase.from("peticao_tag_links").delete().eq("tag_id", id);
      if (e1) throw e1;
      const { error } = await supabase.from("peticao_tags").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useTogglePeticaoTag() {
  const { data: organization } = useOrganization();
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async ({ peticaoId, tagId, on }: { peticaoId: string; tagId: string; on: boolean }) => {
      if (on) {
        const { error } = await supabase
          .from("peticao_tag_links")
          .insert({ organization_id: organization!.id, service_request_id: peticaoId, tag_id: tagId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("peticao_tag_links")
          .delete()
          .eq("service_request_id", peticaoId)
          .eq("tag_id", tagId);
        if (error) throw error;
      }
    },
    onSuccess: invalidate,
  });
}
