"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, CreditCard } from "lucide-react";
import { createCheckout, openBillingPortal } from "@/actions/billing";
import type { Subscription, SubscriptionPlan } from "@prisma/client";

interface BillingDashboardProps {
  subscription: Subscription;
  plans: typeof import("@/types").PLAN_FEATURES;
}

export function BillingDashboard({ subscription, plans }: BillingDashboardProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const currentPlan = plans[subscription.plan];
  const usagePercent = subscription.plan === "AGENCY"
    ? 0
    : (subscription.leadsUsedThisMonth / currentPlan.leads) * 100;

  async function handleUpgrade(plan: Exclude<SubscriptionPlan, "FREE">) {
    setLoading(plan);
    const result = await createCheckout(plan);
    if (result.url) window.location.href = result.url;
    setLoading(null);
  }

  async function handleManageBilling() {
    setLoading("portal");
    const result = await openBillingPortal();
    if (result.url) window.location.href = result.url;
    setLoading(null);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current Plan</CardTitle>
              <CardDescription>
                {currentPlan.name} — {subscription.status}
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-lg px-3 py-1">
              {currentPlan.name}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Leads used this month</span>
              <span>
                {subscription.leadsUsedThisMonth} /{" "}
                {subscription.plan === "AGENCY" ? "∞" : currentPlan.leads}
              </span>
            </div>
            {subscription.plan !== "AGENCY" && (
              <Progress value={usagePercent} className="h-2" />
            )}
          </div>
          {subscription.stripeCustomerId && (
            <Button variant="outline" onClick={handleManageBilling} disabled={loading === "portal"}>
              <CreditCard className="mr-2 h-4 w-4" />
              Manage Billing
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        {(["FREE", "PRO", "AGENCY"] as const).map((plan) => {
          const info = plans[plan];
          const isCurrent = subscription.plan === plan;

          return (
            <Card key={plan} className={isCurrent ? "border-brand-500" : ""}>
              <CardHeader>
                <CardTitle>{info.name}</CardTitle>
                <div className="mt-2">
                  <span className="text-3xl font-bold">${info.price}</span>
                  {info.price > 0 && <span className="text-muted-foreground">/mo</span>}
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {info.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-brand-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <Button className="w-full" disabled>Current Plan</Button>
                ) : plan !== "FREE" ? (
                  <Button
                    className="w-full"
                    variant={plan === "PRO" ? "default" : "outline"}
                    onClick={() => handleUpgrade(plan)}
                    disabled={!!loading}
                  >
                    {loading === plan ? "Loading..." : `Upgrade to ${info.name}`}
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
