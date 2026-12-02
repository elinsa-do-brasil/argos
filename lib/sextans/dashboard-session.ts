import "server-only";
import type { SextansUser } from "@/lib/sextans/session";

export async function getDashboardUser(
  _returnTo: string,
): Promise<SextansUser | null> {
  return null;
}
