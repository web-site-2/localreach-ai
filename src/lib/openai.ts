import OpenAI from "openai";
import { logger } from "@/lib/logger";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generatePersonalizedMessage(params: {
  businessName: string;
  category: string;
  city?: string;
  website?: string;
  reviewCount?: number;
  auditFindings?: string[];
  serviceDescription: string;
  offer: string;
  pricing?: string;
  agencyInfo: string;
  previousMessages?: string[];
}): Promise<string> {
  const findings = params.auditFindings?.length
    ? params.auditFindings.join(", ")
    : "No audit data available";

  const avoidDuplicates = params.previousMessages?.length
    ? `\nAvoid similar phrasing to these previous messages:\n${params.previousMessages.slice(-3).join("\n---\n")}`
    : "";

  const prompt = `Write a personalized cold outreach email for a B2B sales agency.

Business: ${params.businessName}
Category: ${params.category}
City: ${params.city ?? "Unknown"}
Website: ${params.website ?? "No website"}
Reviews: ${params.reviewCount ?? 0}
Website Issues: ${findings}

Our Service: ${params.serviceDescription}
Our Offer: ${params.offer}
Pricing: ${params.pricing ?? "Contact for pricing"}
Agency: ${params.agencyInfo}

Requirements:
- Professional, human-like tone
- Reference specific business details
- Mention relevant website improvements if applicable
- Include a clear call-to-action
- Keep under 200 words
- No generic templates
- Do not use placeholder brackets
${avoidDuplicates}

Write only the email body, no subject line.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.85,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content?.trim() ?? "";
  } catch (error) {
    logger.error("OpenAI message generation failed", { error });
    throw new Error("Failed to generate personalized message");
  }
}

export async function generateFollowUpMessage(params: {
  businessName: string;
  originalMessage: string;
  sequenceDay: number;
  serviceDescription: string;
}): Promise<string> {
  const prompt = `Write a follow-up email (Day ${params.sequenceDay}) for ${params.businessName}.

Original message sent:
${params.originalMessage}

Our service: ${params.serviceDescription}

Requirements:
- Different angle from original
- Brief and respectful
- Reference the previous outreach subtly
- Clear call-to-action
- Under 150 words
- Professional tone

Write only the email body.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      max_tokens: 400,
    });

    return response.choices[0]?.message?.content?.trim() ?? "";
  } catch (error) {
    logger.error("OpenAI follow-up generation failed", { error });
    throw new Error("Failed to generate follow-up message");
  }
}

export async function generateAuditReport(params: {
  businessName: string;
  category: string;
  website?: string;
  issues: string[];
  metrics?: { performance?: number; mobile?: number; seo?: number };
}): Promise<{ report: string; suggestions: string; opportunities: string }> {
  const prompt = `Analyze this business website and provide a sales-focused audit.

Business: ${params.businessName}
Category: ${params.category}
Website: ${params.website ?? "No website"}
Issues detected: ${params.issues.join(", ")}
Metrics: Performance ${params.metrics?.performance ?? "N/A"}, Mobile ${params.metrics?.mobile ?? "N/A"}, SEO ${params.metrics?.seo ?? "N/A"}

Provide JSON with exactly these keys:
- "report": A 2-paragraph professional audit summary
- "suggestions": Bullet-point improvement recommendations (as a single string with newlines)
- "opportunities": Sales opportunities for a web/marketing agency (as a single string with newlines)`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    return {
      report: parsed.report ?? "",
      suggestions: parsed.suggestions ?? "",
      opportunities: parsed.opportunities ?? "",
    };
  } catch (error) {
    logger.error("OpenAI audit report failed", { error });
    return {
      report: `Website audit for ${params.businessName}. Several improvement areas were identified.`,
      suggestions: params.issues.map((i) => `• Address: ${i}`).join("\n"),
      opportunities: "• Website redesign\n• SEO optimization\n• Mobile optimization",
    };
  }
}

export async function generateWebsiteDemo(params: {
  businessName: string;
  category: string;
  existingWebsite?: string;
}): Promise<{
  heroTitle: string;
  heroSubtitle: string;
  sections: { title: string; content: string; type: string }[];
  colorScheme: { primary: string; secondary: string; accent: string };
}> {
  const prompt = `Generate a modern website mockup structure for:

Business: ${params.businessName}
Category: ${params.category}
Existing site: ${params.existingWebsite ?? "None"}

Return JSON with:
- heroTitle, heroSubtitle
- sections: array of {title, content, type} where type is one of: hero, about, services, menu, booking, contact, testimonials
- colorScheme: {primary, secondary, accent} as hex colors

Make it category-appropriate (e.g., menu section for restaurants).`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0]?.message?.content ?? "{}");
  } catch (error) {
    logger.error("OpenAI demo generation failed", { error });
    return {
      heroTitle: `Welcome to ${params.businessName}`,
      heroSubtitle: `The best ${params.category} in town`,
      sections: [
        { title: "About Us", content: "We are dedicated to excellence.", type: "about" },
        { title: "Contact", content: "Get in touch today.", type: "contact" },
      ],
      colorScheme: { primary: "#6366f1", secondary: "#1e1b4b", accent: "#f59e0b" },
    };
  }
}

export async function generateProposalContent(params: {
  clientName: string;
  clientBusiness: string;
  projectScope: string;
  agencyInfo: string;
}): Promise<{
  deliverables: string;
  timeline: string;
  terms: string;
  packages: { name: string; price: number; features: string[] }[];
}> {
  const prompt = `Generate proposal content for:

Client: ${params.clientName} (${params.clientBusiness})
Scope: ${params.projectScope}
Agency: ${params.agencyInfo}

Return JSON with:
- deliverables: detailed deliverables list
- timeline: project timeline
- terms: standard terms and conditions
- packages: array of 3 pricing tiers {name, price, features[]}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    return JSON.parse(response.choices[0]?.message?.content ?? "{}");
  } catch (error) {
    logger.error("OpenAI proposal generation failed", { error });
    throw new Error("Failed to generate proposal content");
  }
}
