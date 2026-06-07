import * as XLSX from "xlsx";
import type { Lead, Campaign } from "@prisma/client";

export function leadsToCSV(leads: Lead[]): string {
  const headers = [
    "Business Name",
    "Address",
    "Category",
    "Phone",
    "Email",
    "Website",
    "Rating",
    "Reviews",
    "Score",
    "Stage",
    "Opportunity",
    "Created",
  ];

  const rows = leads.map((lead) => [
    lead.businessName,
    lead.address ?? "",
    lead.category,
    lead.phone ?? "",
    lead.email ?? "",
    lead.website ?? "",
    lead.googleRating?.toString() ?? "",
    lead.reviewCount?.toString() ?? "",
    lead.score.toString(),
    lead.stage,
    lead.opportunityLevel,
    lead.createdAt.toISOString(),
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export function leadsToExcel(leads: Lead[]): Buffer {
  const data = leads.map((lead) => ({
    "Business Name": lead.businessName,
    Address: lead.address ?? "",
    Category: lead.category,
    Phone: lead.phone ?? "",
    Email: lead.email ?? "",
    Website: lead.website ?? "",
    Rating: lead.googleRating ?? "",
    Reviews: lead.reviewCount ?? "",
    Score: lead.score,
    Stage: lead.stage,
    Opportunity: lead.opportunityLevel,
    Created: lead.createdAt.toISOString(),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
  return Buffer.from(XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }));
}

export function campaignsToCSV(campaigns: (Campaign & { _count?: { leads: number } })[]): string {
  const headers = [
    "Name",
    "Status",
    "Sent",
    "Opened",
    "Clicked",
    "Replied",
    "Leads",
    "Created",
  ];

  const rows = campaigns.map((c) => [
    c.name,
    c.status,
    c.totalSent.toString(),
    c.totalOpened.toString(),
    c.totalClicked.toString(),
    c.totalReplied.toString(),
    c._count?.leads?.toString() ?? "0",
    c.createdAt.toISOString(),
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}
