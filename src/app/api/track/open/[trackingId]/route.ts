import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  const { trackingId } = await params;

  try {
    const campaignLead = await prisma.campaignLead.findUnique({
      where: { trackingId },
    });

    if (campaignLead) {
      const isFirstOpen = !campaignLead.openedAt;
      await prisma.campaignLead.update({
        where: { id: campaignLead.id },
        data: {
          emailStatus: campaignLead.emailStatus === "SENT" ? "OPENED" : campaignLead.emailStatus,
          openedAt: campaignLead.openedAt ?? new Date(),
          openCount: { increment: 1 },
        },
      });

      if (isFirstOpen) {
        await prisma.campaign.update({
          where: { id: campaignLead.campaignId },
          data: { totalOpened: { increment: 1 } },
        });

        await prisma.emailLog.create({
          data: {
            campaignLeadId: campaignLead.id,
            event: "OPENED",
          },
        });

        await prisma.activity.create({
          data: {
            leadId: campaignLead.leadId,
            type: "EMAIL_OPENED",
            description: "Campaign email opened",
          },
        });
      }
    }
  } catch {
    // Silently fail for tracking pixel
  }

  return new NextResponse(PIXEL, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
