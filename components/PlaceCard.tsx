import type { Stop } from '@/lib/schema';
import SwapButton from './SwapButton';

type PlaceCardProps = {
  stop: Stop;
  onSwap?: () => void;
};

export default function PlaceCard({ stop, onSwap }: PlaceCardProps) {
  const place = stop.place;
  return (
    <article className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-black/5">
      {place.photoUrl && (
        <img
          src={place.photoUrl}
          alt={place.name}
          className="h-48 w-full object-cover"
          loading="lazy"
        />
      )}
      <div className="grid gap-3 p-5">
        <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-neutral-500">
          <span>{stop.type}</span>
          {typeof stop.walkMinsFromPrev === 'number' && (
            <span>{stop.walkMinsFromPrev} min walk</span>
          )}
        </div>
        <div className="text-2xl font-semibold text-neutral-900">{place.name}</div>
        <p className="text-sm text-neutral-600">{stop.whySpecial || 'Local favorite worth the detour.'}</p>
        {stop.mustOrder?.length ? (
          <p className="text-sm text-neutral-700">
            <span className="font-semibold text-neutral-900">Must-order:</span> {stop.mustOrder.join(', ')}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 text-xs">
          {place.neighborhood && (
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">{place.neighborhood}</span>
          )}
          {place.priceLevel != null && place.priceLevel > 0 && (
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">{'$'.repeat(place.priceLevel)}</span>
          )}
          {place.rating && (
            <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-700">⭐ {place.rating.toFixed(1)}</span>
          )}
        </div>
        {stop.transitionNote && (
          <div className="rounded-2xl bg-amber-50 px-4 py-2 text-xs text-amber-700">{stop.transitionNote}</div>
        )}
        <div className="flex flex-wrap gap-3 pt-1">
          {onSwap && <SwapButton onClick={onSwap} />}
          {place.url && (
            <a
              href={place.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-900"
            >
              Website
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
