import axios from "axios";
import type { SlotType } from "./schema";
import type { LatLng } from "./geo";

const API_BASE = "https://maps.googleapis.com/maps/api";

const http = axios.create({
  baseURL: API_BASE,
  timeout: 10_000,
});

export async function geocodeCity(city: string, key: string): Promise<LatLng> {
  if (!key) throw new Error("Google Maps API key missing");

  const { data } = await http.get("/geocode/json", {
    params: {
      address: city,
      key,
    },
  });

  const loc = data?.results?.[0]?.geometry?.location;
  if (!loc) {
    const status = data?.status || "UNKNOWN_ERROR";
    throw new Error(`City not found (status: ${status})`);
  }

  return { lat: loc.lat, lng: loc.lng };
}

const SLOT_QUERIES: Record<SlotType, string[]> = {
  breakfast: ["breakfast", "bakery", "brunch", "cafe"],
  lunch: ["lunch", "restaurant"],
  snack: ["dessert", "pastry", "bakery", "street food", "ice cream"],
  coffee: ["coffee shop", "cafe"],
  dinner: ["dinner", "restaurant", "izakaya", "osteria", "trattoria"],
};

const CHAIN_BLOCKLIST = /mcdonald|starbucks|kfc|subway|burger king|dunkin|7-eleven|domino/i;

export async function textSearch(
  center: LatLng,
  radiusMeters: number,
  query: string,
  key: string
) {
  const { data } = await http.get("/place/textsearch/json", {
    params: {
      query,
      location: `${center.lat},${center.lng}`,
      radius: radiusMeters,
      key,
    },
  });

  if (data?.error_message) {
    throw new Error(`Text search failed: ${data.error_message}`);
  }

  return data?.results ?? [];
}

export function photoUrl(photoRef: string, maxWidth: number, key: string) {
  return `${API_BASE}/place/photo?maxwidth=${maxWidth}&photo_reference=${photoRef}&key=${key}`;
}

export type RawCandidate = {
  place_id: string;
  name: string;
  geometry: { location: { lat: number; lng: number } };
  rating?: number;
  user_ratings_total?: number;
  price_level?: number;
  formatted_address?: string;
  plus_code?: { compound_code?: string };
  photos?: { photo_reference: string }[];
  url?: string;
  website?: string;
  types?: string[];
  business_status?: string;
};

export type EnrichedCandidate = {
  placeId: string;
  name: string;
  lat: number;
  lng: number;
  rating?: number;
  userRatingsTotal?: number;
  priceLevel?: number;
  address?: string;
  neighborhood?: string;
  photoRef?: string;
  photoUrl?: string;
  url?: string;
  types?: string[];
};

type PricePreference = "$" | "$$" | "$$$";

export async function candidatesForSlot(
  center: LatLng,
  distanceKm: number,
  slot: SlotType,
  budget: PricePreference | undefined,
  key: string,
  limit = 12
): Promise<EnrichedCandidate[]> {
  if (!key) throw new Error("Google Maps API key missing");

  const radius = Math.round(Math.min(distanceKm, 50) * 1000);
  const queries = SLOT_QUERIES[slot] ?? [slot];
  const results: RawCandidate[] = [];

  for (const base of queries) {
    try {
      const data = await textSearch(center, radius, base, key);
      results.push(...(data as RawCandidate[]));
    } catch (err) {
      console.error(`[places] textSearch failed for ${slot}:${base}`, err);
    }
  }

  const seen = new Set<string>();
  const filtered = results
    .filter((item) => {
      if (!item?.place_id || seen.has(item.place_id)) return false;
      seen.add(item.place_id);
      return true;
    })
    .filter((item) => item.business_status !== "CLOSED_TEMPORARILY")
    .filter((item) => !CHAIN_BLOCKLIST.test(item.name ?? ""))
    .filter((item) => {
      const rating = item.rating ?? 0;
      const reviewCount = item.user_ratings_total ?? 0;
      return rating >= 4.3 && reviewCount >= 100;
    })
    .filter((item) => {
      if (!budget) return true;
      const level = item.price_level ?? null;
      if (level == null) return true;
      if (budget === "$") return level <= 1;
      if (budget === "$$") return level <= 2;
      return level <= 4;
    })
    .slice(0, limit);

  return filtered.map((item) => ({
    placeId: item.place_id,
    name: item.name,
    lat: item.geometry.location.lat,
    lng: item.geometry.location.lng,
    rating: item.rating,
    userRatingsTotal: item.user_ratings_total,
    priceLevel: item.price_level,
    address: item.formatted_address,
    neighborhood: (item.plus_code?.compound_code || "")
      .split(" ")
      .slice(1)
      .join(" ")
      .trim() || undefined,
    photoRef: item.photos?.[0]?.photo_reference,
    photoUrl:
      item.photos?.[0]?.photo_reference &&
      photoUrl(item.photos[0].photo_reference, 1200, key),
    url: item.website || item.url,
    types: item.types,
  }));
}
