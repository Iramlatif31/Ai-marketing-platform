import type { NextRequest } from "next/server";
import { apiSuccess, apiErrorFromException } from "@/lib/http/api-response";
import { requireAuth } from "@/lib/http/with-auth";
import { userRepository } from "@/modules/auth/repositories/user.repository";
import { toPublicUser } from "@/modules/auth/types";
import { UnauthenticatedError } from "@/modules/auth/errors";

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireAuth(req);
    const user = await userRepository.findById(userId);
    if (!user || user.status !== "active") {
      throw new UnauthenticatedError();
    }
    return apiSuccess({ user: toPublicUser(user) });
  } catch (err) {
    return apiErrorFromException(err);
  }
}
