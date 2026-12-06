import { queryOptions } from "@tanstack/react-query";
import type { VacancyStatus } from "../../shared/schemas";
import { api, unwrap } from "./api";

export type VacancyFilter = { status?: VacancyStatus; sourceId?: number };

const fetchSources = () => unwrap(api.sources.get());
const fetchSearchProfile = () => unwrap(api["search-profile"].get());
const fetchVacancies = (filter: VacancyFilter) =>
  unwrap(api.vacancies.get({ query: filter }));
const fetchRuns = () => unwrap(api.runs.get());

export type Source = Awaited<ReturnType<typeof fetchSources>>[number];
export type VacancyRow = Awaited<ReturnType<typeof fetchVacancies>>[number];
export type Run = Awaited<ReturnType<typeof fetchRuns>>[number];

// The agent writes through MCP while the page is open, so lists it fills refresh on their own.
const liveInterval = 10_000;

export const sourcesQuery = queryOptions({
  queryKey: ["sources"],
  queryFn: fetchSources,
});

export const searchProfileQuery = queryOptions({
  queryKey: ["search-profile"],
  queryFn: fetchSearchProfile,
});

export const vacanciesQuery = (filter: VacancyFilter) =>
  queryOptions({
    queryKey: ["vacancies", filter],
    queryFn: () => fetchVacancies(filter),
    refetchInterval: liveInterval,
  });

export const runsQuery = queryOptions({
  queryKey: ["runs"],
  queryFn: fetchRuns,
  refetchInterval: liveInterval,
});
