"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { generateProposalContent } from "@/lib/openai";
import { proposalSchema } from "@/lib/validations";

export async function getProposals() {
  const { organizationId } = await requireOrganization();

  return prisma.proposal.findMany({
    where: { organizationId },
    include: { lead: { select: { businessName: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function createProposal(input: {
  clientName: string;
  clientBusiness: string;
  projectScope: string;
  leadId?: string;
  timeline?: string;
  totalAmount?: number;
}) {
  const { organizationId, userId } = await requireOrganization();
  const validated = proposalSchema.parse(input);

  const profile = await prisma.agencyProfile.findUnique({
    where: { organizationId },
    include: { organization: true },
  });

  const aiContent = await generateProposalContent({
    clientName: validated.clientName,
    clientBusiness: validated.clientBusiness,
    projectScope: validated.projectScope,
    agencyInfo: profile?.agencyInfo ?? profile?.organization.name ?? "",
  });

  const proposal = await prisma.proposal.create({
    data: {
      organizationId,
      leadId: validated.leadId,
      clientName: validated.clientName,
      clientBusiness: validated.clientBusiness,
      projectScope: validated.projectScope,
      packages: aiContent.packages,
      timeline: validated.timeline ?? aiContent.timeline,
      deliverables: aiContent.deliverables,
      terms: aiContent.terms,
      totalAmount: validated.totalAmount ?? aiContent.packages[1]?.price,
    },
  });

  if (validated.leadId) {
    await prisma.lead.update({
      where: { id: validated.leadId },
      data: { stage: "PROPOSAL_SENT" },
    });

    await prisma.activity.create({
      data: {
        leadId: validated.leadId,
        userId,
        type: "PROPOSAL_SENT",
        description: `Proposal sent to ${validated.clientBusiness}`,
      },
    });
  }

  revalidatePath("/proposals");
  return { success: true, proposalId: proposal.id, proposal };
}

export async function getProposal(id: string) {
  const { organizationId } = await requireOrganization();

  return prisma.proposal.findFirst({
    where: { id, organizationId },
    include: {
      lead: true,
      organization: { include: { agencyProfile: true } },
    },
  });
}
