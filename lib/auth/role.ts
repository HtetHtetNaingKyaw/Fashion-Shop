const ADMIN_ROLES = ["SUPER_ADMIN", "MANAGER", "EDITOR", "ADMIN"] as const;

type AdminRole = (typeof ADMIN_ROLES)[number];

export const isAdminRole = (
  role: string | null | undefined,
): role is AdminRole => {
  return ADMIN_ROLES.includes(role as AdminRole);
};
