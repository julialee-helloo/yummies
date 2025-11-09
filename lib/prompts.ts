export const reRankPrompt = (
  slot: string,
  vibes: string[],
  spendHint: string,
  diet: string[] | undefined
) => `You are curating a city's food itinerary for travelers who care about local, distinctive eats.
Select ONE place for the slot: ${slot}.
Vibes: ${vibes.join(", ")}
Spend guidance: ${spendHint}
Diet: ${diet?.join(", ") || "none"}
Rules: 1) Prefer city-identity or cult status; 2) avoid chains; 3) enforce diet; 4) ensure variety across the day.
Return JSON only: {"choiceIndex": number, "whySpecial": "<=20 words", "mustOrder": ["..."]}`;
