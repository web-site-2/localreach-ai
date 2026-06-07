"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireOrganization, requireAuth } from "@/lib/auth";
import { requirePermission } from "@/lib/permissions";
import { teamInviteSchema } from "@/lib/validations";
import type { UserRole } from "@prisma/client";

export async function getTeamMembers() {
  const { organizationId } = await requireOrganization();

  return prisma.user.findMany({
    where: { organizationId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      image: true,
      createdAt: true,
      permissions: true,
      _count: { select: { assignedLeads: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function inviteTeamMember(input: { email: string; role: UserRole }) {
  const session = await requireAuth();
  await requirePermission(session.user.id, session.user.role, "TEAM_MANAGE");
  const { organizationId } = await requireOrganization();

  const validated = teamInviteSchema.parse(input);

  const existing = await prisma.user.findUnique({
    where: { email: validated.email },
  });
  if (existing) {
    return { error: "User already exists" };
  }

  const tempPassword = Math.random().toString(36).slice(-10);
  const hashedPassword = await bcrypt.hash(tempPassword, 12);

  await prisma.user.create({
    data: {
      email: validated.email,
      name: validated.email.split("@")[0],
      password: hashedPassword,
      role: validated.role,
      organizationId,
    },
  });

  revalidatePath("/team");
  return { success: true, tempPassword };
}

export async function updateMemberRole(userId: string, role: UserRole) {
  const session = await requireAuth();
  await requirePermission(session.user.id, session.user.role, "TEAM_MANAGE");
  const { organizationId } = await requireOrganization();

  await prisma.user.update({
    where: { id: userId, organizationId },
    data: { role },
  });

  revalidatePath("/team");
  return { success: true };
}

export async function removeTeamMember(userId: string) {
  const session = await requireAuth();
  await requirePermission(session.user.id, session.user.role, "TEAM_MANAGE");
  const { organizationId } = await requireOrganization();

  if (userId === session.user.id) {
    return { error: "Cannot remove yourself" };
  }

  await prisma.user.delete({
    where: { id: userId, organizationId },
  });

  revalidatePath("/team");
  return { success: true };
}
