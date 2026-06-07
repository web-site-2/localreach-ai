import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trackingId: string }> }
) {
  const { trackingId } = await params;
  const url = request.nextUrl.searchParams.get("url");

  try {
    const campaignLead = await prisma.campaignLead.findUnique({
      where: { trackingId },
    });

    if (campaignLead) {
      const isFirstClick = !campaignLead.clickedAt;
      await prisma.campaignLead.update({
        where: { id: campaignLead.id },
        data: {
          emailStatus: "CLICKED",
          clickedAt: campaignLead.clickedAt ?? new Date(),
          clickCount: { increment: 1 },
        },
      });

      if (isFirstClick) {
        await prisma.campaign.update({
          where: { id: campaignLead.campaignId },
          data: { totalClicked: { increment: 1 } },
        });

        await prisma.emailLog.create({
          data: {
            campaignLeadId: campaignLead.id,
            event: "CLICKED",
            metadata: { url },
          },
        });

        await prisma.activity.create({
          data: {
            leadId: campaignLead.leadId,
            type: "EMAIL_CLICKED",
            description: "Campaign link clicked",
          },
        });
      }
    }
  } catch {
    // Continue to redirect
  }

  if (url) {
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(process.env.NEXT_PUBLIC_APP_URL ?? "/");
}
