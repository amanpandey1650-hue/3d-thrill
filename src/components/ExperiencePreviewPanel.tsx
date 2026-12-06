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
  onOpenDetail?: (adventure: Adventure) => void;
  onClose: () => void;
}

export function ExperiencePreviewPanel({
  hub,
  hubAdventures,
  isSaved,
  onToggleSave,
  onOpenDiorama,
  onBookNow,
  onOpenDetail,
  onClose,
}: ExperiencePreviewPanelProps) {
  if (!hub) return null;

  const hubHeading = hub.name === hub.state ? hub.name : `${hub.name}, ${hub.state}`;

  return (
    <aside
      aria-label={`${hub.name} experience preview`}
      className="flex max-h-full w-full flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[rgba(24,36,44,0.92)] shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:w-[375px]"
    >
      {/* Hub Header */}
      <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] bg-[#131E26] p-4 sm:p-5">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2DD4BF]" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#2DD4BF]">
              {hub.code} · {hub.elevation}
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
            {hubHeading}
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">{hub.tagline}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${hub.name} preview`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#202F3A] text-[#94A3B8] transition hover:bg-[#273946] hover:text-[#F8FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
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
              onClick={() => onOpenDetail?.(adv)}
              className={`overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131E26] transition-all duration-200 hover:border-[#2DD4BF]/40 hover:bg-[#18242C] ${
                onOpenDetail ? 'cursor-pointer' : ''
              }`}
            >
              {/* Clean Matching Photo Header */}
              <div className="relative h-32 w-full overflow-hidden bg-[#18242C]">
                <SafeAdventureImage
                  src={adv.imageUrl}
                  alt={adv.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-2.5 top-2.5 rounded-full border border-white/[0.14] bg-[rgba(15,24,30,0.82)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#F8FAFC] shadow-sm backdrop-blur-sm">
                  {adv.category} · {adv.bestSeason}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(adv.id);
                  }}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove ${adv.title} from Bucket List` : `Save ${adv.title}`}
                  className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
                    saved
                      ? 'bg-[#3572EF] text-white'
                      : 'border border-white/[0.14] bg-[rgba(15,24,30,0.82)] text-[#F8FAFC] backdrop-blur-sm hover:bg-[#202F3A]'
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
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">{adv.title}</h3>

                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
                  <MapPin className="h-3 w-3 text-[#2DD4BF]" aria-hidden="true" />
                  {adv.location}
                </p>

                <ul className="mt-2.5 space-y-1 text-xs text-[#94A3B8]">
                  {adv.highlights.slice(0, 2).map((h) => (
                    <li key={h} className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-1.5 font-medium text-[#2DD4BF]">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="leading-snug">{adv.safetyNotes[0]}</span>
                  </li>
                </ul>

                <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5">
                  <div>
                    <span className="font-display text-lg font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                      {formatINR(adv.priceInr)}
                    </span>
                    <span className="ml-1.5 inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#F59E0B]">
                      <Flame className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                      {adv.thrillRating}/5
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDiorama(adv);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/[0.12] bg-[#202F3A] px-2.5 py-1 text-xs font-semibold text-[#F8FAFC] hover:bg-[#273946]"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      3D Scene
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookNow(adv);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#3572EF] px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-[#2563EB]"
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
      <div className="border-t border-white/[0.08] bg-[#131E26] px-4 py-2.5 font-mono text-[11px] font-medium text-[#94A3B8]">
        GPS {hub.coordinates.lat.toFixed(4)}° N · {hub.coordinates.lng.toFixed(4)}° E
      </div>
    </aside>
  );
}
