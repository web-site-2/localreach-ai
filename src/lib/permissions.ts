import type { Permission, UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ADMIN: [
    "LEADS_READ",
    "LEADS_WRITE",
    "CAMPAIGNS_READ",
    "CAMPAIGNS_WRITE",
    "PROPOSALS_READ",
    "PROPOSALS_WRITE",
    "ANALYTICS_READ",
    "TEAM_MANAGE",
    "BILLING_MANAGE",
    "SETTINGS_MANAGE",
  ],
  AGENCY_OWNER: [
    "LEADS_READ",
    "LEADS_WRITE",
    "CAMPAIGNS_READ",
    "CAMPAIGNS_WRITE",
    "PROPOSALS_READ",
    "PROPOSALS_WRITE",
    "ANALYTICS_READ",
    "TEAM_MANAGE",
    "BILLING_MANAGE",
    "SETTINGS_MANAGE",
  ],
  TEAM_MEMBER: [
    "LEADS_READ",
    "LEADS_WRITE",
    "CAMPAIGNS_READ",
    "CAMPAIGNS_WRITE",
    "PROPOSALS_READ",
  ],
};

export async function hasPermission(
  userId: string,
  role: UserRole,
  permission: Permission
): Promise<boolean> {
  const customPermissions = await prisma.userPermission.findMany({
    where: { userId },
    select: { permission: true },
  });

  const allPermissions = new Set([
    ...ROLE_PERMISSIONS[role],
    ...customPermissions.map((p) => p.permission),
  ]);

  return allPermissions.has(permission);
}

export async function requirePermission(
  userId: string,
  role: UserRole,
  permission: Permission
) {
  const allowed = await hasPermission(userId, role, permission);
  if (!allowed) {
    throw new Error("Forbidden");
  }
}

export function getRolePermissions(role: UserRole): Permission[] {
  return ROLE_PERMISSIONS[role];
}
