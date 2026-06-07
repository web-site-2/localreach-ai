"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generateDemo } from "@/actions/demos";

interface DemoFormProps {
  defaultValues: {
    businessName: string;
    category: string;
    leadId?: string;
  };
}

export function DemoForm({ defaultValues }: DemoFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    businessName: defaultValues.businessName,
    category: defaultValues.category,
    existingWebsite: "",
    leadId: defaultValues.leadId ?? "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await generateDemo({
      ...form,
      leadId: form.leadId || undefined,
    });

    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    if (result.demo) {
      router.push(`/demos/${result.demo.id}`);
    }
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Business Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label>Business Name</Label>
            <Input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="restaurant, salon, gym..."
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Existing Website (optional)</Label>
            <Input
              value={form.existingWebsite}
              onChange={(e) => setForm({ ...form, existingWebsite: e.target.value })}
              placeholder="https://example.com"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating mockup...
              </>
            ) : (
              "Generate Website Demo"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
