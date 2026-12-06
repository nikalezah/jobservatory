import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { vacancyStatuses, type VacancyStatus } from "../../shared/schemas";
import { VacancyFormDialog } from "@/components/vacancy-form-dialog";
import { VacancySheet } from "@/components/vacancy-sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useI18n } from "@/lib/i18n";
import { sourcesQuery, vacanciesQuery, type VacancyRow } from "@/lib/queries";

export const vacanciesSearchSchema = z.object({
  status: z
    .enum([...vacancyStatuses, "all"])
    .default("new")
    .catch("new"),
  sourceId: z.coerce.number().int().positive().optional().catch(undefined),
});

const statusTabs = [...vacancyStatuses, "all"] as const;

const statusBadge: Record<VacancyStatus, "default" | "secondary" | "outline"> =
  {
    new: "default",
    interested: "secondary",
    dismissed: "outline",
  };

export function VacanciesPage() {
  const { t, formatDateTime } = useI18n();
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const [selected, setSelected] = useState<VacancyRow | null>(null);
  const [adding, setAdding] = useState(false);

  const sources = useQuery(sourcesQuery);
  const vacancies = useQuery(
    vacanciesQuery({
      status: search.status === "all" ? undefined : search.status,
      sourceId: search.sourceId,
    }),
  );

  const sourceItems = [
    { value: "all", label: t.vacancies.allSources },
    ...(sources.data ?? []).map((source) => ({
      value: String(source.id),
      label: source.name,
    })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-xl font-semibold">{t.vacancies.title}</h1>
        <Button onClick={() => setAdding(true)}>
          <PlusIcon />
          {t.actions.add}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {statusTabs.map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={search.status === tab ? "outline" : "ghost"}
              onClick={() =>
                void navigate({
                  search: (prev) => ({ ...prev, status: tab }),
                })
              }
            >
              {t.vacancies.tabs[tab]}
            </Button>
          ))}
        </div>
        <Select
          items={sourceItems}
          value={
            search.sourceId === undefined ? "all" : String(search.sourceId)
          }
          onValueChange={(value) =>
            void navigate({
              search: (prev) => ({
                ...prev,
                sourceId: value && value !== "all" ? Number(value) : undefined,
              }),
            })
          }
        >
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sourceItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {vacancies.isError ? (
        <p className="text-sm text-destructive">{vacancies.error.message}</p>
      ) : vacancies.data?.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>{t.vacancies.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.vacancies.emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.vacancies.columns.vacancy}</TableHead>
              <TableHead>{t.vacancies.columns.location}</TableHead>
              <TableHead>{t.vacancies.columns.salary}</TableHead>
              <TableHead>{t.vacancies.columns.source}</TableHead>
              <TableHead>{t.vacancies.columns.added}</TableHead>
              <TableHead>{t.vacancies.columns.status}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vacancies.data?.map((vacancy) => (
              <TableRow
                key={vacancy.id}
                className="cursor-pointer"
                onClick={() => setSelected(vacancy)}
              >
                <TableCell className="max-w-80 whitespace-normal">
                  <div className="font-medium">{vacancy.title}</div>
                  {vacancy.company && (
                    <div className="text-muted-foreground">
                      {vacancy.company}
                    </div>
                  )}
                </TableCell>
                <TableCell className="max-w-48 whitespace-normal">
                  {vacancy.location}
                </TableCell>
                <TableCell>{vacancy.salary}</TableCell>
                <TableCell>
                  {vacancy.sourceName ??
                    (vacancy.addedBy === "owner"
                      ? t.vacancies.addedByYou
                      : "—")}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(vacancy.createdAt)}
                </TableCell>
                <TableCell>
                  <Badge variant={statusBadge[vacancy.status]}>
                    {t.status[vacancy.status]}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <VacancySheet
        vacancy={selected}
        onChange={setSelected}
        onClose={() => setSelected(null)}
      />
      <VacancyFormDialog open={adding} onOpenChange={setAdding} />
    </div>
  );
}
