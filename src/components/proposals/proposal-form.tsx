"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createProposal } from "@/actions/proposals";

export function ProposalForm({ leadId }: { leadId?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    clientName: "",
    clientBusiness: "",
    projectScope: "",
    timeline: "",
    totalAmount: "",
    leadId: leadId ?? "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const result = await createProposal({
      ...form,
      leadId: form.leadId || undefined,
      totalAmount: form.totalAmount ? parseFloat(form.totalAmount) : undefined,
    });

    if (result.success) {
      router.push(`/proposals/${result.proposalId}`);
    }
    setLoading(false);
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Proposal Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Client Name</Label>
              <Input
                value={form.clientName}
                onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input
                value={form.clientBusiness}
                onChange={(e) => setForm({ ...form, clientBusiness: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Project Scope</Label>
            <Textarea
              value={form.projectScope}
              onChange={(e) => setForm({ ...form, projectScope: e.target.value })}
              rows={4}
              placeholder="Describe the project scope, goals, and requirements..."
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Timeline</Label>
              <Input
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                placeholder="4-6 weeks"
              />
            </div>
            <div className="space-y-2">
              <Label>Total Amount ($)</Label>
              <Input
                type="number"
                value={form.totalAmount}
                onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
                placeholder="5000"
              />
            </div>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating proposal...
              </>
            ) : (
              "Generate Proposal"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
