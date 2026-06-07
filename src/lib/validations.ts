import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  organizationName: z.string().min(2, "Organization name is required"),
});

export const discoverySchema = z.object({
  country: z.string().min(1, "Country is required"),
  state: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  area: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  customCategory: z.string().optional(),
});

export const leadUpdateSchema = z.object({
  stage: z.enum([
    "NEW_LEAD",
    "CONTACTED",
    "REPLIED",
    "MEETING_SCHEDULED",
    "PROPOSAL_SENT",
    "CLOSED_WON",
    "CLOSED_LOST",
  ]).optional(),
  assignedToId: z.string().optional().nullable(),
  notes: z.string().optional(),
});

export const campaignSchema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  subject: z.string().min(1, "Subject is required"),
  leadIds: z.array(z.string()).min(1, "Select at least one lead"),
  emailProvider: z.enum(["RESEND", "SMTP", "SENDGRID"]).default("RESEND"),
  serviceDescription: z.string().optional(),
  offer: z.string().optional(),
  pricing: z.string().optional(),
});

export const proposalSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  clientBusiness: z.string().min(1, "Business name is required"),
  projectScope: z.string().min(10, "Project scope is required"),
  leadId: z.string().optional(),
  timeline: z.string().optional(),
  totalAmount: z.number().optional(),
});

export const agencyProfileSchema = z.object({
  serviceDescription: z.string().optional(),
  offer: z.string().optional(),
  pricing: z.string().optional(),
  agencyInfo: z.string().optional(),
});

export const teamInviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["ADMIN", "AGENCY_OWNER", "TEAM_MEMBER"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type DiscoveryInput = z.infer<typeof discoverySchema>;
export type CampaignInput = z.infer<typeof campaignSchema>;
export type ProposalInput = z.infer<typeof proposalSchema>;
