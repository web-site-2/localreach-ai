import { notFound } from "next/navigation";
import Link from "next/link";
import { getProposal } from "@/actions/proposals";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Download } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const proposal = await getProposal(id);
  if (!proposal) notFound();

  const packages = proposal.packages as {
    name: string;
    price: number;
    features: string[];
  }[];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/proposals">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Proposal for {proposal.clientBusiness}</h1>
            <p className="text-muted-foreground">Prepared for {proposal.clientName}</p>
          </div>
        </div>
        <Button asChild>
          <a href={`/api/proposals/${proposal.id}/pdf`} target="_blank">
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Scope</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-muted-foreground">{proposal.projectScope}</p>
        </CardContent>
      </Card>

      {packages && packages.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <Card key={pkg.name}>
              <CardHeader>
                <CardTitle className="text-lg">{pkg.name}</CardTitle>
                <p className="text-2xl font-bold">{formatCurrency(pkg.price)}</p>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {pkg.features?.map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {proposal.deliverables && (
        <Card>
          <CardHeader>
            <CardTitle>Deliverables</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-muted-foreground">{proposal.deliverables}</p>
          </CardContent>
        </Card>
      )}

      {proposal.timeline && (
        <Card>
          <CardHeader>
            <CardTitle>Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{proposal.timeline}</p>
          </CardContent>
        </Card>
      )}

      {proposal.terms && (
        <Card>
          <CardHeader>
            <CardTitle>Terms & Conditions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{proposal.terms}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
