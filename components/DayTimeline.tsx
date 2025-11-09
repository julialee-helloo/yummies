import type { DayPlan, SlotType } from '@/lib/schema';
import PlaceCard from './PlaceCard';

type DayTimelineProps = {
  day: DayPlan;
  onSwap?: (slot: SlotType, index: number) => void;
};

export default function DayTimeline({ day, onSwap }: DayTimelineProps) {
  return (
    <section className="grid gap-6">
      <header className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-neutral-900">Day {day.day}</h2>
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        {day.stops.map((stop, index) => (
          <PlaceCard
            key={`${day.day}-${stop.type}-${index}`}
            stop={stop}
            onSwap={onSwap ? () => onSwap(stop.type, index) : undefined}
          />
        ))}
      </div>
    </section>
  );
}
