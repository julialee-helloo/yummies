import { z } from "zod";

export const Vibes = [
  "instagram-worthy",
  "trendy",
  "hole-in-the-wall",
  "local",
  "fancy",
] as const;

export const Diets = [
  "vegetarian",
  "vegan",
  "pescetarian",
  "halal",
  "gluten-free",
] as const;

export const SlotType = z.enum([
  "breakfast",
  "lunch",
  "snack",
  "coffee",
  "dinner",
]);

export type SlotType = z.infer<typeof SlotType>;

export const LocationType = z.enum(["city", "user"]);

export const CoordinatesSchema = z.object({
  lat: z.number(),
  lng: z.number(),
});

const BaseInputSchema = z.object({
  locationType: LocationType,
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .optional(),
  coordinates: CoordinatesSchema.optional(),
  days: z.number().int().min(1).max(5),
  diet: z
    .array(z.enum(Diets))
    .max(Diets.length)
    .default([]),
  vibes: z.array(z.enum(Vibes)).max(Vibes.length).default([]),
  distanceKm: z.number().min(2).max(25).default(12),
});

export const InputSchema = BaseInputSchema.superRefine((value, ctx) => {
  if (value.locationType === "city") {
    if (!value.city || value.city.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["city"],
        message: "City is required when choosing a city.",
      });
    }
  } else if (value.locationType === "user") {
    if (!value.coordinates) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["coordinates"],
        message: "Coordinates are required when using your location.",
      });
    }
  }
});

export type InputParams = z.infer<typeof InputSchema>;

export const Place = z.object({
  placeId: z.string(),
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
  rating: z.number().optional(),
  userRatingsTotal: z.number().optional(),
  priceLevel: z.number().optional(),
  address: z.string().optional(),
  neighborhood: z.string().optional(),
  photoRef: z.string().optional(),
  photoUrl: z.string().optional(),
  url: z.string().optional(),
  types: z.array(z.string()).optional(),
});

export type Place = z.infer<typeof Place>;

export const Stop = z.object({
  type: SlotType,
  place: Place,
  whySpecial: z.string(),
  mustOrder: z.array(z.string()).optional(),
  walkMinsFromPrev: z.number().nullable(),
  transitionNote: z.string().optional(),
});

export type Stop = z.infer<typeof Stop>;

export const DayPlan = z.object({
  day: z.number().int().min(1),
  stops: z.array(Stop),
});

export type DayPlan = z.infer<typeof DayPlan>;

export const Itinerary = z.object({
  query: InputSchema,
  days: z.array(DayPlan),
});

export type Itinerary = z.infer<typeof Itinerary>;

export const Slots: SlotType[] = [
  "breakfast",
  "lunch",
  "snack",
  "coffee",
  "dinner",
];
