import { getDashboardStats, getChartData } from "@/actions/analytics";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { DashboardCharts } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getLeads } from "@/actions/leads";
import { Badge } from "@/components/ui/badge";
import { getOpportunityColor, getOpportunityLabel } from "@/lib/scoring";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const [stats, chartData, recentLeads] = await Promise.all([
    getDashboardStats(),
    getChartData(),
    getLeads(),
  ]);

  const topLeads = recentLeads
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your lead generation and sales performance
        </p>
      </div>

      <StatsCards stats={stats} />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Reply & Conversion Rates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg border p-4 text-center">
                <p className="text-3xl font-bold text-brand-500">
                  {stats.replyRate.toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Reply Rate</p>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <p className="text-3xl font-bold text-green-500">
                  {stats.conversionRate.toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Top Opportunities</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leads">
                View all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {topLeads.map((lead) => (
              <Link
                key={lead.id}
                href={`/leads/${lead.id}`}
                className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted"
              >
                <div>
                  <p className="font-medium text-sm">{lead.businessName}</p>
                  <p className="text-xs text-muted-foreground">{lead.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">{lead.score}</p>
                  <Badge className={getOpportunityColor(lead.opportunityLevel)} variant="outline">
                    {getOpportunityLabel(lead.opportunityLevel).split(" ")[0]}
                  </Badge>
                </div>
              </Link>
            ))}
            {topLeads.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No leads yet. Start discovering businesses!
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <DashboardCharts {...chartData} />
    </div>
  );
}
