import type { DiscoveredBusiness, DiscoverySearchParams } from "@/types";
import { logger } from "@/lib/logger";
import { BUSINESS_CATEGORIES } from "@/types";

const PLACES_API = "https://maps.googleapis.com/maps/api/place";

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address?: string;
  geometry?: { location: { lat: number; lng: number } };
  rating?: number;
  user_ratings_total?: number;
  website?: string;
  formatted_phone_number?: string;
  types?: string[];
}

function buildLocationQuery(params: DiscoverySearchParams): string {
  const parts = [
    params.area,
    params.district,
    params.city,
    params.state,
    params.country,
  ].filter(Boolean);
  return parts.join(", ");
}

function getPlaceType(category: string): string {
  const found = BUSINESS_CATEGORIES.find((c) => c.value === category);
  return found?.placeType ?? category;
}

export async function searchBusinesses(
  params: DiscoverySearchParams
): Promise<DiscoveredBusiness[]> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    logger.warn("Google Maps API key not configured, returning mock data");
    return getMockBusinesses(params);
  }

  const location = buildLocationQuery(params);
  const placeType = params.customCategory ?? getPlaceType(params.category);
  const query = `${placeType} in ${location}`;

  try {
    const textSearchUrl = new URL(`${PLACES_API}/textsearch/json`);
    textSearchUrl.searchParams.set("query", query);
    textSearchUrl.searchParams.set("key", apiKey);

    const response = await fetch(textSearchUrl.toString());
    const data = await response.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      logger.error("Google Places API error", { status: data.status });
      throw new Error(`Places API error: ${data.status}`);
    }

    const results: PlaceResult[] = data.results ?? [];
    const businesses: DiscoveredBusiness[] = [];

    for (const place of results.slice(0, 20)) {
      const details = await getPlaceDetails(place.place_id, apiKey);
      businesses.push({
        businessName: place.name,
        address: place.formatted_address ?? details?.formatted_address ?? "",
        googleRating: place.rating,
        reviewCount: place.user_ratings_total,
        website: details?.website,
        phone: details?.formatted_phone_number,
        category: params.category,
        latitude: place.geometry?.location.lat,
        longitude: place.geometry?.location.lng,
        googleMapsLink: `https://www.google.com/maps/place/?q=place_id:${place.place_id}`,
        googlePlaceId: place.place_id,
      });
    }

    return businesses;
  } catch (error) {
    logger.error("Business search failed", { error });
    throw new Error("Failed to search businesses");
  }
}

async function getPlaceDetails(
  placeId: string,
  apiKey: string
): Promise<PlaceResult | null> {
  try {
    const url = new URL(`${PLACES_API}/details/json`);
    url.searchParams.set("place_id", placeId);
    url.searchParams.set("fields", "website,formatted_phone_number,formatted_address");
    url.searchParams.set("key", apiKey);

    const response = await fetch(url.toString());
    const data = await response.json();
    return data.result ?? null;
  } catch {
    return null;
  }
}

function getMockBusinesses(params: DiscoverySearchParams): DiscoveredBusiness[] {
  const city = params.city ?? "Downtown";
  const category = params.category;

  return Array.from({ length: 12 }, (_, i) => ({
    businessName: `${category.charAt(0).toUpperCase() + category.slice(1)} ${city} #${i + 1}`,
    address: `${100 + i * 10} Main St, ${city}, ${params.country}`,
    googleRating: 3.5 + Math.random() * 1.5,
    reviewCount: Math.floor(Math.random() * 500) + 10,
    website: i % 3 === 0 ? undefined : `https://example-${i}.com`,
    phone: `+1-555-${String(1000 + i).padStart(4, "0")}`,
    category,
    latitude: 40.7 + Math.random() * 0.1,
    longitude: -74.0 + Math.random() * 0.1,
    googleMapsLink: `https://maps.google.com/?q=${category}+${city}`,
    googlePlaceId: `mock_place_${i}`,
  }));
}
