import { getAdvancedAnalytics, getChartData } from "@/actions/analytics";
import { DashboardCharts } from "@/components/dashboard/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export default async function AnalyticsPage() {
  const [analytics, chartData] = await Promise.all([
    getAdvancedAnalytics(),
    getChartData(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Center</h1>
          <p className="text-muted-foreground">
            Advanced insights into your outreach performance
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href="/api/export/leads?format=xlsx">
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </a>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-brand-500">
              {formatPercent(analytics.conversionRate)}
            </p>
            <p className="text-sm text-muted-foreground">Overall Conversion</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold text-green-500">
              {formatCurrency(analytics.revenueForecast)}
            </p>
            <p className="text-sm text-muted-foreground">Revenue Forecast</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-3xl font-bold">{analytics.topCampaigns.length}</p>
            <p className="text-sm text-muted-foreground">Active Campaigns</p>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts {...chartData} />

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Best Performing Campaigns</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analytics.topCampaigns.map((c) => (
              <div key={c.id} className="flex justify-between text-sm">
                <span className="truncate">{c.name}</span>
                <span className="font-medium">{c.totalReplied} replies</span>
              </div>
            ))}
            {analytics.topCampaigns.length === 0 && (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Best Performing Industries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analytics.topIndustries.map((i) => (
              <div key={i.category} className="flex justify-between text-sm capitalize">
                <span>{i.category}</span>
                <span className="font-medium">{i.count} won</span>
              </div>
            ))}
            {analytics.topIndustries.length === 0 && (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Highest Conversion Areas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {analytics.topLocations.map((l, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="truncate">{l.location}</span>
                <span className="font-medium">{l.count} won</span>
              </div>
            ))}
            {analytics.topLocations.length === 0 && (
              <p className="text-sm text-muted-foreground">No data yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
