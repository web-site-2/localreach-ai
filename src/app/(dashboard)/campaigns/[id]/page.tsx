import { notFound } from "next/navigation";
import { getCampaign } from "@/actions/campaigns";
import { CampaignDetail } from "@/components/campaigns/campaign-detail";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();

  return <CampaignDetail campaign={campaign} />;
}
