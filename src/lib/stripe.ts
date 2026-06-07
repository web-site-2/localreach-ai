import Stripe from "stripe";
import type { SubscriptionPlan } from "@prisma/client";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-11-20.acacia" })
  : null;

export const PRICE_IDS: Record<Exclude<SubscriptionPlan, "FREE">, string | undefined> = {
  PRO: process.env.STRIPE_PRO_PRICE_ID,
  AGENCY: process.env.STRIPE_AGENCY_PRICE_ID,
};

export async function createCheckoutSession(params: {
  customerId?: string;
  email: string;
  plan: Exclude<SubscriptionPlan, "FREE">;
  organizationId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  if (!stripe) throw new Error("Stripe not configured");

  const priceId = PRICE_IDS[params.plan];
  if (!priceId) throw new Error(`No price configured for plan: ${params.plan}`);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: params.customerId,
    customer_email: params.customerId ? undefined : params.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      organizationId: params.organizationId,
      plan: params.plan,
    },
  });

  return session;
}

export async function createBillingPortalSession(customerId: string, returnUrl: string) {
  if (!stripe) throw new Error("Stripe not configured");

  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
}

export async function getOrCreateStripeCustomer(email: string, organizationId: string) {
  if (!stripe) return null;

  const customers = await stripe.customers.list({ email, limit: 1 });
  if (customers.data[0]) return customers.data[0];

  return stripe.customers.create({
    email,
    metadata: { organizationId },
  });
}
