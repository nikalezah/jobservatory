const trackingParam = /^(utm_.+|fbclid|gclid|yclid|_openstat|mc_cid|mc_eid)$/i;

export function normalizeUrl(input: string): string {
  const url = new URL(input);
  url.hash = "";
  const params = new URLSearchParams();
  for (const [key, value] of url.searchParams) {
    if (!trackingParam.test(key)) params.append(key, value);
  }
  params.sort();
  url.search = params.toString();
  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}
