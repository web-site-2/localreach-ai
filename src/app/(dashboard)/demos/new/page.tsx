import { DemoForm } from "@/components/demos/demo-form";

export default async function NewDemoPage({
  searchParams,
}: {
  searchParams: Promise<{ leadId?: string; name?: string; category?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Generate Website Demo</h1>
        <p className="text-muted-foreground">
          Create a stunning website mockup for your prospect
        </p>
      </div>
      <DemoForm
        defaultValues={{
          businessName: params.name ?? "",
          category: params.category ?? "",
          leadId: params.leadId,
        }}
      />
    </div>
  );
}
