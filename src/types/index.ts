import type {
  Lead,
  LeadStage,
  OpportunityLevel,
  Campaign,
  CampaignStatus,
  WebsiteAudit,
  UserRole,
  SubscriptionPlan,
} from "@prisma/client";

export type { Lead, LeadStage, OpportunityLevel, Campaign, CampaignStatus, WebsiteAudit, UserRole, SubscriptionPlan };

export const LEAD_STAGES: { value: LeadStage; label: string; color: string }[] = [
  { value: "NEW_LEAD", label: "New Lead", color: "bg-blue-500" },
  { value: "CONTACTED", label: "Contacted", color: "bg-yellow-500" },
  { value: "REPLIED", label: "Replied", color: "bg-purple-500" },
  { value: "MEETING_SCHEDULED", label: "Meeting Scheduled", color: "bg-orange-500" },
  { value: "PROPOSAL_SENT", label: "Proposal Sent", color: "bg-indigo-500" },
  { value: "CLOSED_WON", label: "Closed Won", color: "bg-green-500" },
  { value: "CLOSED_LOST", label: "Closed Lost", color: "bg-red-500" },
];

export const BUSINESS_CATEGORIES = [
  { value: "restaurant", label: "Restaurants", placeType: "restaurant" },
  { value: "cafe", label: "Cafes", placeType: "cafe" },
  { value: "hotel", label: "Hotels", placeType: "lodging" },
  { value: "gym", label: "Gyms", placeType: "gym" },
  { value: "salon", label: "Salons", placeType: "beauty_salon" },
  { value: "clinic", label: "Clinics", placeType: "doctor" },
  { value: "real_estate", label: "Real Estate", placeType: "real_estate_agency" },
  { value: "car_dealer", label: "Car Dealers", placeType: "car_dealer" },
  { value: "retail", label: "Retail Stores", placeType: "store" },
] as const;

export const PLAN_LIMITS: Record<SubscriptionPlan, number> = {
  FREE: 100,
  PRO: 5000,
  AGENCY: Infinity,
};

export const PLAN_FEATURES = {
  FREE: {
    name: "Free",
    price: 0,
    leads: 100,
    features: ["100 leads/month", "Basic CRM", "Email outreach", "Lead scoring"],
  },
  PRO: {
    name: "Pro",
    price: 49,
    leads: 5000,
    features: [
      "5,000 leads/month",
      "AI personalization",
      "Website audits",
      "Campaign analytics",
      "Follow-up automation",
      "PDF proposals",
    ],
  },
  AGENCY: {
    name: "Agency",
    price: 149,
    leads: Infinity,
    features: [
      "Unlimited leads",
      "Team management",
      "Website demo generator",
      "Advanced analytics",
      "Priority support",
      "Custom categories",
      "White-label options",
    ],
  },
};

export interface DiscoverySearchParams {
  country: string;
  state?: string;
  city?: string;
  district?: string;
  area?: string;
  category: string;
  customCategory?: string;
}

export interface DiscoveredBusiness {
  businessName: string;
  address: string;
  googleRating?: number;
  reviewCount?: number;
  website?: string;
  phone?: string;
  category: string;
  latitude?: number;
  longitude?: number;
  googleMapsLink?: string;
  googlePlaceId?: string;
}

export interface DashboardStats {
  leadsFound: number;
  leadsContacted: number;
  repliesReceived: number;
  meetingsBooked: number;
  proposalsSent: number;
  dealsWon: number;
  revenueGenerated: number;
  conversionRate: number;
  replyRate: number;
}

export type LeadWithRelations = Lead & {
  audit?: WebsiteAudit | null;
  tags?: { tag: { id: string; name: string; color: string } }[];
  assignedTo?: { id: string; name: string | null; image: string | null } | null;
  _count?: { notes: number; activities: number };
};

export type CampaignWithStats = Campaign & {
  _count?: { leads: number };
};
