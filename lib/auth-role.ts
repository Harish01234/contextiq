export type AppRole = "user" | "admin";

export function isAppRole(role: string | null | undefined): role is AppRole {
  return role === "user" || role === "admin";
}

export function dashboardPath(_role?: AppRole) {
  return "/dashboard";
}

export function roleLabel(role: AppRole) {
  if (role === "admin") return "Admin";
  return "User";
}
