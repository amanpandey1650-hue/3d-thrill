import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Bookmark, Compass, MapPin, Star } from 'lucide-react';
import {
  ADVENTURES,
  ADVENTURE_HUBS,
  Adventure,
  HubLocation,
  formatINR,
} from '../data/adventures';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

export interface CinematicHeroProps {
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  isSaved: (adventureId: string) => boolean;
  onToggleSave: (adventureId: string) => void;
  onOpenDetail: (adventure: Adventure) => void;
  onPreview3D: (adventure: Adventure) => void;
}

interface HeroDestinationSlide {
  hub: HubLocation;
  adventure: Adventure;
  displayTitle: string;
}

const HUB_DISPLAY_TITLES: Record<string, string> = {
  rishikesh: 'RISHIKESH',
  'bir-billing': 'BIR BILLING',
  havelock: 'HAVELOCK',
  ladakh: 'LADAKH',
  goa: 'GOA',
  kolad: 'KOLAD',
  meghalaya: 'MEGHALAYA',
  gulmarg: 'GULMARG',
};

const FEATURED_ADVENTURE_BY_HUB: Record<string, string> = {
  rishikesh: 'rishikesh-bungee-83m',
  'bir-billing': 'bir-billing-paragliding',
  havelock: 'havelock-scuba-diving',
  ladakh: 'ladakh-chadar-trek',
  goa: 'goa-flyboard-bungee',
  kolad: 'kolad-kundalika-rafting',
  meghalaya: 'meghalaya-dawki-caving',
  gulmarg: 'gulmarg-gondola-skiing',
};

export function CinematicHero({
  activeIndex: controlledActiveIndex,
  onActiveIndexChange,
  isSaved,
  onToggleSave,
  onOpenDetail,
  onPreview3D,
}: CinematicHeroProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [internalActiveIndex, setInternalActiveIndex] = useState<number>(0);
  const activeIndex = controlledActiveIndex ?? internalActiveIndex;

  const updateActiveIndex = (updater: number | ((prev: number) => number)) => {
    const nextIndex =
      typeof updater === 'function' ? updater(activeIndex) : updater;
    if (onActiveIndexChange) {
      onActiveIndexChange(nextIndex);
    }
    setInternalActiveIndex(nextIndex);
  };

  const slides: HeroDestinationSlide[] = useMemo(() => {
    const advById = new Map(ADVENTURES.map((a) => [a.id, a]));
    return ADVENTURE_HUBS.map((hub) => {
      const featuredId = FEATURED_ADVENTURE_BY_HUB[hub.id];
      const adventure =
        (featuredId ? advById.get(featuredId) : undefined) ??
        ADVENTURES.find((a) => a.hubId === hub.id) ??
        ADVENTURES[0];
      return {
        hub,
        adventure,
        displayTitle: HUB_DISPLAY_TITLES[hub.id] ?? hub.name.toUpperCase(),
      };
    });
  }, []);

  const totalSlides = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];

  const handlePrev = () => {
    updateActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    updateActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleExploreActiveAdventure = () => {
    const matchedAdventure =
      ADVENTURES.find((item) => item.id === activeSlide.adventure.id) ??
      activeSlide.adventure;
    onOpenDetail(matchedAdventure);
  };

  // Ordered visible portrait cards starting from activeIndex (leftmost active + next 3 upcoming)
  const visibleCards = useMemo(() => {
    return [0, 1, 2, 3].map((offset) => {
      const slideIdx = (activeIndex + offset) % totalSlides;
      return {
        offset,
        slideIdx,
        slide: slides[slideIdx],
      };
    });
  }, [activeIndex, slides, totalSlides]);

  const formattedIndex = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');

  return (
    <section
      id="home"
      aria-label="Featured Indian expedition destinations"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#0F181E] pb-16 pt-24 text-[#F8FAFC]"
    >
      {/* Full-Bleed Cross-Fading Local Photography Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={activeSlide.adventure.id}
            src={activeSlide.adventure.imageUrl}
            alt={activeSlide.adventure.imageAlt}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.25 : 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Multi-Directional Dark Slate Atmospheric Scrim + Smooth Bottom Fade to #0F181E */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F181E]/90 via-[#0F181E]/55 to-[#0F181E]/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0F181E] via-transparent to-[#0F181E]/60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#0F181E]"
        />
      </div>

      {/* Far-Left Vertical Timeline Rail */}
      <div
        aria-label="Destination timeline navigation"
        className="absolute bottom-10 left-6 top-24 z-20 hidden flex-col items-center justify-between md:flex lg:left-8"
      >
        <div className="relative flex flex-1 flex-col items-center justify-between py-2">
          {/* Ultra-thin Vertical Track Line */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 top-2 left-1/2 w-[1px] -translate-x-1/2 bg-white/25"
          />
          {slides.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.hub.id}
                type="button"
                onClick={() => updateActiveIndex(idx)}
                aria-label={`Jump to ${item.hub.name} (${idx + 1} of ${totalSlides})`}
                aria-current={isActive ? 'step' : undefined}
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                {isActive ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/45 bg-white/20 text-[11px] font-semibold tabular-nums text-white shadow-[0_0_16px_rgba(255,255,255,0.28)] backdrop-blur-md">
                    {idx + 1}
                  </span>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-white/75 transition-transform hover:scale-150 hover:bg-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Rotated Vertical Counter */}
        <div className="mt-5 flex h-12 items-center justify-center">
          <span className="-rotate-90 whitespace-nowrap font-mono text-[11px] tracking-widest tabular-nums text-white/60">
            {formattedIndex}/{formattedTotal}
          </span>
        </div>
      </div>

      {/* Main Split Editorial Layout */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col justify-between gap-10 px-5 sm:px-8 md:pl-20 lg:flex-row lg:items-center lg:gap-8 lg:pl-24 lg:pr-0">
        {/* Left Editorial Copy Column */}
        <div className="max-w-lg shrink-0 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.hub.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#2DD4BF]">
                <MapPin className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                <span>
                  {activeSlide.hub.state} · {activeSlide.hub.elevation}
                </span>
              </div>

              <h1 className="font-display text-5xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
                {activeSlide.displayTitle}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                {activeSlide.adventure.subtitle}. {activeSlide.hub.tagline}.
              </p>

              <div className="mb-7 mt-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-sm">
                  From {formatINR(activeSlide.adventure.priceInr)} / person
                </span>
                <span className="text-xs font-medium text-white/65">
                  {activeSlide.adventure.duration} · {activeSlide.adventure.bestSeason}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Primary + Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleExploreActiveAdventure}
              aria-label={`Explore ${activeSlide.adventure.title}`}
              className="inline-flex items-center gap-3 rounded-lg bg-[#3572EF] px-6 py-3 text-sm font-medium text-white shadow-lg transition-all hover:bg-[#2563EB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Explore</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onPreview3D(activeSlide.adventure)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#202F3A]/80 px-4 py-2.5 text-sm font-medium text-[#F8FAFC] transition hover:bg-[#273946] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Compass className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
              <span>Preview in 3D</span>
            </button>
          </div>
        </div>

        {/* Right Staggered Portrait Card Carousel (Bleeds Cleanly Off Right Edge) */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex items-end gap-5 pb-2">
            {visibleCards.map(({ offset, slideIdx, slide }) => {
              const isLead = offset === 0;
              const saved = isSaved(slide.adventure.id);

              return (
                <div
                  key={`${slide.hub.id}-${offset}`}
                  className="shrink-0 transition-all duration-300"
                >
                  {/* Card Header ABOVE Frame */}
                  <div
                    className={`mb-2.5 px-0.5 ${
                      isLead ? 'w-[220px] sm:w-[250px]' : 'w-[200px] sm:w-[225px]'
                    }`}
                  >
                    <p className="truncate text-xs font-semibold text-white">
                      {slide.adventure.title}
                    </p>
                    <div
                      className="mt-1 flex items-center gap-0.5 text-[10px] text-white/85"
                      aria-label={`Rated ${slide.adventure.thrillRating} out of 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-2.5 w-2.5 ${
                            star <= slide.adventure.thrillRating
                              ? 'fill-white text-white'
                              : 'text-white/30'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-1.5 text-[10px] font-medium text-white/65">
                        {slide.hub.code}
                      </span>
                    </div>
                  </div>

                  {/* Portrait Card Frame */}
                  <div
                    className={`group relative overflow-hidden rounded-2xl transition-all duration-300 ${
                      isLead
                        ? 'h-[300px] w-[220px] shadow-2xl ring-1 ring-white/25 sm:h-[340px] sm:w-[250px]'
                        : 'h-[250px] w-[200px] opacity-85 ring-1 ring-white/15 hover:opacity-100 sm:h-[280px] sm:w-[225px]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => updateActiveIndex(slideIdx)}
                      aria-label={`Select ${slide.hub.name}: ${slide.adventure.title}`}
                      className="block h-full w-full cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white"
                    >
                      <img
                        src={slide.adventure.imageUrl}
                        alt={slide.adventure.imageAlt}
                        loading="eager"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F181E]/85 via-transparent to-black/15"
                      />
                      <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5">
                        <span className="block text-[10px] font-semibold uppercase tracking-wider text-white/75">
                          {slide.adventure.category} · {slide.hub.name}
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold text-white">
                          {formatINR(slide.adventure.priceInr)}
                        </span>
                      </div>
                    </button>

                    {/* Top-Right Bookmark Button */}
                    <button
                      type="button"
                      onClick={() => onToggleSave(slide.adventure.id)}
                      aria-pressed={saved}
                      aria-label={
                        saved
                          ? `Remove ${slide.adventure.title} from Bucket List`
                          : `Save ${slide.adventure.title} to Bucket List`
                      }
                      className={`absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-md transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
                        saved
                          ? 'bg-[#3572EF] text-white'
                          : 'border border-white/15 bg-[#0F181E]/80 text-[#F8FAFC] backdrop-blur-md hover:bg-[#18242C]'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={saved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Carousel Controls */}
          <div className="mt-6 flex items-center gap-4 pr-4 sm:pr-8">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous destination"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next destination"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Linear Progress Bar */}
            <div className="h-[2px] max-w-[180px] flex-1 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${((activeIndex + 1) / totalSlides) * 100}%` }}
              />
            </div>

            <span className="font-mono text-xs tabular-nums text-white/70">
              {formattedIndex} / {formattedTotal}
            </span>

            {/* Mobile Step Dots */}
            <div className="ml-auto flex items-center gap-1.5 md:hidden">
              {slides.map((item, idx) => (
                <button
                  key={item.hub.id}
                  type="button"
                  onClick={() => updateActiveIndex(idx)}
                  aria-label={`Select ${item.hub.name}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/35'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
