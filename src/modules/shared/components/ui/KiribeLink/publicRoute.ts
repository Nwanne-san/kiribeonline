import type { PublicRoutes } from "@/routes/public.routes";

// Deliberately NOT a "use client" module: server components (pages, route
// handlers) call this, and anything exported from a client file is an opaque
// client reference on the server.
/** Build a public route path from enum + params (e.g. article slug). */
export function publicRoute(
  route: PublicRoutes,
  params?: Record<string, string>
): string {
  let path = route as string;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      path = path.replace(`:${key}`, encodeURIComponent(value));
    });
  }
  return path;
}
