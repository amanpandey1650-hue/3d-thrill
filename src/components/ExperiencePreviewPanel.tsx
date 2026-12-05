import {
  Bookmark,
  Compass,
  Flame,
  MapPin,
  ShieldCheck,
  Ticket,
  X,
} from 'lucide-react';
import { Adventure, HubLocation, formatINR } from '../data/adventures';
import { SafeAdventureImage } from './SafeAdventureImage';

interface ExperiencePreviewPanelProps {
  hub: HubLocation | null;
  hubAdventures: Adventure[];
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
  onOpenDiorama: (adventure: Adventure) => void;
  onBookNow: (adventure: Adventure) => void;
  onClose: () => void;
}

export function ExperiencePreviewPanel({
  hub,
  hubAdventures,
  isSaved,
  onToggleSave,
  onOpenDiorama,
  onBookNow,
  onClose,
}: ExperiencePreviewPanelProps) {
  if (!hub) return null;

  return (
    <aside
      aria-label={`${hub.name} experience preview`}
      className="flex max-h-full w-full flex-col overflow-hidden rounded-3xl border border-white/85 bg-white/88 shadow-[0_24px_60px_rgba(15,23,42,0.14)] ring-1 ring-black/[0.04] backdrop-blur-xl lg:w-[375px]"
    >
      {/* Hub Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#E7E2D8] p-4 sm:p-5">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#0F766E]" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
              {hub.code} · {hub.elevation}
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#111827]">
            {hub.name}, {hub.state}
          </h2>
          <p className="mt-0.5 text-xs text-[#475569]">{hub.tagline}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${hub.name} preview`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2DDD3] bg-[#FAF8F4] text-[#475569] transition hover:bg-slate-100 hover:text-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Adventures at Selected Hub */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5">
        {hubAdventures.map((adv) => {
          const saved = isSaved(adv.id);
          return (
            <div
              key={adv.id}
              className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-[#FAF8F4]/85 transition-all duration-200 hover:border-[#D6CFC2] hover:bg-white hover:shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
            >
              {/* Clean Matching Photo Header */}
              <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                <SafeAdventureImage
                  src={adv.imageUrl}
                  alt={adv.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#111827] shadow-sm backdrop-blur-sm">
                  {adv.category} · {adv.bestSeason}
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSave(adv.id)}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${adv.title} from Bucket List` : `Save ${adv.title}`}
                  className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
                    saved
                      ? 'bg-[#111827] text-white'
                      : 'bg-white/95 text-[#475569] hover:text-[#111827]'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={saved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="p-3.5">
                <h3 className="font-display text-base font-bold text-[#111827]">{adv.title}</h3>

                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#475569]">
                  <MapPin className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                  {adv.location}
                </p>

                <ul className="mt-2.5 space-y-1 text-xs text-[#475569]">
                  {adv.highlights.slice(0, 2).map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                  <li className="flex items-center gap-1.5 font-medium text-[#0F766E]">
                    <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{adv.safetyNotes[0]}</span>
                  </li>
                </ul>

                <div className="mt-3 flex items-center justify-between border-t border-[#E7E2D8] pt-2.5">
                  <div>
                    <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[#111827]">
                      {formatINR(adv.priceInr)}
                    </span>
                    <span className="ml-1.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#B45309]">
                      <Flame className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                      {adv.thrillRating}/5
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenDiorama(adv)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      3D Scene
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookNow(adv)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#111827] px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-[#1F2937]"
                    >
                      <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                      Book
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Coordinates Footer */}
      <div className="border-t border-[#E7E2D8] bg-[#FAF8F4] px-4 py-2.5 font-mono text-[11px] font-medium text-[#64748B]">
        GPS {hub.coordinates.lat.toFixed(4)}° N · {hub.coordinates.lng.toFixed(4)}° E
      </div>
    </aside>
  );
}
