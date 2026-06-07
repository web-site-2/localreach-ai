"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { auditWebsite } from "@/lib/audit";
import { calculateLeadScore } from "@/lib/scoring";
import type { LeadStage } from "@prisma/client";

export async function getLeads(filters?: {
  stage?: LeadStage;
  search?: string;
  opportunityLevel?: string;
  tag?: string;
  assignedToId?: string;
}) {
  const { organizationId } = await requireOrganization();

  return prisma.lead.findMany({
    where: {
      organizationId,
      ...(filters?.stage && { stage: filters.stage }),
      ...(filters?.opportunityLevel && {
        opportunityLevel: filters.opportunityLevel as "HIGH" | "MEDIUM" | "LOW",
      }),
      ...(filters?.assignedToId && { assignedToId: filters.assignedToId }),
      ...(filters?.search && {
        OR: [
          { businessName: { contains: filters.search, mode: "insensitive" } },
          { address: { contains: filters.search, mode: "insensitive" } },
          { category: { contains: filters.search, mode: "insensitive" } },
        ],
      }),
      ...(filters?.tag && {
        tags: { some: { tag: { name: filters.tag } } },
      }),
    },
    include: {
      audit: true,
      tags: { include: { tag: true } },
      assignedTo: { select: { id: true, name: true, image: true } },
      _count: { select: { notes: true, activities: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getLead(id: string) {
  const { organizationId } = await requireOrganization();

  return prisma.lead.findFirst({
    where: { id, organizationId },
    include: {
      audit: true,
      tags: { include: { tag: true } },
      assignedTo: { select: { id: true, name: true, image: true, email: true } },
      notes: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
      },
      activities: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function updateLeadStage(leadId: string, stage: LeadStage) {
  const { organizationId, userId } = await requireOrganization();

  const lead = await prisma.lead.update({
    where: { id: leadId, organizationId },
    data: {
      stage,
      activities: {
        create: {
          userId,
          type: "STAGE_CHANGED",
          description: `Stage changed to ${stage.replace(/_/g, " ").toLowerCase()}`,
          metadata: { stage },
        },
      },
    },
  });

  revalidatePath("/leads");
  revalidatePath(`/leads/${leadId}`);
  return lead;
}

export async function assignLead(leadId: string, assignedToId: string | null) {
  const { organizationId, userId } = await requireOrganization();

  const lead = await prisma.lead.update({
    where: { id: leadId, organizationId },
    data: {
      assignedToId,
      activities: {
        create: {
          userId,
          type: "ASSIGNED",
          description: assignedToId ? "Lead assigned to team member" : "Lead unassigned",
        },
      },
    },
  });

  revalidatePath("/leads");
  return lead;
}

export async function addNote(leadId: string, content: string) {
  const { organizationId, userId } = await requireOrganization();

  const lead = await prisma.lead.findFirst({
    where: { id: leadId, organizationId },
  });
  if (!lead) throw new Error("Lead not found");

  const note = await prisma.note.create({
    data: {
      leadId,
      userId,
      content,
    },
    include: { user: { select: { name: true, image: true } } },
  });

  await prisma.activity.create({
    data: {
      leadId,
      userId,
      type: "NOTE_ADDED",
      description: "Note added",
    },
  });

  revalidatePath(`/leads/${leadId}`);
  return note;
}

export async function addTagToLead(leadId: string, tagName: string) {
  const { organizationId, userId } = await requireOrganization();

  let tag = await prisma.tag.findUnique({
    where: { organizationId_name: { organizationId, name: tagName } },
  });

  if (!tag) {
    tag = await prisma.tag.create({
      data: { organizationId, name: tagName },
    });
  }

  await prisma.leadTag.upsert({
    where: { leadId_tagId: { leadId, tagId: tag.id } },
    create: { leadId, tagId: tag.id },
    update: {},
  });

  await prisma.activity.create({
    data: {
      leadId,
      userId,
      type: "TAG_ADDED",
      description: `Tag "${tagName}" added`,
    },
  });

  revalidatePath("/leads");
  return tag;
}

export async function runAudit(leadId: string) {
  const { organizationId, userId } = await requireOrganization();

  const lead = await prisma.lead.findFirst({
    where: { id: leadId, organizationId },
  });
  if (!lead) throw new Error("Lead not found");

  const auditResult = await auditWebsite({
    businessName: lead.businessName,
    category: lead.category,
    website: lead.website ?? undefined,
  });

  const { score, opportunityLevel } = calculateLeadScore({
    googleRating: lead.googleRating,
    reviewCount: lead.reviewCount,
    website: lead.website,
    audit: {
      ...auditResult.metrics,
      id: "",
      leadId,
      aiReport: auditResult.aiReport,
      suggestions: auditResult.suggestions,
      salesOpportunities: auditResult.salesOpportunities,
      rawData: null,
      auditedAt: new Date(),
    },
  });

  await prisma.websiteAudit.upsert({
    where: { leadId },
    create: {
      leadId,
      ...auditResult.metrics,
      aiReport: auditResult.aiReport,
      suggestions: auditResult.suggestions,
      salesOpportunities: auditResult.salesOpportunities,
    },
    update: {
      ...auditResult.metrics,
      aiReport: auditResult.aiReport,
      suggestions: auditResult.suggestions,
      salesOpportunities: auditResult.salesOpportunities,
      auditedAt: new Date(),
    },
  });

  await prisma.lead.update({
    where: { id: leadId },
    data: { score, opportunityLevel },
  });

  await prisma.activity.create({
    data: {
      leadId,
      userId,
      type: "AUDIT_COMPLETED",
      description: "Website audit completed",
    },
  });

  revalidatePath(`/leads/${leadId}`);
  return { success: true };
}

export async function deleteLead(leadId: string) {
  const { organizationId } = await requireOrganization();

  await prisma.lead.delete({
    where: { id: leadId, organizationId },
  });

  revalidatePath("/leads");
  return { success: true };
}

export async function getTags() {
  const { organizationId } = await requireOrganization();
  return prisma.tag.findMany({ where: { organizationId } });
}
