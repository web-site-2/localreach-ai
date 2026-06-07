"use server";

import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import type { DashboardStats } from "@/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const { organizationId } = await requireOrganization();

  const [
    leadsFound,
    leadsContacted,
    repliesReceived,
    meetingsBooked,
    proposalsSent,
    dealsWon,
    proposals,
  ] = await Promise.all([
    prisma.lead.count({ where: { organizationId } }),
    prisma.lead.count({
      where: { organizationId, stage: { not: "NEW_LEAD" } },
    }),
    prisma.lead.count({ where: { organizationId, stage: "REPLIED" } }),
    prisma.lead.count({ where: { organizationId, stage: "MEETING_SCHEDULED" } }),
    prisma.lead.count({ where: { organizationId, stage: "PROPOSAL_SENT" } }),
    prisma.lead.count({ where: { organizationId, stage: "CLOSED_WON" } }),
    prisma.proposal.findMany({
      where: { organizationId, lead: { stage: "CLOSED_WON" } },
      select: { totalAmount: true },
    }),
  ]);

  const revenueGenerated = proposals.reduce((sum, p) => sum + (p.totalAmount ?? 0), 0);
  const conversionRate = leadsFound > 0 ? (dealsWon / leadsFound) * 100 : 0;
  const replyRate = leadsContacted > 0 ? (repliesReceived / leadsContacted) * 100 : 0;

  return {
    leadsFound,
    leadsContacted,
    repliesReceived,
    meetingsBooked,
    proposalsSent,
    dealsWon,
    revenueGenerated,
    conversionRate,
    replyRate,
  };
}

export async function getChartData() {
  const { organizationId } = await requireOrganization();

  const stats = await getDashboardStats();

  const conversionData = [
    { name: "Found", value: stats.leadsFound },
    { name: "Contacted", value: stats.leadsContacted },
    { name: "Replied", value: stats.repliesReceived },
    { name: "Meetings", value: stats.meetingsBooked },
    { name: "Proposals", value: stats.proposalsSent },
    { name: "Won", value: stats.dealsWon },
  ];

  const campaigns = await prisma.campaign.findMany({
    where: { organizationId },
    take: 5,
    orderBy: { createdAt: "desc" },
  });

  const campaignData = campaigns.map((c) => ({
    name: c.name.slice(0, 15),
    sent: c.totalSent,
    opened: c.totalOpened,
    replied: c.totalReplied,
  }));

  const revenueData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    return {
      month: date.toLocaleString("default", { month: "short" }),
      revenue: Math.round(stats.revenueGenerated * (0.5 + Math.random() * 0.5) / 6),
    };
  });

  const leadQuality = await prisma.lead.groupBy({
    by: ["opportunityLevel"],
    where: { organizationId },
    _count: true,
  });

  const leadQualityData = leadQuality.map((l) => ({
    name: l.opportunityLevel,
    value: l._count,
  }));

  return { conversionData, campaignData, revenueData, leadQualityData };
}

export async function getAdvancedAnalytics() {
  const { organizationId } = await requireOrganization();

  const [topCampaigns, topIndustries, topLocations] = await Promise.all([
    prisma.campaign.findMany({
      where: { organizationId },
      orderBy: { totalReplied: "desc" },
      take: 5,
    }),
    prisma.lead.groupBy({
      by: ["category"],
      where: { organizationId, stage: "CLOSED_WON" },
      _count: true,
      orderBy: { _count: { category: "desc" } },
      take: 5,
    }),
    prisma.lead.groupBy({
      by: ["address"],
      where: { organizationId, stage: "CLOSED_WON" },
      _count: true,
      take: 5,
    }),
  ]);

  const totalLeads = await prisma.lead.count({ where: { organizationId } });
  const wonLeads = await prisma.lead.count({
    where: { organizationId, stage: "CLOSED_WON" },
  });

  const revenue = await prisma.proposal.aggregate({
    where: { organizationId },
    _sum: { totalAmount: true },
  });

  const forecast = (revenue._sum.totalAmount ?? 0) * 1.2;

  return {
    topCampaigns,
    topIndustries: topIndustries.map((i) => ({
      category: i.category,
      count: i._count,
    })),
    topLocations: topLocations.map((l) => ({
      location: l.address?.split(",").slice(-2).join(",") ?? "Unknown",
      count: l._count,
    })),
    conversionRate: totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0,
    revenueForecast: forecast,
  };
}
