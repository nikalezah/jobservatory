import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  searchProfileInputSchema,
  type SearchProfileInput,
} from "../../shared/schemas";
import { TextField } from "@/components/form-fields";
import {
  SourceFormDialog,
  toSourceInput,
} from "@/components/source-form-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { FieldError } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, unwrap } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { searchProfileQuery, sourcesQuery, type Source } from "@/lib/queries";

export function SearchPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t.search.title}</h1>
      <CriteriaCard />
      <SourcesCard />
    </div>
  );
}

function CriteriaCard() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const profile = useQuery(searchProfileQuery);
  const form = useForm({
    resolver: zodResolver(searchProfileInputSchema),
    values: profile.data ? { criteria: profile.data.criteria } : undefined,
    resetOptions: { keepDirtyValues: true },
    defaultValues: { criteria: "" },
  });
  const save = useMutation({
    mutationFn: (input: SearchProfileInput) =>
      unwrap(api["search-profile"].put(input)),
    onSuccess: (saved) => {
      queryClient.setQueryData(searchProfileQuery.queryKey, saved);
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.search.criteriaTitle}</CardTitle>
        <CardDescription>{t.search.criteriaDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) =>
            void form.handleSubmit((values) => save.mutate(values))(event)
          }
        >
          <TextField
            control={form.control}
            name="criteria"
            label={t.search.criteriaLabel}
            multiline
            rows={8}
            placeholder={t.search.criteriaPlaceholder}
          />
          {save.error && <FieldError>{save.error.message}</FieldError>}
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              disabled={save.isPending || !form.formState.isDirty}
            >
              {t.actions.save}
            </Button>
            {save.isSuccess && !form.formState.isDirty && (
              <span className="text-sm text-muted-foreground">
                {t.search.saved}
              </span>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function SourcesCard() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const sources = useQuery(sourcesQuery);
  const [editing, setEditing] = useState<Source | "new" | null>(null);

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["sources"] });
  const toggle = useMutation({
    mutationFn: (source: Source) =>
      unwrap(
        api
          .sources({ id: source.id })
          .put({ ...toSourceInput(source), enabled: !source.enabled }),
      ),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (source: Source) =>
      unwrap(api.sources({ id: source.id }).delete()),
    onSuccess: invalidate,
  });
  const error = toggle.error ?? remove.error;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.search.sourcesTitle}</CardTitle>
        <CardDescription>{t.search.sourcesDescription}</CardDescription>
        <CardAction>
          <Button onClick={() => setEditing("new")}>
            <PlusIcon />
            {t.actions.add}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {error && <FieldError>{error.message}</FieldError>}
        {sources.data?.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>{t.search.sourcesEmptyTitle}</EmptyTitle>
              <EmptyDescription>
                {t.search.sourcesEmptyDescription}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.search.columns.source}</TableHead>
                <TableHead>{t.search.columns.instructions}</TableHead>
                <TableHead>{t.search.columns.enabled}</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.data?.map((source) => (
                <TableRow key={source.id}>
                  <TableCell className="max-w-72 whitespace-normal">
                    <div className="flex items-center gap-2 font-medium">
                      {source.name}
                      {source.requiresLogin && (
                        <Badge variant="outline">{t.search.signIn}</Badge>
                      )}
                    </div>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-muted-foreground hover:underline"
                    >
                      {source.url}
                    </a>
                  </TableCell>
                  <TableCell className="max-w-96 whitespace-normal text-muted-foreground">
                    <p className="line-clamp-2">{source.instructions}</p>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={source.enabled}
                      disabled={toggle.isPending}
                      onCheckedChange={() => toggle.mutate(source)}
                      aria-label={t.search.columns.enabled}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t.actions.edit}
                        onClick={() => setEditing(source)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={t.actions.delete}
                        disabled={remove.isPending}
                        onClick={() => {
                          if (
                            window.confirm(t.search.confirmDelete(source.name))
                          )
                            remove.mutate(source);
                        }}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
      {editing !== null && (
        <SourceFormDialog
          key={editing === "new" ? "new" : editing.id}
          source={editing === "new" ? undefined : editing}
          open
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}
    </Card>
  );
}
