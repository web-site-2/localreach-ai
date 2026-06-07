"use server";

import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { searchBusinesses } from "@/lib/google-maps";
import { auditWebsite } from "@/lib/audit";
import { calculateLeadScore } from "@/lib/scoring";
import { checkLeadLimit, incrementLeadUsage } from "@/lib/subscription";
import { checkRateLimit } from "@/lib/rate-limit";
import { discoverySchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

export async function searchAndSaveBusinesses(input: {
  country: string;
  state?: string;
  city?: string;
  district?: string;
  area?: string;
  category: string;
  customCategory?: string;
}) {
  try {
    const { organizationId, userId } = await requireOrganization();
    await checkRateLimit(organizationId, "discovery");

    const validated = discoverySchema.parse(input);
    const limit = await checkLeadLimit(organizationId);

    const businesses = await searchBusinesses(validated);
    const remaining = limit.limit - limit.used;
    const toSave = businesses.slice(0, Math.min(businesses.length, remaining));

    if (toSave.length === 0 && !limit.allowed) {
      return { error: "Monthly lead limit reached. Upgrade your plan." };
    }

    const job = await prisma.discoveryJob.create({
      data: {
        organizationId,
        country: validated.country,
        state: validated.state,
        city: validated.city,
        district: validated.district,
        area: validated.area,
        category: validated.category,
        resultCount: toSave.length,
      },
    });

    const savedLeads = [];

    for (const business of toSave) {
      const existing = business.googlePlaceId
        ? await prisma.lead.findFirst({
            where: { organizationId, googlePlaceId: business.googlePlaceId },
          })
        : null;

      if (existing) continue;

      const auditResult = await auditWebsite({
        businessName: business.businessName,
        category: business.category,
        website: business.website,
      });

      const { score, opportunityLevel } = calculateLeadScore({
        googleRating: business.googleRating,
        reviewCount: business.reviewCount,
        website: business.website,
        audit: {
          ...auditResult.metrics,
          id: "",
          leadId: "",
          aiReport: auditResult.aiReport,
          suggestions: auditResult.suggestions,
          salesOpportunities: auditResult.salesOpportunities,
          rawData: null,
          auditedAt: new Date(),
        },
      });

      const lead = await prisma.lead.create({
        data: {
          organizationId,
          discoveryJobId: job.id,
          businessName: business.businessName,
          address: business.address,
          googleRating: business.googleRating,
          reviewCount: business.reviewCount,
          website: business.website,
          phone: business.phone,
          category: business.category,
          latitude: business.latitude,
          longitude: business.longitude,
          googleMapsLink: business.googleMapsLink,
          googlePlaceId: business.googlePlaceId,
          score,
          opportunityLevel,
          audit: {
            create: {
              ...auditResult.metrics,
              aiReport: auditResult.aiReport,
              suggestions: auditResult.suggestions,
              salesOpportunities: auditResult.salesOpportunities,
            },
          },
          activities: {
            create: {
              userId,
              type: "LEAD_CREATED",
              description: `Lead discovered via ${validated.category} search`,
            },
          },
        },
        include: { audit: true },
      });

      savedLeads.push(lead);
    }

    await incrementLeadUsage(organizationId, savedLeads.length);

    logger.info("Discovery completed", {
      organizationId,
      found: businesses.length,
      saved: savedLeads.length,
    });

    return {
      success: true,
      businesses: savedLeads,
      totalFound: businesses.length,
      totalSaved: savedLeads.length,
      jobId: job.id,
    };
  } catch (error) {
    logger.error("Discovery failed", { error });
    return { error: error instanceof Error ? error.message : "Discovery failed" };
  }
}

export async function getDiscoveryHistory() {
  const { organizationId } = await requireOrganization();

  return prisma.discoveryJob.findMany({
    where: { organizationId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}
