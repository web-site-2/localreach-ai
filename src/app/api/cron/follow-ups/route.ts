import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail, messageToHtml } from "@/lib/email";
import { logger } from "@/lib/logger";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const dueFollowUps = await prisma.followUp.findMany({
    where: {
      status: "SCHEDULED",
      scheduledFor: { lte: now },
      campaign: { status: "RUNNING" },
      campaignLead: {
        lead: { isUnsubscribed: false },
        emailStatus: { notIn: ["REPLIED", "UNSUBSCRIBED"] },
      },
    },
    include: {
      campaignLead: {
        include: {
          lead: true,
          campaign: true,
        },
      },
    },
    take: 50,
  });

  let sent = 0;

  for (const followUp of dueFollowUps) {
    const { campaignLead } = followUp;
    const lead = campaignLead.lead;
    const campaign = campaignLead.campaign;

    if (lead.stage === "REPLIED") {
      await prisma.followUp.update({
        where: { id: followUp.id },
        data: { status: "SKIPPED" },
      });
      continue;
    }

    const toEmail = lead.email ?? `contact@example.com`;
    const message = followUp.message ?? "";

    const result = await sendEmail({
      to: toEmail,
      subject: `Re: ${campaign.subject ?? campaign.name}`,
      html: messageToHtml(message),
      provider: campaign.emailProvider,
      trackingId: campaignLead.trackingId,
    });

    if (result.success) {
      sent++;
      await prisma.followUp.update({
        where: { id: followUp.id },
        data: { status: "SENT", sentAt: new Date() },
      });
    }
  }

  logger.info("Follow-ups processed", { due: dueFollowUps.length, sent });
  return NextResponse.json({ processed: dueFollowUps.length, sent });
}
