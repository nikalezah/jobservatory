import { Link, Outlet } from "@tanstack/react-router";
import { LanguageMenu, ThemeMenu } from "@/components/preference-menus";
import { useI18n } from "@/lib/i18n";

const links = [
  { to: "/", key: "vacancies" },
  { to: "/search", key: "search" },
  { to: "/runs", key: "runs" },
] as const;

export function AppLayout() {
  const { t } = useI18n();

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <span className="font-semibold">Jobservatory</span>
          <nav className="flex gap-1 text-sm">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-muted text-foreground" }}
                activeOptions={{ exact: true, includeSearch: false }}
              >
                {t.nav[link.key]}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <LanguageMenu />
            <ThemeMenu />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
