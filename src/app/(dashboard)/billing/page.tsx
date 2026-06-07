import { getBillingInfo } from "@/actions/billing";
import { BillingDashboard } from "@/components/billing/billing-dashboard";
import { PLAN_FEATURES } from "@/types";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string }>;
}) {
  const params = await searchParams;
  const subscription = await getBillingInfo();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">
          Manage your subscription and billing
        </p>
      </div>

      {params.success && (
        <div className="rounded-lg bg-green-50 dark:bg-green-950 p-4 text-green-800 dark:text-green-200 text-sm">
          Subscription updated successfully!
        </div>
      )}

      <BillingDashboard
        subscription={subscription}
        plans={PLAN_FEATURES}
      />
    </div>
  );
}
