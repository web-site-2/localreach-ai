import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { BusinessResults } from "@/components/discovery/business-results";
import { redirect } from "next/navigation";

export default async function DiscoveryResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ job?: string }>;
}) {
  const { job: jobId } = await searchParams;
  const { organizationId } = await requireOrganization();

  if (!jobId) redirect("/discovery");

  const leads = await prisma.lead.findMany({
    where: { organizationId, discoveryJobId: jobId },
    include: {
      audit: true,
      tags: { include: { tag: true } },
      assignedTo: { select: { id: true, name: true, image: true } },
      _count: { select: { notes: true, activities: true } },
    },
    orderBy: { score: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Discovery Results</h1>
        <p className="text-muted-foreground">
          {leads.length} businesses discovered and saved as leads
        </p>
      </div>
      <BusinessResults leads={leads} />
    </div>
  );
}
