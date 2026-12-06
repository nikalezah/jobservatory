type Handler = (request: Request) => Response | Promise<Response>;

// The server has no authentication, so it must refuse requests that a web page could send
// through DNS rebinding (foreign Host) or as a cross-site request (foreign Origin).
export function localOnly(handler: Handler, allowedHosts: string[]): Handler {
  const hosts = new Set(allowedHosts);
  const origins = new Set(allowedHosts.map((host) => `http://${host}`));
  return (request) => {
    const host = request.headers.get("host");
    const origin = request.headers.get("origin");
    if (
      !host ||
      !hosts.has(host) ||
      (origin !== null && !origins.has(origin))
    ) {
      return new Response("Forbidden", { status: 403 });
    }
    return handler(request);
  };
}

export function localHosts(hostname: string, port: number): string[] {
  const host = hostname.includes(":") ? `[${hostname}]` : hostname;
  return [...new Set([host, "127.0.0.1", "localhost"])].map(
    (name) => `${name}:${port}`,
  );
}
