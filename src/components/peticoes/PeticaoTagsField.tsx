import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { DeadlineTagBadges } from "@/components/deadlines/DeadlineTagBadges";
import {
  PeticaoTag,
  usePeticaoTags,
  usePeticaoTagLinks,
  useSavePeticaoTag,
  useDeletePeticaoTag,
  useTogglePeticaoTag,
} from "@/hooks/usePeticaoTags";

const COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280"];

export function PeticaoTagsField({ peticaoId }: { peticaoId: string }) {
  const { data: tags } = usePeticaoTags();
  const { data: links } = usePeticaoTagLinks();
  const save = useSavePeticaoTag();
  const del = useDeletePeticaoTag();
  const toggle = useTogglePeticaoTag();
  const [editing, setEditing] = useState<{ id?: string; name: string; color: string } | null>(null);

  const selected = links?.[peticaoId] || [];
  const isOn = (t: PeticaoTag) => selected.some((s) => s.id === t.id);

  const submit = async () => {
    if (!editing?.name.trim()) return toast.error("Informe o nome da etiqueta");
    try {
      const created = await save.mutateAsync(editing);
      if (created) await toggle.mutateAsync({ peticaoId, tagId: created.id, on: true });
      setEditing(null);
    } catch (e: any) {
      toast.error(e.message?.includes("duplicate") ? "Já existe uma etiqueta com esse nome" : "Erro ao salvar etiqueta");
    }
  };

  const remove = (t: PeticaoTag) => {
    if (!confirm(`Excluir a etiqueta "${t.name}" de todas as petições?`)) return;
    del.mutate(t.id, { onError: () => toast.error("Erro ao excluir etiqueta") });
  };

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Tags className="h-4 w-4" /> Etiquetas
      </Label>
      <div className="flex flex-wrap items-center gap-1.5">
        <DeadlineTagBadges tags={selected} max={20} />
        <Popover onOpenChange={(o) => !o && setEditing(null)}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-6 px-2 text-xs">
              <Plus className="h-3 w-3 mr-1" /> Etiqueta
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-2" align="start">
            {editing ? (
              <div className="space-y-2">
                <Input
                  autoFocus
                  value={editing.name}
                  placeholder="Nome da etiqueta"
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                />
                <div className="flex flex-wrap gap-1.5">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Cor ${c}`}
                      className={cn("h-6 w-6 rounded-full border-2", editing.color === c ? "border-foreground" : "border-transparent")}
                      style={{ backgroundColor: c }}
                      onClick={() => setEditing({ ...editing, color: c })}
                    />
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Voltar</Button>
                  <Button size="sm" onClick={submit} disabled={save.isPending}>Salvar</Button>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="max-h-60 overflow-y-auto space-y-0.5">
                  {(tags || []).length === 0 && (
                    <p className="text-xs text-muted-foreground px-2 py-3 text-center">Nenhuma etiqueta criada.</p>
                  )}
                  {(tags || []).map((t) => (
                    <div key={t.id} className="flex items-center gap-1 rounded px-1.5 py-1 hover:bg-muted group">
                      <button
                        type="button"
                        className="flex flex-1 items-center gap-2 min-w-0 text-left text-sm"
                        onClick={() => toggle.mutate({ peticaoId, tagId: t.id, on: !isOn(t) })}
                      >
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: t.color || "#6b7280" }} />
                        <span className="truncate flex-1">{t.name}</span>
                        {isOn(t) && <Check className="h-4 w-4 text-primary" />}
                      </button>
                      <button type="button" aria-label="Editar etiqueta" className="p-1 text-muted-foreground hover:text-foreground"
                        onClick={() => setEditing({ id: t.id, name: t.name, color: t.color || COLORS[5] })}>
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label="Excluir etiqueta" className="p-1 text-muted-foreground hover:text-destructive"
                        onClick={() => remove(t)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <Button size="sm" variant="ghost" className="w-full justify-start"
                  onClick={() => setEditing({ name: "", color: COLORS[5] })}>
                  <Plus className="h-4 w-4 mr-1" /> Nova etiqueta
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
