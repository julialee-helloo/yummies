import { Slots, type InputParams, type Itinerary, type Place, type SlotType } from '@/lib/schema';

const SAMPLE_PLACES: Record<SlotType, Place> = {
  breakfast: {
    placeId: 'mock-breakfast-1',
    name: 'Sunrise Cafe',
    lat: 0,
    lng: 0,
    neighborhood: 'Downtown',
    rating: 4.7,
    userRatingsTotal: 420,
    priceLevel: 2,
    photoUrl: undefined,
  },
  lunch: {
    placeId: 'mock-lunch-1',
    name: 'Midday Noodles',
    lat: 0,
    lng: 0.002,
    neighborhood: 'City Center',
    rating: 4.6,
    userRatingsTotal: 510,
    priceLevel: 2,
    photoUrl: undefined,
  },
  snack: {
    placeId: 'mock-snack-1',
    name: 'Sweet Pause',
    lat: 0.001,
    lng: 0.003,
    neighborhood: 'Art District',
    rating: 4.8,
    userRatingsTotal: 380,
    priceLevel: 1,
    photoUrl: undefined,
  },
  coffee: {
    placeId: 'mock-coffee-1',
    name: 'Corner Roasters',
    lat: 0.002,
    lng: 0.004,
    neighborhood: 'Gallery Row',
    rating: 4.5,
    userRatingsTotal: 610,
    priceLevel: 2,
    photoUrl: undefined,
  },
  dinner: {
    placeId: 'mock-dinner-1',
    name: 'Evening Hearth',
    lat: 0.002,
    lng: 0.006,
    neighborhood: 'Riverfront',
    rating: 4.9,
    userRatingsTotal: 720,
    priceLevel: 3,
    photoUrl: undefined,
  },
};

export const createMockItinerary = (input: InputParams): Itinerary => {
  const days = Array.from({ length: input.days }).map((_, index) => ({
    day: index + 1,
    stops: Slots.map((slot, slotIndex) => ({
      type: slot,
      place: SAMPLE_PLACES[slot],
      whySpecial: `${SAMPLE_PLACES[slot].name} is beloved by locals for its ${slot}.`,
      mustOrder: slotIndex % 2 === 0 ? ['Chef pick'] : undefined,
      walkMinsFromPrev: slotIndex === 0 ? null : 8 + slotIndex * 3,
      transitionNote: slotIndex > 0 ? 'Easy walk between stops.' : undefined,
    })),
  }));

  return {
    query: input,
    days,
  };
};

export const mockCandidatesForSlot = (slot: SlotType) => {
  const base = SAMPLE_PLACES[slot];
  return Array.from({ length: 5 }).map((_, index) => ({
    ...base,
    placeId: `${base.placeId}-${index}`,
    name: `${base.name} ${index + 1}`,
  }));
};
