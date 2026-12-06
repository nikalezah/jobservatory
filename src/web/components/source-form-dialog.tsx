import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { sourceInputSchema, type SourceInput } from "../../shared/schemas";
import { SwitchField, TextField } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { api, unwrap } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Source } from "@/lib/queries";

const emptySource: SourceInput = {
  name: "",
  url: "",
  instructions: "",
  requiresLogin: false,
  enabled: true,
};

export function toSourceInput(source: Source): SourceInput {
  return {
    name: source.name,
    url: source.url,
    instructions: source.instructions,
    requiresLogin: source.requiresLogin,
    enabled: source.enabled,
  };
}

export function SourceFormDialog({
  source,
  open,
  onOpenChange,
}: {
  source?: Source;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(sourceInputSchema),
    defaultValues: source ? toSourceInput(source) : emptySource,
  });
  const save = useMutation({
    mutationFn: (input: SourceInput) =>
      unwrap(
        source
          ? api.sources({ id: source.id }).put(input)
          : api.sources.post(input),
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["sources"] });
      onOpenChange(false);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {source ? t.sourceForm.editTitle : t.sourceForm.newTitle}
          </DialogTitle>
        </DialogHeader>
        <form
          id="source-form"
          onSubmit={(event) =>
            void form.handleSubmit((values) => save.mutate(values))(event)
          }
        >
          <FieldGroup>
            <TextField
              control={form.control}
              name="name"
              label={t.sourceForm.name}
            />
            <TextField
              control={form.control}
              name="url"
              label={t.sourceForm.url}
              description={t.sourceForm.urlDescription}
            />
            <TextField
              control={form.control}
              name="instructions"
              label={t.sourceForm.instructions}
              description={t.sourceForm.instructionsDescription}
              multiline
              rows={4}
            />
            <SwitchField
              control={form.control}
              name="requiresLogin"
              label={t.sourceForm.requiresLogin}
              description={t.sourceForm.requiresLoginDescription}
            />
            <SwitchField
              control={form.control}
              name="enabled"
              label={t.sourceForm.enabled}
              description={t.sourceForm.enabledDescription}
            />
            {save.error && <FieldError>{save.error.message}</FieldError>}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="submit" form="source-form" disabled={save.isPending}>
            {t.actions.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
