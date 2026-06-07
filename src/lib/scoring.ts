import type { OpportunityLevel } from "@prisma/client";
import type { WebsiteAudit } from "@prisma/client";

interface ScoringInput {
  googleRating?: number | null;
  reviewCount?: number | null;
  website?: string | null;
  audit?: WebsiteAudit | null;
}

export function calculateLeadScore(input: ScoringInput): {
  score: number;
  opportunityLevel: OpportunityLevel;
} {
  let score = 50;

  // Website quality (0-25 points)
  if (!input.website) {
    score += 20;
  } else if (input.audit) {
    const issueCount = countAuditIssues(input.audit);
    score += Math.min(25, issueCount * 4);
  }

  // Mobile friendliness (0-15 points)
  if (input.audit?.poorMobile) score += 12;
  else if (!input.website) score += 10;

  // Review count (0-15 points) - established businesses with issues are better targets
  const reviews = input.reviewCount ?? 0;
  if (reviews >= 50 && reviews <= 500) score += 15;
  else if (reviews >= 20) score += 10;
  else if (reviews >= 5) score += 5;

  // Online presence (0-15 points)
  if (!input.website) score += 15;
  else if (input.audit?.missingCTA) score += 8;

  // SEO health (0-15 points)
  if (input.audit?.seoProblems) score += 12;
  else if (!input.website) score += 10;

  // Business completeness (0-15 points)
  if (input.googleRating && input.googleRating >= 4.0 && reviews >= 20) {
    score += 10;
  }
  if (!input.website || input.audit?.isOutdated) score += 5;

  score = Math.min(100, Math.max(0, score));

  let opportunityLevel: OpportunityLevel;
  if (score >= 70) opportunityLevel = "HIGH";
  else if (score >= 40) opportunityLevel = "MEDIUM";
  else opportunityLevel = "LOW";

  return { score, opportunityLevel };
}

function countAuditIssues(audit: WebsiteAudit): number {
  let count = 0;
  if (!audit.hasWebsite) count++;
  if (audit.isSlow) count++;
  if (audit.isOutdated) count++;
  if (audit.poorMobile) count++;
  if (audit.seoProblems) count++;
  if (audit.missingContactForm) count++;
  if (audit.missingBooking) count++;
  if (audit.missingOnlineOrdering) count++;
  if (audit.missingCTA) count++;
  if (audit.lowPerformance) count++;
  return count;
}

export function getOpportunityColor(level: OpportunityLevel): string {
  switch (level) {
    case "HIGH":
      return "text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400";
    case "MEDIUM":
      return "text-yellow-600 bg-yellow-50 dark:bg-yellow-950 dark:text-yellow-400";
    case "LOW":
      return "text-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-gray-400";
  }
}

export function getOpportunityLabel(level: OpportunityLevel): string {
  switch (level) {
    case "HIGH":
      return "High Opportunity";
    case "MEDIUM":
      return "Medium Opportunity";
    case "LOW":
      return "Low Opportunity";
  }
}
