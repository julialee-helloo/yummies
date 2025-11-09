import OpenAI from "openai";
import { reRankPrompt } from "./prompts";
import type { SlotType } from "./schema";
import type { EnrichedCandidate } from "./googlePlaces";

const MODEL = "gpt-4o-mini";

let client: OpenAI | null = null;

const getClient = () => {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY missing");
    }
    client = new OpenAI({ apiKey });
  }
  return client;
};

type PickCandidateArgs = {
  slot: SlotType;
  candidates: EnrichedCandidate[];
  vibes: string[];
  spendHint: string;
  diet?: string[];
};

export type RankedPick = {
  choice: EnrichedCandidate;
  whySpecial: string;
  mustOrder: string[];
};

export async function pickCandidate({
  slot,
  candidates,
  vibes,
  spendHint,
  diet,
}: PickCandidateArgs): Promise<RankedPick> {
  if (!candidates.length) {
    throw new Error(`No candidates available for slot ${slot}`);
  }

  const prompt =
    reRankPrompt(slot, vibes, spendHint, diet) +
    "\nCANDIDATES:\n" +
    JSON.stringify(
      candidates.map((c) => ({
        name: c.name,
        rating: c.rating,
        reviews: c.userRatingsTotal,
        price: c.priceLevel,
        neighborhood: c.neighborhood,
        types: c.types?.slice(0, 5),
        location: `${c.lat},${c.lng}`,
      })),
      null,
      2
    );

  try {
    const response = await getClient().chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.4,
    });

    const content = response.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty response from OpenAI");

    const parsed = JSON.parse(content);
    const index = Number(parsed.choiceIndex ?? 0);
    const safeIndex = Math.min(Math.max(index, 0), candidates.length - 1);

    return {
      choice: candidates[safeIndex],
      whySpecial: String(parsed.whySpecial || ""),
      mustOrder: Array.isArray(parsed.mustOrder)
        ? parsed.mustOrder.map((item: unknown) => String(item))
        : [],
    };
  } catch (error) {
    console.error(`[ranker] Falling back to first candidate for ${slot}`, error);
    return {
      choice: candidates[0],
      whySpecial: candidates[0].neighborhood
        ? `Local favorite in ${candidates[0].neighborhood}`
        : "Local favorite",
      mustOrder: [],
    };
  }
}
