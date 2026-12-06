import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AppLayout } from "./components/app-layout";
import { RunsPage } from "./routes/runs";
import { SearchPage } from "./routes/search";
import { VacanciesPage, vacanciesSearchSchema } from "./routes/vacancies";

const rootRoute = createRootRoute({ component: AppLayout });

const vacanciesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: vacanciesSearchSchema,
  component: VacanciesPage,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  component: SearchPage,
});

const runsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/runs",
  component: RunsPage,
});

const routeTree = rootRoute.addChildren([
  vacanciesRoute,
  searchRoute,
  runsRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
