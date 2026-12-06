import { expect, test } from "bun:test";
import { normalizeUrl } from "../src/server/url";

test("drops fragment, tracking parameters and trailing slash", () => {
  expect(
    normalizeUrl("HTTPS://Example.com:443/jobs/42/?utm_source=x&b=2&a=1#apply"),
  ).toBe("https://example.com/jobs/42?a=1&b=2");
});

test("keeps parameters that identify the vacancy", () => {
  expect(normalizeUrl("https://boards.example.com/acme?gh_jid=123")).toBe(
    "https://boards.example.com/acme?gh_jid=123",
  );
});

test("keeps the root path", () => {
  expect(normalizeUrl("https://example.com/?fbclid=1")).toBe(
    "https://example.com/",
  );
});
