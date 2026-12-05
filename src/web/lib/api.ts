import { treaty } from "@elysia/eden";
import type { App } from "../../server/app";

export const api = treaty<App>(window.location.origin);
