"use server";

import { prisma } from "@/lib/prisma";
import { requireOrganization, requireAuth } from "@/lib/auth";
import { requirePermission } from "@/lib/permissions";
import { createCheckoutSession, createBillingPortalSession, getOrCreateStripeCustomer } from "@/lib/stripe";
import { getSubscription } from "@/lib/subscription";
import type { SubscriptionPlan } from "@prisma/client";

export async function getBillingInfo() {
  const { organizationId } = await requireOrganization();
  return getSubscription(organizationId);
}

export async function createCheckout(plan: Exclude<SubscriptionPlan, "FREE">) {
  const session = await requireAuth();
  await requirePermission(session.user.id, session.user.role, "BILLING_MANAGE");
  const { organizationId } = await requireOrganization();

  const subscription = await getSubscription(organizationId);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  let customerId = subscription.stripeCustomerId ?? undefined;
  if (!customerId && session.user.email) {
    const customer = await getOrCreateStripeCustomer(session.user.email, organizationId);
    customerId = customer?.id;
    if (customerId) {
      await prisma.subscription.update({
        where: { organizationId },
        data: { stripeCustomerId: customerId },
      });
    }
  }

  const checkoutSession = await createCheckoutSession({
    customerId,
    email: session.user.email ?? "",
    plan,
    organizationId,
    successUrl: `${baseUrl}/billing?success=true`,
    cancelUrl: `${baseUrl}/billing?canceled=true`,
  });

  return { url: checkoutSession.url };
}

export async function openBillingPortal() {
  const session = await requireAuth();
  await requirePermission(session.user.id, session.user.role, "BILLING_MANAGE");
  const { organizationId } = await requireOrganization();

  const subscription = await getSubscription(organizationId);
  if (!subscription.stripeCustomerId) {
    return { error: "No billing account found" };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const portal = await createBillingPortalSession(
    subscription.stripeCustomerId,
    `${baseUrl}/billing`
  );

  return { url: portal.url };
}
