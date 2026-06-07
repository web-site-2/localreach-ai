import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email");
  const orgId = request.nextUrl.searchParams.get("org");

  if (!email) {
    return new NextResponse("Invalid request", { status: 400 });
  }

  if (orgId) {
    await prisma.unsubscribe.upsert({
      where: { email_organizationId: { email, organizationId: orgId } },
      create: { email, organizationId: orgId },
      update: {},
    });

    await prisma.lead.updateMany({
      where: { email, organizationId: orgId },
      data: { isUnsubscribed: true },
    });

    await prisma.followUp.updateMany({
      where: {
        status: "SCHEDULED",
        campaignLead: { lead: { email, organizationId: orgId } },
      },
      data: { status: "CANCELLED" },
    });
  }

  return new NextResponse(
    `<!DOCTYPE html>
    <html>
      <head><title>Unsubscribed</title></head>
      <body style="font-family: sans-serif; text-align: center; padding: 50px;">
        <h1>You have been unsubscribed</h1>
        <p>You will no longer receive emails from this sender.</p>
      </body>
    </html>`,
    { headers: { "Content-Type": "text/html" } }
  );
}
