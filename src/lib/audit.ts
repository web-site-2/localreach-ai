import type { WebsiteAudit } from "@prisma/client";
import { generateAuditReport } from "@/lib/openai";
import { logger } from "@/lib/logger";

interface AuditInput {
  businessName: string;
  category: string;
  website?: string;
}

interface AuditMetrics {
  hasWebsite: boolean;
  isSlow: boolean;
  isOutdated: boolean;
  poorMobile: boolean;
  seoProblems: boolean;
  missingContactForm: boolean;
  missingBooking: boolean;
  missingOnlineOrdering: boolean;
  missingCTA: boolean;
  lowPerformance: boolean;
  performanceScore?: number;
  mobileScore?: number;
  seoScore?: number;
}

export async function auditWebsite(input: AuditInput): Promise<{
  metrics: AuditMetrics;
  aiReport: string;
  suggestions: string;
  salesOpportunities: string;
}> {
  if (!input.website) {
    const issues = ["Missing Website"];
    const ai = await generateAuditReport({
      businessName: input.businessName,
      category: input.category,
      issues,
    });
    return {
      metrics: {
        hasWebsite: false,
        isSlow: false,
        isOutdated: true,
        poorMobile: true,
        seoProblems: true,
        missingContactForm: true,
        missingBooking: true,
        missingOnlineOrdering: true,
        missingCTA: true,
        lowPerformance: true,
        performanceScore: 0,
        mobileScore: 0,
        seoScore: 0,
      },
      aiReport: ai.report,
      suggestions: ai.suggestions,
      salesOpportunities: ai.opportunities,
    };
  }

  let pageContent = "";
  let performanceScore = 70;
  let mobileScore = 70;
  let seoScore = 70;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const start = Date.now();
    const response = await fetch(input.website, {
      signal: controller.signal,
      headers: { "User-Agent": "LocalReach-AI-Audit/1.0" },
    });
    clearTimeout(timeout);

    const loadTime = Date.now() - start;
    pageContent = await response.text();
    performanceScore = loadTime > 3000 ? 40 : loadTime > 1500 ? 65 : 85;
  } catch (error) {
    logger.warn("Website fetch failed during audit", { website: input.website, error });
    performanceScore = 30;
  }

  const lower = pageContent.toLowerCase();
  const hasViewport = lower.includes("viewport");
  const hasContactForm = lower.includes("<form") || lower.includes("contact");
  const hasBooking = /book|appointment|reserve|schedule/i.test(pageContent);
  const hasOrdering = /order online|add to cart|checkout/i.test(pageContent);
  const hasCTA = /call now|get started|contact us|book now|learn more/i.test(pageContent);
  const hasModernFramework = /react|next|vue|tailwind|bootstrap 5/i.test(pageContent);
  const hasMetaDescription = lower.includes('name="description"');
  const hasTitle = lower.includes("<title>");

  mobileScore = hasViewport ? 80 : 35;
  seoScore = (hasMetaDescription && hasTitle) ? 75 : 40;

  const metrics: AuditMetrics = {
    hasWebsite: true,
    isSlow: performanceScore < 50,
    isOutdated: !hasModernFramework && pageContent.length > 0,
    poorMobile: !hasViewport,
    seoProblems: seoScore < 50,
    missingContactForm: !hasContactForm,
    missingBooking: !hasBooking && /restaurant|cafe|salon|clinic|gym|hotel/i.test(input.category),
    missingOnlineOrdering: !hasOrdering && /restaurant|cafe|retail/i.test(input.category),
    missingCTA: !hasCTA,
    lowPerformance: performanceScore < 60,
    performanceScore,
    mobileScore,
    seoScore,
  };

  const issues: string[] = [];
  if (!metrics.hasWebsite) issues.push("Missing Website");
  if (metrics.isSlow) issues.push("Slow Website");
  if (metrics.isOutdated) issues.push("Outdated Design");
  if (metrics.poorMobile) issues.push("Poor Mobile Experience");
  if (metrics.seoProblems) issues.push("SEO Problems");
  if (metrics.missingContactForm) issues.push("Missing Contact Form");
  if (metrics.missingBooking) issues.push("Missing Booking System");
  if (metrics.missingOnlineOrdering) issues.push("Missing Online Ordering");
  if (metrics.missingCTA) issues.push("Missing Call-To-Actions");
  if (metrics.lowPerformance) issues.push("Low Performance");

  const ai = await generateAuditReport({
    businessName: input.businessName,
    category: input.category,
    website: input.website,
    issues,
    metrics: { performance: performanceScore, mobile: mobileScore, seo: seoScore },
  });

  return {
    metrics,
    aiReport: ai.report,
    suggestions: ai.suggestions,
    salesOpportunities: ai.opportunities,
  };
}

export function getAuditIssues(audit: WebsiteAudit): string[] {
  const issues: string[] = [];
  if (!audit.hasWebsite) issues.push("Missing Website");
  if (audit.isSlow) issues.push("Slow Website");
  if (audit.isOutdated) issues.push("Outdated Design");
  if (audit.poorMobile) issues.push("Poor Mobile Experience");
  if (audit.seoProblems) issues.push("SEO Problems");
  if (audit.missingContactForm) issues.push("Missing Contact Form");
  if (audit.missingBooking) issues.push("Missing Booking System");
  if (audit.missingOnlineOrdering) issues.push("Missing Online Ordering");
  if (audit.missingCTA) issues.push("Missing CTA");
  if (audit.lowPerformance) issues.push("Low Performance");
  return issues;
}
