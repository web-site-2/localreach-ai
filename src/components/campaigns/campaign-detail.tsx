"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Pause, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { sendCampaign, pauseCampaign, updateCampaignMessage } from "@/actions/campaigns";
import { formatPercent } from "@/lib/utils";
import type { getCampaign } from "@/actions/campaigns";

interface CampaignDetailProps {
  campaign: NonNullable<Awaited<ReturnType<typeof getCampaign>>>;
}

export function CampaignDetail({ campaign }: CampaignDetailProps) {
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState("");

  async function handleSend() {
    setLoading(true);
    await sendCampaign(campaign.id);
    setLoading(false);
    window.location.reload();
  }

  async function handlePause() {
    await pauseCampaign(campaign.id);
    window.location.reload();
  }

  async function handleSaveMessage(campaignLeadId: string) {
    await updateCampaignMessage(campaignLeadId, editMessage);
    setEditingId(null);
    window.location.reload();
  }

  const openRate = campaign.totalSent > 0
    ? (campaign.totalOpened / campaign.totalSent) * 100
    : 0;
  const replyRate = campaign.totalSent > 0
    ? (campaign.totalReplied / campaign.totalSent) * 100
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/campaigns">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{campaign.name}</h1>
          <p className="text-muted-foreground">{campaign.subject}</p>
        </div>
        <Badge variant="outline">{campaign.status}</Badge>
        {campaign.status === "DRAFT" && (
          <Button onClick={handleSend} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Send Campaign
          </Button>
        )}
        {campaign.status === "RUNNING" && (
          <Button variant="outline" onClick={handlePause}>
            <Pause className="mr-2 h-4 w-4" />
            Pause
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{campaign.leads.length}</p>
            <p className="text-sm text-muted-foreground">Leads</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{campaign.totalSent}</p>
            <p className="text-sm text-muted-foreground">Sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{formatPercent(openRate)}</p>
            <p className="text-sm text-muted-foreground">Open Rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-2xl font-bold">{formatPercent(replyRate)}</p>
            <p className="text-sm text-muted-foreground">Reply Rate</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Message Preview</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Message</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaign.leads.map((cl) => (
                <TableRow key={cl.id}>
                  <TableCell className="font-medium">{cl.lead.businessName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{cl.emailStatus}</Badge>
                  </TableCell>
                  <TableCell className="max-w-md">
                    {editingId === cl.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editMessage}
                          onChange={(e) => setEditMessage(e.target.value)}
                          rows={4}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleSaveMessage(cl.id)}>
                            Save
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {cl.editedMessage ?? cl.personalizedMessage}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId !== cl.id && campaign.status === "DRAFT" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(cl.id);
                          setEditMessage(cl.editedMessage ?? cl.personalizedMessage ?? "");
                        }}
                      >
                        Edit
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
