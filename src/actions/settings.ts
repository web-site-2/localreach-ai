"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { agencyProfileSchema } from "@/lib/validations";

export async function getAgencyProfile() {
  const { organizationId } = await requireOrganization();

  return prisma.agencyProfile.findUnique({
    where: { organizationId },
    include: { organization: true },
  });
}

export async function updateAgencyProfile(data: {
  serviceDescription?: string;
  offer?: string;
  pricing?: string;
  agencyInfo?: string;
}) {
  const { organizationId } = await requireOrganization();
  const validated = agencyProfileSchema.parse(data);

  await prisma.agencyProfile.upsert({
    where: { organizationId },
    create: { organizationId, ...validated },
    update: validated,
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function updateOrganization(data: {
  name?: string;
  website?: string;
  phone?: string;
  email?: string;
}) {
  const { organizationId } = await requireOrganization();

  await prisma.organization.update({
    where: { id: organizationId },
    data,
  });

  revalidatePath("/settings");
  return { success: true };
}

export async function addCustomCategory(name: string, googlePlaceType?: string) {
  const { organizationId } = await requireOrganization();

  await prisma.customCategory.create({
    data: { organizationId, name, googlePlaceType },
  });

  revalidatePath("/discovery");
  return { success: true };
}

export async function getCustomCategories() {
  const { organizationId } = await requireOrganization();
  return prisma.customCategory.findMany({ where: { organizationId } });
}
