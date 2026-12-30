import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { dashboardPath, isAppRole, type AppRole } from "@/lib/auth-role";

export async function getAuthSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession() {
  const session = await getAuthSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
}

export async function requireRole(expected: AppRole) {
  const session = await requireSession();
  const role = session.user.role;

  if (!isAppRole(role)) {
    redirect("/dashboard");
  }

  if (role !== expected) {
    redirect(dashboardPath(role));
  }

  return session;
}
