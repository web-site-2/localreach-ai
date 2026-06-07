"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  MapPin,
  Globe,
  Phone,
  Mail,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LEAD_STAGES } from "@/types";
import { getOpportunityColor, getOpportunityLabel } from "@/lib/scoring";
import { getLead, updateLeadStage, addNote, runAudit } from "@/actions/leads";
import type { LeadStage } from "@prisma/client";

interface LeadDetailProps {
  lead: NonNullable<Awaited<ReturnType<typeof getLead>>>;
}

export function LeadDetail({ lead }: LeadDetailProps) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleStageChange(stage: LeadStage) {
    await updateLeadStage(lead.id, stage);
  }

  async function handleAddNote() {
    if (!note.trim()) return;
    setLoading(true);
    await addNote(lead.id, note);
    setNote("");
    setLoading(false);
    window.location.reload();
  }

  async function handleAudit() {
    setLoading(true);
    await runAudit(lead.id);
    setLoading(false);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/leads">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{lead.businessName}</h1>
          <p className="text-muted-foreground capitalize">{lead.category}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-3xl font-bold">{lead.score}</span>
          <Badge className={getOpportunityColor(lead.opportunityLevel)} variant="outline">
            {getOpportunityLabel(lead.opportunityLevel)}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Business Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {lead.address ?? "No address"}
              </div>
              {lead.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {lead.phone}
                </div>
              )}
              {lead.website && (
                <div className="flex items-center gap-2 text-sm">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:underline">
                    {lead.website}
                  </a>
                </div>
              )}
              {lead.googleRating && (
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {lead.googleRating.toFixed(1)} ({lead.reviewCount} reviews)
                </div>
              )}
              {lead.googleMapsLink && (
                <a
                  href={lead.googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-brand-500 hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  View on Google Maps
                </a>
              )}
            </CardContent>
          </Card>

          {lead.audit && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Website Audit</CardTitle>
                <Button variant="outline" size="sm" onClick={handleAudit} disabled={loading}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Re-run Audit
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {!lead.audit.hasWebsite && <Badge variant="destructive">No Website</Badge>}
                  {lead.audit.isSlow && <Badge variant="warning">Slow</Badge>}
                  {lead.audit.poorMobile && <Badge variant="warning">Poor Mobile</Badge>}
                  {lead.audit.seoProblems && <Badge variant="warning">SEO Issues</Badge>}
                  {lead.audit.missingContactForm && <Badge variant="outline">No Contact Form</Badge>}
                  {lead.audit.missingBooking && <Badge variant="outline">No Booking</Badge>}
                  {lead.audit.missingCTA && <Badge variant="outline">No CTA</Badge>}
                </div>
                {lead.audit.aiReport && (
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {lead.audit.aiReport}
                  </p>
                )}
                {lead.audit.suggestions && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">Suggestions</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {lead.audit.suggestions}
                    </p>
                  </div>
                )}
                {lead.audit.salesOpportunities && (
                  <div>
                    <h4 className="font-medium text-sm mb-2">Sales Opportunities</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {lead.audit.salesOpportunities}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Tabs defaultValue="activity">
            <TabsList>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="activity">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  {lead.activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-brand-500 mt-2 shrink-0" />
                      <div>
                        <p>{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {activity.user?.name && `${activity.user.name} • `}
                          {new Date(activity.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {lead.activities.length === 0 && (
                    <p className="text-muted-foreground text-sm">No activity yet</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="notes">
              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a note..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                  <Button onClick={handleAddNote} disabled={loading || !note.trim()}>
                    Add Note
                  </Button>
                  <div className="space-y-3 pt-4 border-t">
                    {lead.notes.map((n) => (
                      <div key={n.id} className="text-sm">
                        <p>{n.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {n.user.name} • {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lead Stage</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={lead.stage} onValueChange={(v) => handleStageChange(v as LeadStage)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STAGES.map((stage) => (
                    <SelectItem key={stage.value} value={stage.value}>
                      {stage.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" asChild>
                <Link href={`/campaigns/new?leads=${lead.id}`}>
                  <Mail className="mr-2 h-4 w-4" />
                  Start Outreach
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/proposals/new?leadId=${lead.id}`}>
                  Create Proposal
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href={`/demos/new?leadId=${lead.id}&name=${encodeURIComponent(lead.businessName)}&category=${lead.category}`}>
                  Generate Demo
                </Link>
              </Button>
              {!lead.audit && (
                <Button variant="outline" className="w-full" onClick={handleAudit} disabled={loading}>
                  Run Website Audit
                </Button>
              )}
            </CardContent>
          </Card>

          {lead.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tags</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {lead.tags.map(({ tag }) => (
                  <Badge key={tag.id} style={{ backgroundColor: tag.color + "20", color: tag.color }}>
                    {tag.name}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
