"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Star,
  MapPin,
  Globe,
  Phone,
  ExternalLink,
  LayoutGrid,
  List,
  Map,
  Mail,
} from "lucide-react";
import { getOpportunityColor, getOpportunityLabel } from "@/lib/scoring";
import Link from "next/link";
import type { LeadWithRelations } from "@/types";

export function BusinessResults({ leads }: { leads: LeadWithRelations[] }) {
  const [view, setView] = useState<"table" | "cards" | "map">("table");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggleSelect(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function selectAll() {
    if (selected.size === leads.length) setSelected(new Set());
    else setSelected(new Set(leads.map((l) => l.id)));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          {leads.length} businesses found • {selected.size} selected
        </p>
        <div className="flex items-center gap-2">
          {selected.size > 0 && (
            <Button asChild>
              <Link href={`/campaigns/new?leads=${Array.from(selected).join(",")}`}>
                <Mail className="mr-2 h-4 w-4" />
                Create Campaign ({selected.size})
              </Link>
            </Button>
          )}
          <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
            <TabsList>
              <TabsTrigger value="table">
                <List className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="cards">
                <LayoutGrid className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="map">
                <Map className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {view === "table" && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selected.size === leads.length && leads.length > 0}
                      onCheckedChange={selectAll}
                    />
                  </TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Opportunity</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <Checkbox
                        checked={selected.has(lead.id)}
                        onCheckedChange={() => toggleSelect(lead.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{lead.businessName}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {lead.address}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {lead.googleRating && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          {lead.googleRating.toFixed(1)}
                          <span className="text-muted-foreground">
                            ({lead.reviewCount})
                          </span>
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold">{lead.score}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getOpportunityColor(lead.opportunityLevel)} variant="outline">
                        {getOpportunityLabel(lead.opportunityLevel)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {lead.website ? (
                        <a
                          href={lead.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-500 hover:underline text-sm"
                        >
                          Visit
                        </a>
                      ) : (
                        <span className="text-muted-foreground text-sm">None</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/leads/${lead.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {view === "cards" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="relative">
              <CardContent className="p-4">
                <div className="absolute right-4 top-4">
                  <Checkbox
                    checked={selected.has(lead.id)}
                    onCheckedChange={() => toggleSelect(lead.id)}
                  />
                </div>
                <h3 className="font-semibold pr-8">{lead.businessName}</h3>
                <p className="text-sm text-muted-foreground mt-1">{lead.category}</p>
                <div className="mt-3 space-y-2 text-sm">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {lead.address}
                  </p>
                  {lead.phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {lead.phone}
                    </p>
                  )}
                  {lead.website && (
                    <p className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-brand-500 hover:underline truncate">
                        {lead.website}
                      </a>
                    </p>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{lead.score}</span>
                    <Badge className={getOpportunityColor(lead.opportunityLevel)} variant="outline">
                      {getOpportunityLabel(lead.opportunityLevel).split(" ")[0]}
                    </Badge>
                  </div>
                  {lead.googleMapsLink && (
                    <a href={lead.googleMapsLink} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === "map" && (
        <Card>
          <CardContent className="p-0">
            <div className="relative h-[500px] bg-muted rounded-lg overflow-hidden">
              <iframe
                title="Business Map"
                className="w-full h-full border-0"
                src={`https://www.google.com/maps/embed/v1/search?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}&q=${encodeURIComponent(leads[0]?.address ?? "businesses")}`}
                allowFullScreen
              />
              <div className="absolute bottom-4 left-4 right-4 bg-background/90 backdrop-blur rounded-lg p-4 max-h-48 overflow-y-auto">
                <p className="text-sm font-medium mb-2">{leads.length} locations</p>
                <div className="space-y-1">
                  {leads.slice(0, 5).map((lead) => (
                    <p key={lead.id} className="text-xs text-muted-foreground">
                      {lead.businessName} — {lead.address}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
