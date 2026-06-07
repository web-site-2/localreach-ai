import { ProposalForm } from "@/components/proposals/proposal-form";

export default async function NewProposalPage({
  searchParams,
}: {
  searchParams: Promise<{ leadId?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">New Proposal</h1>
        <p className="text-muted-foreground">
          Generate a professional AI-powered proposal
        </p>
      </div>
      <ProposalForm leadId={params.leadId} />
    </div>
  );
}
