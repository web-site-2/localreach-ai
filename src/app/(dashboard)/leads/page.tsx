import { getLeads, getTags } from "@/actions/leads";
import { LeadsTable } from "@/components/leads/leads-table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import Link from "next/link";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ stage?: string; search?: string }>;
}) {
  const params = await searchParams;
  const [leads, tags] = await Promise.all([
    getLeads({
      stage: params.stage as Parameters<typeof getLeads>[0] extends { stage?: infer S } ? S : never,
      search: params.search,
    }),
    getTags(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads CRM</h1>
          <p className="text-muted-foreground">
            Manage and track your discovered business leads
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <a href="/api/export/leads?format=csv">
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </a>
          </Button>
          <Button asChild>
            <Link href="/discovery">Discover More</Link>
          </Button>
        </div>
      </div>
      <LeadsTable leads={leads} tags={tags} />
    </div>
  );
}
