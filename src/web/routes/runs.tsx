import { useQuery } from "@tanstack/react-query";
import { CopyIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useI18n } from "@/lib/i18n";
import { runsQuery, type Run } from "@/lib/queries";

export function RunsPage() {
  const { t, formatDateTime } = useI18n();
  const runs = useQuery(runsQuery);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{t.runs.title}</h1>
      <ConnectCard />
      {runs.isError ? (
        <p className="text-sm text-destructive">{runs.error.message}</p>
      ) : runs.data?.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>{t.runs.emptyTitle}</EmptyTitle>
            <EmptyDescription>{t.runs.emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.runs.columns.started}</TableHead>
              <TableHead>{t.runs.columns.duration}</TableHead>
              <TableHead className="text-right">
                {t.runs.columns.saved}
              </TableHead>
              <TableHead className="text-right">
                {t.runs.columns.skipped}
              </TableHead>
              <TableHead>{t.runs.columns.summary}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.data?.map((run) => (
              <TableRow key={run.id} className="align-top">
                <TableCell>{formatDateTime(run.startedAt)}</TableCell>
                <TableCell>
                  <RunDuration run={run} />
                </TableCell>
                <TableCell className="text-right">{run.savedCount}</TableCell>
                <TableCell className="text-right">{run.skippedCount}</TableCell>
                <TableCell className="max-w-xl whitespace-normal">
                  <p className="whitespace-pre-wrap">{run.summary}</p>
                  {run.errors.length > 0 && (
                    <ul className="mt-2 list-disc pl-4 text-destructive">
                      {run.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function RunDuration({ run }: { run: Run }) {
  const { t } = useI18n();
  if (run.finishedAt === null)
    return <Badge variant="outline">{t.runs.unfinished}</Badge>;
  const minutes = Math.max(
    1,
    Math.round((run.finishedAt - run.startedAt) / 60_000),
  );
  return (
    <span className="text-muted-foreground">{t.runs.minutes(minutes)}</span>
  );
}

function ConnectCard() {
  const { t } = useI18n();
  const command = `claude mcp add --transport http jobservatory ${window.location.origin}/mcp`;
  const [copied, setCopied] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.runs.connectTitle}</CardTitle>
        <CardDescription>{t.runs.connectDescription}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-2">
        <code className="flex-1 overflow-x-auto rounded-md bg-muted px-3 py-2 text-sm whitespace-nowrap">
          {command}
        </code>
        <Button
          variant="outline"
          size="icon"
          aria-label={t.actions.copy}
          onClick={() =>
            void navigator.clipboard
              .writeText(command)
              .then(() => setCopied(true))
          }
        >
          <CopyIcon />
        </Button>
        {copied && (
          <span className="text-sm text-muted-foreground">{t.runs.copied}</span>
        )}
      </CardContent>
    </Card>
  );
}
