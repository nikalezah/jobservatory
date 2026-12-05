import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export function HomePage() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data, error } = await api.api.health.get();
      if (error) throw error;
      return data;
    },
  });

  const status = health.isPending
    ? "…"
    : health.isError
      ? "unavailable"
      : health.data.status;

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-semibold">jobservatory</h1>
      <p className="text-sm text-muted-foreground">API: {status}</p>
      <Button variant="outline" onClick={() => void health.refetch()}>
        Refresh
      </Button>
    </main>
  );
}
