import { notFound } from "next/navigation";
import Link from "next/link";
import { getDemo } from "@/actions/demos";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export default async function DemoPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const demo = await getDemo(id);
  if (!demo) notFound();

  const mockup = demo.mockupData as {
    heroTitle?: string;
    heroSubtitle?: string;
    sections?: { title: string; content: string; type: string }[];
    colorScheme?: { primary: string; secondary: string; accent: string };
  } | null;

  const colors = mockup?.colorScheme ?? {
    primary: "#6366f1",
    secondary: "#1e1b4b",
    accent: "#f59e0b",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/demos">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{demo.businessName}</h1>
          <p className="text-muted-foreground capitalize">Website Demo Preview</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="text-xs text-center py-2 bg-muted text-muted-foreground">
            Desktop Preview
          </div>
          <CardContent className="p-0">
            <div
              className="min-h-[500px]"
              style={{ backgroundColor: colors.secondary }}
            >
              <div
                className="px-8 py-16 text-center text-white"
                style={{ backgroundColor: colors.primary }}
              >
                <h2 className="text-3xl font-bold mb-2">
                  {mockup?.heroTitle ?? `Welcome to ${demo.businessName}`}
                </h2>
                <p className="text-white/80">
                  {mockup?.heroSubtitle ?? `Premium ${demo.category} experience`}
                </p>
                <button
                  className="mt-6 px-6 py-2 rounded-lg font-medium"
                  style={{ backgroundColor: colors.accent, color: "#000" }}
                >
                  Get Started
                </button>
              </div>
              {mockup?.sections?.map((section, i) => (
                <div
                  key={i}
                  className="px-8 py-12"
                  style={{
                    backgroundColor: i % 2 === 0 ? "#fff" : colors.secondary + "10",
                  }}
                >
                  <h3
                    className="text-xl font-bold mb-2"
                    style={{ color: i % 2 === 0 ? colors.secondary : colors.primary }}
                  >
                    {section.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{section.content}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden max-w-sm mx-auto">
          <div className="text-xs text-center py-2 bg-muted text-muted-foreground">
            Mobile Preview
          </div>
          <CardContent className="p-0">
            <div
              className="min-h-[500px] text-sm"
              style={{ backgroundColor: colors.secondary }}
            >
              <div
                className="px-4 py-8 text-center text-white"
                style={{ backgroundColor: colors.primary }}
              >
                <h2 className="text-lg font-bold mb-1">
                  {mockup?.heroTitle ?? demo.businessName}
                </h2>
                <p className="text-white/80 text-xs">
                  {mockup?.heroSubtitle}
                </p>
              </div>
              {mockup?.sections?.slice(0, 2).map((section, i) => (
                <div key={i} className="px-4 py-6 bg-white">
                  <h3 className="font-bold text-sm mb-1">{section.title}</h3>
                  <p className="text-gray-600 text-xs">{section.content}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
