import type { NextRequest } from "next/server";
import type { RequestMeta } from "@/modules/auth/types";

export function getRequestMeta(req: NextRequest): RequestMeta {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor ? forwardedFor.split(",")[0]!.trim() : null;
  const userAgent = req.headers.get("user-agent");

  return { ipAddress, userAgent };
}
