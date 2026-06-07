"use server";

import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { leadsToCSV, campaignsToCSV } from "@/lib/export";

export async function exportLeadsCSV() {
  const { organizationId } = await requireOrganization();

  const leads = await prisma.lead.findMany({ where: { organizationId } });
  return leadsToCSV(leads);
}

export async function exportCampaignsCSV() {
  const { organizationId } = await requireOrganization();

  const campaigns = await prisma.campaign.findMany({
    where: { organizationId },
    include: { _count: { select: { leads: true } } },
  });
  return campaignsToCSV(campaigns);
}
