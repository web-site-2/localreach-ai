import { DiscoveryForm } from "@/components/discovery/discovery-form";
import { getDiscoveryHistory } from "@/actions/discovery";
import { getCustomCategories } from "@/actions/settings";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";

export default async function DiscoveryPage() {
  const [history, customCategories] = await Promise.all([
    getDiscoveryHistory(),
    getCustomCategories(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Business Discovery</h1>
        <p className="text-muted-foreground">
          Search and discover local businesses by location and category
        </p>
      </div>

      <DiscoveryForm customCategories={customCategories} />

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Searches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {history.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="font-medium capitalize">{job.category}</p>
                    <p className="text-sm text-muted-foreground">
                      {[job.area, job.city, job.state, job.country].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatNumber(job.resultCount)} results</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(job.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
