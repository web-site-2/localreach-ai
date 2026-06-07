"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { generateWebsiteDemo } from "@/lib/openai";
import { getSubscription, canAccessDemoGenerator } from "@/lib/subscription";

export async function getDemos() {
  const { organizationId } = await requireOrganization();

  return prisma.websiteDemo.findMany({
    where: { organizationId },
    include: { lead: { select: { businessName: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function generateDemo(input: {
  businessName: string;
  category: string;
  existingWebsite?: string;
  leadId?: string;
}) {
  const { organizationId, userId } = await requireOrganization();

  const subscription = await getSubscription(organizationId);
  if (!canAccessDemoGenerator(subscription.plan)) {
    return { error: "Website demo generator requires Agency plan" };
  }

  const mockupData = await generateWebsiteDemo({
    businessName: input.businessName,
    category: input.category,
    existingWebsite: input.existingWebsite,
  });

  const demo = await prisma.websiteDemo.create({
    data: {
      organizationId,
      leadId: input.leadId,
      businessName: input.businessName,
      category: input.category,
      existingWebsite: input.existingWebsite,
      mockupData,
      previewUrl: `/demos/preview/${Date.now()}`,
      isPremium: true,
    },
  });

  if (input.leadId) {
    await prisma.activity.create({
      data: {
        leadId: input.leadId,
        userId,
        type: "DEMO_GENERATED",
        description: `Website demo generated for ${input.businessName}`,
      },
    });
  }

  revalidatePath("/demos");
  return { success: true, demo };
}

export async function getDemo(id: string) {
  const { organizationId } = await requireOrganization();

  return prisma.websiteDemo.findFirst({
    where: { id, organizationId },
  });
}
