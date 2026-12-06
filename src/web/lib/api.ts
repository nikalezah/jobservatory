import { treaty } from "@elysia/eden";
import type { App } from "../../server/app";

export const api = treaty<App>(window.location.origin).api;

type EdenResult<T> =
  | { data: T; error: null }
  | { data: null; error: { status: unknown; value: unknown } };

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: unknown,
  ) {
    super(message);
  }
}

export async function unwrap<T>(request: Promise<EdenResult<T>>): Promise<T> {
  const { data, error } = await request;
  if (error) throw new ApiError(errorMessage(error.value), error.status);
  return data;
}

function errorMessage(value: unknown): string {
  if (typeof value === "string" && value) return value;
  if (typeof value === "object" && value !== null) {
    for (const key of ["message", "detail", "summary", "title"]) {
      const text: unknown = Reflect.get(value, key);
      if (typeof text === "string" && text) return text;
    }
  }
  return "Request failed";
}
