import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { vacancyInputSchema, type VacancyInput } from "../../shared/schemas";
import { TextField } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { api, ApiError, unwrap } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const emptyVacancy: VacancyInput = {
  url: "",
  title: "",
  company: "",
  location: "",
  salary: "",
  description: "",
};

export function VacancyFormDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const form = useForm({
    resolver: zodResolver(vacancyInputSchema),
    defaultValues: emptyVacancy,
  });
  const create = useMutation({
    mutationFn: (input: VacancyInput) => unwrap(api.vacancies.post(input)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["vacancies"] });
      form.reset(emptyVacancy);
      onOpenChange(false);
    },
  });

  const error =
    create.error instanceof ApiError && create.error.status === 409
      ? t.vacancyForm.duplicate
      : create.error?.message;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.vacancyForm.title}</DialogTitle>
        </DialogHeader>
        <form
          id="vacancy-form"
          onSubmit={(event) =>
            void form.handleSubmit((values) => create.mutate(values))(event)
          }
        >
          <FieldGroup>
            <TextField
              control={form.control}
              name="url"
              label={t.vacancyForm.url}
            />
            <TextField
              control={form.control}
              name="title"
              label={t.vacancyForm.name}
            />
            <TextField
              control={form.control}
              name="company"
              label={t.vacancyForm.company}
            />
            <TextField
              control={form.control}
              name="location"
              label={t.vacancyForm.location}
              placeholder={t.vacancyForm.locationPlaceholder}
            />
            <TextField
              control={form.control}
              name="salary"
              label={t.vacancyForm.salary}
            />
            <TextField
              control={form.control}
              name="description"
              label={t.vacancyForm.description}
              multiline
              rows={5}
            />
            {error && <FieldError>{error}</FieldError>}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="submit" form="vacancy-form" disabled={create.isPending}>
            {t.actions.add}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
