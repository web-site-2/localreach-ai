import { getLeads } from "@/actions/leads";
import { getAgencyProfile } from "@/actions/settings";
import { CampaignForm } from "@/components/campaigns/campaign-form";

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ leads?: string }>;
}) {
  const params = await searchParams;
  const preselectedLeads = params.leads?.split(",").filter(Boolean) ?? [];

  const [leads, profile] = await Promise.all([getLeads(), getAgencyProfile()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Campaign</h1>
        <p className="text-muted-foreground">
          Create a personalized outreach campaign for selected leads
        </p>
      </div>
      <CampaignForm
        leads={leads}
        preselectedLeads={preselectedLeads}
        defaultProfile={{
          serviceDescription: profile?.serviceDescription ?? "",
          offer: profile?.offer ?? "",
          pricing: profile?.pricing ?? "",
        }}
      />
    </div>
  );
}
