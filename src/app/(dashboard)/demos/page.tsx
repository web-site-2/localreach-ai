import Link from "next/link";
import { getDemos } from "@/actions/demos";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Globe } from "lucide-react";

export default async function DemosPage() {
  const demos = await getDemos();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Website Demos</h1>
          <p className="text-muted-foreground">
            AI-generated website mockups for prospect outreach (Agency plan)
          </p>
        </div>
        <Button asChild>
          <Link href="/demos/new">
            <Plus className="mr-2 h-4 w-4" />
            Generate Demo
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {demos.map((demo) => (
          <Card key={demo.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{demo.businessName}</CardTitle>
                <Badge variant="outline" className="capitalize">{demo.category}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="aspect-video rounded-lg bg-gradient-to-br from-brand-500/20 to-purple-500/20 flex items-center justify-center mb-4">
                <Globe className="h-12 w-12 text-brand-500/50" />
              </div>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/demos/${demo.id}`}>View Mockup</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
        {demos.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-muted-foreground">
              No demos generated yet. Create a website mockup to impress prospects!
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
