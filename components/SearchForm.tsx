'use client';

import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { InputParams } from '@/lib/schema';
import { Diets, Vibes } from '@/lib/schema';
import { CITY_SUGGESTIONS } from '@/lib/cities';

export type SearchFormValues = InputParams;

export const DEFAULT_FORM: InputParams = {
  locationType: 'city',
  city: '',
  coordinates: undefined,
  days: 1,
  diet: [],
  vibes: [],
  distanceKm: 12,
};

type SearchFormProps = {
  defaultValues?: Partial<InputParams>;
  onSubmit: (values: InputParams) => void;
  loading?: boolean;
};

export default function SearchForm({ defaultValues, onSubmit, loading }: SearchFormProps) {
  const mergedDefaults = useMemo(
    () => ({
      ...DEFAULT_FORM,
      ...defaultValues,
      vibes: defaultValues?.vibes ?? DEFAULT_FORM.vibes,
      diet: defaultValues?.diet ?? [],
      city: defaultValues?.city ?? '',
      coordinates: defaultValues?.coordinates,
    }),
    [defaultValues]
  );

  const [form, setForm] = useState<InputParams>(mergedDefaults);
  const [formError, setFormError] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);

  useEffect(() => {
    setForm(mergedDefaults);
  }, [mergedDefaults]);

  const handleChange = <K extends keyof InputParams>(key: K, value: InputParams[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === 'city') {
      setFormError(null);
    }
  };

  const toggleVibe = (vibe: (typeof Vibes)[number]) => {
    setForm((prev) => {
      const set = new Set(prev.vibes);
      set.has(vibe) ? set.delete(vibe) : set.add(vibe);
      return { ...prev, vibes: Array.from(set) as InputParams['vibes'] };
    });
  };

  const toggleDiet = (diet: (typeof Diets)[number]) => {
    setForm((prev) => {
      const set = new Set(prev.diet ?? []);
      set.has(diet) ? set.delete(diet) : set.add(diet);
      return { ...prev, diet: Array.from(set) };
    });
  };

  const enableCityMode = () => {
    setForm((prev) => ({
      ...prev,
      locationType: 'city',
      coordinates: undefined,
    }));
    setGeoError(null);
    setFormError(null);
    setCityDropdownOpen(true);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }

    setIsDetecting(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsDetecting(false);
        setForm((prev) => ({
          ...prev,
          locationType: 'user',
          city: '',
          coordinates: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        }));
        setFormError(null);
      },
      (error) => {
        setIsDetecting(false);
        setGeoError(error.message || 'Unable to detect your location.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const cityMatches = useMemo(() => {
    if (form.locationType !== 'city') return [];
    const query = form.city.trim().toLowerCase();
    if (!query) return [];
    return CITY_SUGGESTIONS.filter((name) => name.toLowerCase().includes(query)).slice(0, 8);
  }, [form.city, form.locationType]);

  const handleCitySelect = (value: string) => {
    setForm((prev) => ({
      ...prev,
      city: value,
    }));
    setCityDropdownOpen(false);
    setFormError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.locationType === 'city' && !form.city.trim()) {
      setFormError('Please enter a city.');
      return;
    }

    if (form.locationType === 'user' && !form.coordinates) {
      setFormError('Please detect your location before planning.');
      return;
    }

    setFormError(null);
    const trimmedCity = form.city?.trim();
    onSubmit({
      ...form,
      city: trimmedCity ? trimmedCity : undefined,
      days: Number(form.days),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl rounded-3xl bg-white/90 p-6 shadow-xl shadow-black/5 backdrop-blur">
      <div className="grid gap-6">
        <div className="grid gap-3">
          <span className="text-sm font-semibold uppercase tracking-wide text-neutral-600">Location</span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={enableCityMode}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                form.locationType === 'city'
                  ? 'border-black bg-black text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
              }`}
            >
              Enter a city
            </button>
            <button
              type="button"
              onClick={handleDetectLocation}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                form.locationType === 'user'
                  ? 'border-black bg-black text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
              }`}
            >
              {isDetecting ? 'Detecting…' : 'Use my location'}
            </button>
          </div>

          {form.locationType === 'city' ? (
            <div className="relative">
              <input
                className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-base shadow-inner shadow-black/5 focus:border-black focus:outline-none"
                placeholder="Enter a city"
                value={form.city}
                onChange={(event) => {
                  handleChange('city', event.target.value);
                  setCityDropdownOpen(true);
                }}
                onFocus={() => setCityDropdownOpen(true)}
                onBlur={() => setTimeout(() => setCityDropdownOpen(false), 120)}
                required
              />
              {cityDropdownOpen && cityMatches.length > 0 && (
                <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-2xl border border-neutral-200 bg-white py-2 text-sm shadow-lg shadow-black/10">
                  {cityMatches.map((option) => (
                    <li key={option}>
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center px-4 py-2 text-left text-neutral-700 hover:bg-neutral-100"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          handleCitySelect(option);
                        }}
                      >
                        {option}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
              {form.coordinates
                ? `Using your location (lat ${form.coordinates.lat.toFixed(4)}, lng ${form.coordinates.lng.toFixed(4)})`
                : 'Tap “Use my location” to share your current position'}
            </div>
          )}

          {geoError && <p className="text-sm text-red-600">{geoError}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Days">
            <input
              type="number"
              min={1}
              max={5}
              value={form.days}
              onChange={(event) => handleChange('days', Number(event.target.value))}
              required
              className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-base focus:border-black focus:outline-none"
            />
          </Field>
        </div>

        <Field label="Vibes (optional)">
          <div className="flex flex-wrap gap-2">
            {Vibes.map((vibe) => {
              const active = form.vibes.includes(vibe);
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => toggleVibe(vibe)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Dietary preferences (optional)">
          <div className="flex flex-wrap gap-2">
            {Diets.map((diet) => {
              const active = form.diet?.includes(diet);
              return (
                <button
                  key={diet}
                  type="button"
                  onClick={() => toggleDiet(diet)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                  }`}
                >
                  {diet}
                </button>
              );
            })}
          </div>
        </Field>

        {formError && <p className="text-sm text-red-600">{formError}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex items-center justify-center rounded-2xl bg-black px-6 py-3 text-base font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Planning…' : 'Plan my food day'}
        </button>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  children: React.ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold uppercase tracking-wide text-neutral-600">{label}</span>
      {children}
    </label>
  );
}
