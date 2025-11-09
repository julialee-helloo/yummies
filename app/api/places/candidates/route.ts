import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { SlotType, Vibes } from "@/lib/schema";
import { geocodeCity, candidatesForSlot } from "@/lib/googlePlaces";
import { mockCandidatesForSlot } from "@/lib/mocks/mockItinerary";

const RequestSchema = z
  .object({
    locationType: z.enum(["city", "user"]),
    city: z
      .string()
      .trim()
      .min(2)
      .optional(),
    coordinates: z
      .object({
        lat: z.number(),
        lng: z.number(),
      })
      .optional(),
    slot: SlotType,
    distanceKm: z.number().min(2).max(25).default(12).optional(),
    vibes: z
      .array(z.enum(Vibes))
      .max(Vibes.length)
      .default([]),
  })
  .superRefine((value, ctx) => {
    if (value.locationType === "city" && !value.city) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["city"],
        message: "City is required when using city mode.",
      });
    }

    if (value.locationType === "user" && !value.coordinates) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coordinates"],
        message: "Coordinates are required when using current location.",
      });
    }
  });

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const input = RequestSchema.parse(json);

    if (process.env.FOODDAY_USE_MOCKS === "true") {
      return NextResponse.json({ candidates: mockCandidatesForSlot(input.slot) });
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
    const distance = input.distanceKm ?? 12;
    const candidates = await candidatesForSlot(center, distance, input.slot, pricePreference, mapsKey, 24);

    return NextResponse.json({ candidates });
  } catch (error) {
    console.error("[api/places/candidates]", error);
    const message = error instanceof Error ? error.message : "Failed to fetch candidates";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
