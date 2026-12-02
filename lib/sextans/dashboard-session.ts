import "server-only";
import { requireSession, type SextansUser } from "@/lib/sextans/session";

export async function getDashboardUser(
  returnTo: string,
): Promise<SextansUser | null> {
  if (process.env.NODE_ENV === "development") return null;
  const { user } = await requireSession(returnTo);
  return user;
}
