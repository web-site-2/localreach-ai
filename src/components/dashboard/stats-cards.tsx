import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import type { DashboardStats } from "@/types";
import {
  Users,
  Mail,
  MessageSquare,
  Calendar,
  FileText,
  Trophy,
  DollarSign,
  TrendingUp,
} from "lucide-react";

interface StatsCardsProps {
  stats: DashboardStats;
}

const statConfig = [
  { key: "leadsFound" as const, label: "Leads Found", icon: Users, format: formatNumber },
  { key: "leadsContacted" as const, label: "Contacted", icon: Mail, format: formatNumber },
  { key: "repliesReceived" as const, label: "Replies", icon: MessageSquare, format: formatNumber },
  { key: "meetingsBooked" as const, label: "Meetings", icon: Calendar, format: formatNumber },
  { key: "proposalsSent" as const, label: "Proposals", icon: FileText, format: formatNumber },
  { key: "dealsWon" as const, label: "Deals Won", icon: Trophy, format: formatNumber },
  { key: "revenueGenerated" as const, label: "Revenue", icon: DollarSign, format: formatCurrency },
  { key: "conversionRate" as const, label: "Conversion", icon: TrendingUp, format: (v: number) => formatPercent(v) },
];

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {statConfig.map((stat) => (
        <Card key={stat.key}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.format(stats[stat.key])}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
