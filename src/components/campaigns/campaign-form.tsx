"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCampaign } from "@/actions/campaigns";
import type { LeadWithRelations } from "@/types";

interface CampaignFormProps {
  leads: LeadWithRelations[];
  preselectedLeads: string[];
  defaultProfile: {
    serviceDescription: string;
    offer: string;
    pricing: string;
  };
}

export function CampaignForm({ leads, preselectedLeads, defaultProfile }: CampaignFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set(preselectedLeads));
  const [form, setForm] = useState({
    name: "",
    subject: "",
    emailProvider: "RESEND" as "RESEND" | "SMTP" | "SENDGRID",
    serviceDescription: defaultProfile.serviceDescription,
    offer: defaultProfile.offer,
    pricing: defaultProfile.pricing,
  });

  function toggleLead(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function selectAll() {
    if (selected.size === leads.length) setSelected(new Set());
    else setSelected(new Set(leads.map((l) => l.id)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selected.size === 0) {
      setError("Select at least one lead");
      return;
    }

    setLoading(true);
    setError("");

    const result = await createCampaign({
      ...form,
      leadIds: Array.from(selected),
    });

    if (!result.success) {
      setError("Failed to create campaign");
      setLoading(false);
      return;
    }

    router.push(`/campaigns/${result.campaignId}`);
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campaign Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label>Campaign Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Q1 Restaurant Outreach"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email Subject</Label>
              <Input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Quick question about your website"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email Provider</Label>
              <Select
                value={form.emailProvider}
                onValueChange={(v) =>
                  setForm({ ...form, emailProvider: v as typeof form.emailProvider })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RESEND">Resend</SelectItem>
                  <SelectItem value="SMTP">SMTP</SelectItem>
                  <SelectItem value="SENDGRID">SendGrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Personalization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Service Description</Label>
              <Textarea
                value={form.serviceDescription}
                onChange={(e) => setForm({ ...form, serviceDescription: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Your Offer</Label>
              <Textarea
                value={form.offer}
                onChange={(e) => setForm({ ...form, offer: e.target.value })}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label>Pricing</Label>
              <Input
                value={form.pricing}
                onChange={(e) => setForm({ ...form, pricing: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Select Leads ({selected.size})</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={selectAll}>
            {selected.size === leads.length ? "Deselect All" : "Select All"}
          </Button>
        </CardHeader>
        <CardContent className="max-h-[500px] overflow-y-auto space-y-2">
          {leads.map((lead) => (
            <label
              key={lead.id}
              className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted"
            >
              <Checkbox
                checked={selected.has(lead.id)}
                onCheckedChange={() => toggleLead(lead.id)}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{lead.businessName}</p>
                <p className="text-xs text-muted-foreground capitalize">{lead.category}</p>
              </div>
              <span className="text-sm font-bold">{lead.score}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      <div className="lg:col-span-2">
        <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating personalized messages...
            </>
          ) : (
            `Create Campaign (${selected.size} leads)`
          )}
        </Button>
      </div>
    </form>
  );
}
