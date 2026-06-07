"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { LEAD_STAGES } from "@/types";
import { getOpportunityColor, getOpportunityLabel } from "@/lib/scoring";
import { Search, Star } from "lucide-react";
import type { LeadWithRelations } from "@/types";

interface LeadsTableProps {
  leads: LeadWithRelations[];
  tags: { id: string; name: string; color: string }[];
}

export function LeadsTable({ leads, tags }: LeadsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) params.set("search", search);
    else params.delete("search");
    router.push(`/leads?${params.toString()}`);
  }

  function handleStageFilter(stage: string) {
    const params = new URLSearchParams(searchParams);
    if (stage === "all") params.delete("stage");
    else params.set("stage", stage);
    router.push(`/leads?${params.toString()}`);
  }

  const stageLabel = (stage: string) =>
    LEAD_STAGES.find((s) => s.value === stage)?.label ?? stage;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[200px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search leads..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        <Select
          defaultValue={searchParams.get("stage") ?? "all"}
          onValueChange={handleStageFilter}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by stage" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stages</SelectItem>
            {LEAD_STAGES.map((stage) => (
              <SelectItem key={stage.value} value={stage.value}>
                {stage.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Opportunity</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{lead.businessName}</p>
                      <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {lead.address}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{lead.category}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{stageLabel(lead.stage)}</Badge>
                  </TableCell>
                  <TableCell className="font-bold">{lead.score}</TableCell>
                  <TableCell>
                    <Badge className={getOpportunityColor(lead.opportunityLevel)} variant="outline">
                      {getOpportunityLabel(lead.opportunityLevel).split(" ")[0]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {lead.googleRating && (
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        {lead.googleRating.toFixed(1)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/leads/${lead.id}`}>View</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {leads.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No leads found. Start discovering businesses!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
