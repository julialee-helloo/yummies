import { NextRequest, NextResponse } from "next/server";
import { InputSchema, Slots } from "@/lib/schema";
import { geocodeCity, candidatesForSlot } from "@/lib/googlePlaces";
import { pickCandidate } from "@/lib/ranker";
import { estimateWalkMins } from "@/lib/geo";
import { createMockItinerary } from "@/lib/mocks/mockItinerary";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const input = InputSchema.parse(payload);

    if (process.env.FOODDAY_USE_MOCKS === "true") {
      return NextResponse.json(createMockItinerary(input));
    }

    const mapsKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!mapsKey) {
      throw new Error("GOOGLE_MAPS_API_KEY not configured");
    }

    const center =
      input.locationType === "city"
        ? await geocodeCity(input.city!, mapsKey)
        : input.coordinates!;

    const fancy = input.vibes.includes("fancy");
    const pricePreference = fancy ? "$$$" : undefined;
    const spendHint = fancy
      ? "Lean into splurge-worthy picks that still feel iconic."
      : "Prioritize beloved crowd favorites that balance accessibility and popularity.";

    const days = [] as Array<{ day: number; stops: any[] }>;

    for (let d = 1; d <= input.days; d += 1) {
      const stops: any[] = [];
      let previous: { lat: number; lng: number } | null = null;

      for (const slot of Slots) {
        const candidates = await candidatesForSlot(center, input.distanceKm, slot, pricePreference, mapsKey);

        if (!candidates.length) {
          throw new Error(`No candidates found for ${slot}`);
        }

        const ranked = await pickCandidate({
          slot,
          candidates,
          vibes: input.vibes,
          spendHint,
          diet: input.diet,
        });

        const { choice } = ranked;
        const walk = previous
          ? estimateWalkMins(previous.lat, previous.lng, choice.lat, choice.lng)
          : null;

        stops.push({
          type: slot,
          place: choice,
          whySpecial: ranked.whySpecial,
          mustOrder: ranked.mustOrder,
          walkMinsFromPrev: walk,
          transitionNote:
            walk && walk > 30
              ? "Consider transit between these stops."
              : walk && walk > 12
              ? "Scenic walk between stops."
              : undefined,
        });

        previous = choice;
      }

      days.push({ day: d, stops });
    }

    return NextResponse.json({ query: input, days });
  } catch (error) {
    console.error("[api/itinerary]", error);
    const message = error instanceof Error ? error.message : "Failed to build itinerary";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
