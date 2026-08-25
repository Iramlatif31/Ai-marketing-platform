import type { NextRequest } from "next/server";
import { SameOriginRequiredError } from "@/modules/auth/errors";

/**
 * Defense-in-depth CSRF guard for cookie-authenticated mutating endpoints.
 * A cross-origin fetch() that sets this header triggers a CORS preflight;
 * since this app never sends Access-Control-Allow-Origin, the browser blocks
 * the real request before it reaches us. Our own frontend always sends it
 * (see features/auth/api/auth-client.ts), so this only rejects requests
 * that didn't originate from a page load of this same app.
 */
export function assertSameOriginRequest(req: NextRequest): void {
  if (req.headers.get("x-requested-with") !== "XMLHttpRequest") {
    throw new SameOriginRequiredError();
  }
}
