import { z } from "zod";

export const vacancyStatuses = ["new", "interested", "dismissed"] as const;
export const vacancyStatusSchema = z.enum(vacancyStatuses);
export type VacancyStatus = z.infer<typeof vacancyStatusSchema>;

export const vacancyOrigins = ["agent", "owner"] as const;
export type VacancyOrigin = (typeof vacancyOrigins)[number];

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const sourceInputSchema = z.object({
  name: z.string().trim().min(1).max(200),
  url: z.httpUrl(),
  instructions: z.string().trim().max(10_000),
  requiresLogin: z.boolean(),
  enabled: z.boolean(),
});
export type SourceInput = z.infer<typeof sourceInputSchema>;

export const searchProfileInputSchema = z.object({
  criteria: z.string().trim().max(20_000),
});
export type SearchProfileInput = z.infer<typeof searchProfileInputSchema>;

export const vacancyInputSchema = z.object({
  url: z.httpUrl(),
  title: z.string().trim().min(1).max(500),
  company: optionalText(500),
  location: optionalText(500),
  salary: optionalText(200),
  description: optionalText(100_000),
});
export type VacancyInput = z.infer<typeof vacancyInputSchema>;

export const vacancyUpdateSchema = z.object({
  status: vacancyStatusSchema,
});
