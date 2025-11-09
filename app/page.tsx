'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import DayTimeline from '@/components/DayTimeline';
import SearchForm, { DEFAULT_FORM } from '@/components/SearchForm';
import type { InputParams, Itinerary } from '@/lib/schema';
import { Diets, InputSchema, Vibes } from '@/lib/schema';

const DELIMITER = ',';

const serializeInput = (values: InputParams) => {
  const params = new URLSearchParams();
  params.set('locationType', values.locationType);
  if (values.locationType === 'city' && values.city) {
    params.set('city', values.city);
  }
  if (values.locationType === 'user' && values.coordinates) {
    params.set('lat', String(values.coordinates.lat));
    params.set('lng', String(values.coordinates.lng));
  }
  params.set('days', String(values.days));
  params.set('distanceKm', String(values.distanceKm));
  if (values.vibes.length) params.set('vibes', values.vibes.join(DELIMITER));
  if (values.diet?.length) params.set('diet', values.diet.join(DELIMITER));
  return params.toString();
};

const parseList = (value: string | null, allowed: readonly string[]) => {
  if (!value) return [] as string[];
  return value
    .split(DELIMITER)
    .map((item) => item.trim())
    .filter((item) => allowed.includes(item));
};

const parseSearchInput = (params: URLSearchParams): InputParams | null => {
  if (!params.size) return null;

  const base = {
    ...DEFAULT_FORM,
    locationType: (params.get('locationType') as InputParams['locationType']) ?? DEFAULT_FORM.locationType,
    city: params.get('city') ?? DEFAULT_FORM.city,
    coordinates:
      params.get('lat') && params.get('lng')
        ? { lat: Number(params.get('lat')), lng: Number(params.get('lng')) }
        : DEFAULT_FORM.coordinates,
    days: Number(params.get('days') ?? DEFAULT_FORM.days),
    distanceKm: Number(params.get('distanceKm') ?? DEFAULT_FORM.distanceKm),
    vibes: parseList(params.get('vibes'), Vibes),
    diet: parseList(params.get('diet'), Diets),
  };

  const parsed = InputSchema.safeParse(base);
  return parsed.success ? parsed.data : null;
};

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bootstrapped, setBootstrapped] = useState(false);

  const initialFromQuery = useMemo(() => parseSearchInput(searchParams), [searchParams]);

  const handleSearch = useCallback(
    async (values: InputParams, options?: { skipUrlUpdate?: boolean }) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/itinerary', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(values),
        });

        const data = (await response.json()) as Itinerary;
        if (!response.ok) {
          throw new Error((data as any)?.error || 'Failed to build itinerary');
        }

        setItinerary(data);
        const query = serializeInput(values);

        if (!options?.skipUrlUpdate) {
          router.replace(query ? `?${query}` : '?', { scroll: false });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Something went wrong';
        setError(message);
        setItinerary(null);
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (!bootstrapped && initialFromQuery) {
      setBootstrapped(true);
      handleSearch(initialFromQuery, { skipUrlUpdate: true });
    } else if (!bootstrapped) {
      setBootstrapped(true);
    }
  }, [bootstrapped, handleSearch, initialFromQuery]);

  const defaultValues = initialFromQuery ?? DEFAULT_FORM;

  return (
    <main className="min-h-screen bg-neutral-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-10">
        <header className="grid gap-4 text-center sm:gap-6 sm:text-left">
          <h1 className="text-4xl font-bold text-neutral-900 sm:text-5xl">FoodDay</h1>
          <p className="text-base text-neutral-600 sm:text-lg">
            Generate an all-day food itinerary tuned to your vibe. Powered by Google Places with a light
            LLM re-rank.
          </p>
        </header>

        <SearchForm defaultValues={defaultValues} onSubmit={handleSearch} loading={loading} />

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !itinerary && (
          <div className="grid gap-4">
            <PlaceholderRow />
          </div>
        )}

        {itinerary?.days?.length ? (
          <section className="grid gap-10">
            {itinerary.days.map((day) => (
              <DayTimeline key={day.day} day={day} />
            ))}
          </section>
        ) : null}
      </div>
    </main>
  );
}

function PlaceholderRow() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 2 }).map((_, index) => (
        <div
          key={index}
          className="h-72 animate-pulse rounded-3xl bg-gradient-to-br from-neutral-200/70 to-neutral-200/40"
        />
      ))}
    </div>
  );
}
