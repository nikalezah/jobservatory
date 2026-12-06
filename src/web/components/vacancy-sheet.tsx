import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLinkIcon } from "lucide-react";
import type { VacancyStatus } from "../../shared/schemas";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { api, unwrap } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { VacancyRow } from "@/lib/queries";

const statusActions: VacancyStatus[] = ["interested", "dismissed", "new"];

export function VacancySheet({
  vacancy,
  onChange,
  onClose,
}: {
  vacancy: VacancyRow | null;
  onChange: (vacancy: VacancyRow) => void;
  onClose: () => void;
}) {
  const { t, formatDateTime } = useI18n();
  const queryClient = useQueryClient();
  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: VacancyStatus }) =>
      unwrap(api.vacancies({ id }).patch({ status })),
    onSuccess: async (updated) => {
      if (vacancy) onChange({ ...updated, sourceName: vacancy.sourceName });
      await queryClient.invalidateQueries({ queryKey: ["vacancies"] });
    },
  });

  return (
    <Sheet open={vacancy !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        {vacancy && (
          <>
            <SheetHeader>
              <SheetTitle className="pr-8 text-lg">{vacancy.title}</SheetTitle>
              <SheetDescription>
                {[vacancy.company, vacancy.location, vacancy.salary]
                  .filter(Boolean)
                  .join(" · ")}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-5 px-4">
              <a
                href={vacancy.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
              >
                {t.vacancySheet.open}
                <ExternalLinkIcon className="size-3.5" />
              </a>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted-foreground">
                  {t.vacancySheet.status}
                </dt>
                <dd>{t.status[vacancy.status]}</dd>
                <dt className="text-muted-foreground">
                  {t.vacancySheet.source}
                </dt>
                <dd>{vacancy.sourceName ?? "—"}</dd>
                <dt className="text-muted-foreground">
                  {t.vacancySheet.added}
                </dt>
                <dd>
                  {formatDateTime(vacancy.createdAt)},{" "}
                  {vacancy.addedBy === "agent"
                    ? t.vacancySheet.byAgent
                    : t.vacancySheet.byYou}
                </dd>
              </dl>
              {vacancy.agentNote && (
                <section className="rounded-lg bg-muted p-3 text-sm">
                  <h3 className="mb-1 font-medium">
                    {t.vacancySheet.agentNote}
                  </h3>
                  <p className="whitespace-pre-wrap">{vacancy.agentNote}</p>
                </section>
              )}
              {vacancy.description && (
                <section className="text-sm">
                  <h3 className="mb-1 font-medium">
                    {t.vacancySheet.description}
                  </h3>
                  <p className="whitespace-pre-wrap text-muted-foreground">
                    {vacancy.description}
                  </p>
                </section>
              )}
            </div>
            <SheetFooter className="flex-row flex-wrap">
              {statusActions
                .filter((status) => status !== vacancy.status)
                .map((status) => (
                  <Button
                    key={status}
                    variant={status === "interested" ? "default" : "outline"}
                    disabled={setStatus.isPending}
                    onClick={() => setStatus.mutate({ id: vacancy.id, status })}
                  >
                    {status === "new"
                      ? t.vacancySheet.backToNew
                      : t.status[status]}
                  </Button>
                ))}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
