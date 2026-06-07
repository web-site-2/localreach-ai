import { prisma } from "@/lib/prisma";
import { PLAN_LIMITS } from "@/types";
import type { SubscriptionPlan } from "@prisma/client";

export async function getSubscription(organizationId: string) {
  let subscription = await prisma.subscription.findUnique({
    where: { organizationId },
  });

  if (!subscription) {
    subscription = await prisma.subscription.create({
      data: { organizationId },
    });
  }

  return subscription;
}

export async function checkLeadLimit(organizationId: string): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  plan: SubscriptionPlan;
}> {
  const subscription = await getSubscription(organizationId);
  const limit = PLAN_LIMITS[subscription.plan];

  const now = new Date();
  if (
    subscription.leadsResetAt &&
    now.getMonth() !== subscription.leadsResetAt.getMonth()
  ) {
    await prisma.subscription.update({
      where: { id: subscription.id },
      data: { leadsUsedThisMonth: 0, leadsResetAt: now },
    });
    subscription.leadsUsedThisMonth = 0;
  }

  return {
    allowed: subscription.leadsUsedThisMonth < limit,
    used: subscription.leadsUsedThisMonth,
    limit: limit === Infinity ? 999999 : limit,
    plan: subscription.plan,
  };
}

export async function incrementLeadUsage(organizationId: string, count = 1) {
  await prisma.subscription.update({
    where: { organizationId },
    data: { leadsUsedThisMonth: { increment: count } },
  });
}

export function canAccessPremiumFeature(plan: SubscriptionPlan): boolean {
  return plan === "PRO" || plan === "AGENCY";
}

export function canAccessDemoGenerator(plan: SubscriptionPlan): boolean {
  return plan === "AGENCY";
}
