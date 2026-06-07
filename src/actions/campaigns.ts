"use server";

import { revalidatePath } from "next/cache";
import { addDays } from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { generatePersonalizedMessage, generateFollowUpMessage } from "@/lib/openai";
import { sendEmail, messageToHtml } from "@/lib/email";
import { getAuditIssues } from "@/lib/audit";
import { campaignSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import type { EmailProvider } from "@prisma/client";

export async function getCampaigns() {
  const { organizationId } = await requireOrganization();

  return prisma.campaign.findMany({
    where: { organizationId },
    include: { _count: { select: { leads: true } }, createdBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCampaign(id: string) {
  const { organizationId } = await requireOrganization();

  return prisma.campaign.findFirst({
    where: { id, organizationId },
    include: {
      leads: {
        include: {
          lead: { include: { audit: true } },
          followUps: { orderBy: { sequenceDay: "asc" } },
        },
      },
      createdBy: { select: { name: true } },
    },
  });
}

export async function createCampaign(input: {
  name: string;
  subject: string;
  leadIds: string[];
  emailProvider?: EmailProvider;
  serviceDescription?: string;
  offer?: string;
  pricing?: string;
}) {
  const { organizationId, userId } = await requireOrganization();
  const validated = campaignSchema.parse(input);

  const profile = await prisma.agencyProfile.findUnique({
    where: { organizationId },
  });

  const leads = await prisma.lead.findMany({
    where: { id: { in: validated.leadIds }, organizationId, isUnsubscribed: false },
    include: { audit: true },
  });

  const previousMessages: string[] = [];

  const campaign = await prisma.campaign.create({
    data: {
      organizationId,
      createdById: userId,
      name: validated.name,
      subject: validated.subject,
      emailProvider: validated.emailProvider,
      serviceDescription: validated.serviceDescription ?? profile?.serviceDescription,
      offer: validated.offer ?? profile?.offer,
      pricing: validated.pricing ?? profile?.pricing,
      status: "DRAFT",
    },
  });

  for (const lead of leads) {
    const auditFindings = lead.audit ? getAuditIssues(lead.audit) : [];
    const city = lead.address?.split(",").slice(-2, -1)[0]?.trim();

    const message = await generatePersonalizedMessage({
      businessName: lead.businessName,
      category: lead.category,
      city,
      website: lead.website ?? undefined,
      reviewCount: lead.reviewCount ?? undefined,
      auditFindings,
      serviceDescription: validated.serviceDescription ?? profile?.serviceDescription ?? "",
      offer: validated.offer ?? profile?.offer ?? "",
      pricing: validated.pricing ?? profile?.pricing ?? undefined,
      agencyInfo: profile?.agencyInfo ?? "",
      previousMessages,
    });

    previousMessages.push(message);

    await prisma.campaignLead.create({
      data: {
        campaignId: campaign.id,
        leadId: lead.id,
        personalizedMessage: message,
      },
    });
  }

  revalidatePath("/campaigns");
  return { success: true, campaignId: campaign.id };
}

export async function updateCampaignMessage(
  campaignLeadId: string,
  message: string
) {
  const { organizationId } = await requireOrganization();

  const campaignLead = await prisma.campaignLead.findFirst({
    where: { id: campaignLeadId, campaign: { organizationId } },
  });
  if (!campaignLead) throw new Error("Not found");

  await prisma.campaignLead.update({
    where: { id: campaignLeadId },
    data: { editedMessage: message },
  });

  revalidatePath("/campaigns");
  return { success: true };
}

export async function sendCampaign(campaignId: string) {
  const { organizationId } = await requireOrganization();

  const campaign = await prisma.campaign.findFirst({
    where: { id: campaignId, organizationId },
    include: {
      leads: {
        include: { lead: true },
        where: { emailStatus: "PENDING" },
      },
    },
  });

  if (!campaign) throw new Error("Campaign not found");

  await prisma.campaign.update({
    where: { id: campaignId },
    data: { status: "RUNNING", startedAt: new Date() },
  });

  let sent = 0;
  let failed = 0;

  for (const campaignLead of campaign.leads) {
    const lead = campaignLead.lead;
    const toEmail = lead.email ?? `contact@${lead.website?.replace(/^https?:\/\//, "").split("/")[0] ?? "example.com"}`;
    const message = campaignLead.editedMessage ?? campaignLead.personalizedMessage ?? "";

    const result = await sendEmail({
      to: toEmail,
      subject: campaign.subject ?? campaign.name,
      html: messageToHtml(message),
      provider: campaign.emailProvider,
      trackingId: campaignLead.trackingId,
    });

    if (result.success) {
      sent++;
      await prisma.campaignLead.update({
        where: { id: campaignLead.id },
        data: { emailStatus: "SENT", sentAt: new Date() },
      });

      await prisma.lead.update({
        where: { id: lead.id },
        data: { stage: lead.stage === "NEW_LEAD" ? "CONTACTED" : lead.stage },
      });

      await prisma.activity.create({
        data: {
          leadId: lead.id,
          type: "EMAIL_SENT",
          description: `Campaign email sent: ${campaign.name}`,
        },
      });

      for (const day of [3, 7, 14]) {
        const followUpMessage = await generateFollowUpMessage({
          businessName: lead.businessName,
          originalMessage: message,
          sequenceDay: day,
          serviceDescription: campaign.serviceDescription ?? "",
        });

        await prisma.followUp.create({
          data: {
            campaignId: campaign.id,
            campaignLeadId: campaignLead.id,
            sequenceDay: day,
            message: followUpMessage,
            scheduledFor: addDays(new Date(), day),
          },
        });
      }
    } else {
      failed++;
      await prisma.campaignLead.update({
        where: { id: campaignLead.id },
        data: { emailStatus: "FAILED" },
      });
    }
  }

  await prisma.campaign.update({
    where: { id: campaignId },
    data: {
      totalSent: { increment: sent },
      status: failed === campaign.leads.length ? "COMPLETED" : "RUNNING",
    },
  });

  revalidatePath("/campaigns");
  logger.info("Campaign sent", { campaignId, sent, failed });
  return { success: true, sent, failed };
}

export async function pauseCampaign(campaignId: string) {
  const { organizationId } = await requireOrganization();

  await prisma.campaign.update({
    where: { id: campaignId, organizationId },
    data: { status: "PAUSED" },
  });

  await prisma.followUp.updateMany({
    where: { campaignId, status: "SCHEDULED" },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/campaigns");
  return { success: true };
}

export async function stopCampaignForLead(campaignLeadId: string) {
  const { organizationId } = await requireOrganization();

  await prisma.followUp.updateMany({
    where: {
      campaignLeadId,
      status: "SCHEDULED",
      campaign: { organizationId },
    },
    data: { status: "CANCELLED" },
  });

  return { success: true };
}
