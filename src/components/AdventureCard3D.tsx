import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  Bookmark,
  Calendar,
  Clock,
  Compass,
  Flame,
  MapPin,
  Mountain,
  Ticket,
} from 'lucide-react';
import { Adventure, formatINR } from '../data/adventures';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { SafeAdventureImage } from './SafeAdventureImage';

interface AdventureCard3DProps {
  adventure: Adventure;
  isSaved: boolean;
  isCompleted: boolean;
  onToggleSave: (id: string) => void;
  onExplore3D: (adventure: Adventure) => void;
  onBookNow: (adventure: Adventure) => void;
  index: number;
}

export function AdventureCard3D({
  adventure,
  isSaved,
  isCompleted,
  onToggleSave,
  onExplore3D,
  onBookNow,
  index,
}: AdventureCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 240, damping: 24, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setGlowPos({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setGlowPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.42,
        delay: prefersReducedMotion ? 0 : Math.min((index % 3) * 0.08, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1100 }}
      className="h-full"
    >
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#E6E0D6] bg-white/95 shadow-[0_12px_36px_rgba(15,23,42,0.055)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D3CBBF] hover:shadow-[0_24px_55px_rgba(15,23,42,0.11)]"
      >
        {/* Subtle daylight pointer sheen */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              opacity: glowPos.active ? 1 : 0,
              background: `radial-gradient(380px circle at ${glowPos.x}% ${glowPos.y}%, rgba(15, 118, 110, 0.05), transparent 55%)`,
            }}
          />
        )}

        {/* Clean Uncluttered Photo Container (ONLY 2 floating top-corner elements) */}
        <div className="relative h-48 w-full overflow-hidden rounded-t-3xl bg-slate-100">
          <SafeAdventureImage
            src={adventure.imageUrl}
            alt={adventure.imageAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/15 via-transparent to-black/5"
          />

          {/* Top-left: Frosted white category + hub code pill */}
          <div className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/88 px-2.5 py-1 text-xs font-semibold text-[#111827] shadow-sm backdrop-blur-md">
            <span>{adventure.category}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono text-[11px] font-bold text-[#0F766E]">
              {adventure.hubCode}
            </span>
          </div>

          {/* Top-right: Crisp circular bookmark button */}
          <button
            type="button"
            onClick={() => onToggleSave(adventure.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remove ${adventure.title} from Bucket List`
                : `Save ${adventure.title} to Bucket List`
            }
            className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
              isSaved
                ? 'bg-[#111827] text-white'
                : 'bg-white/95 text-[#475569] hover:text-[#111827]'
            }`}
          >
            <Bookmark
              className="h-4 w-4"
              fill={isSaved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Body Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
          <div className="space-y-3">
            {/* Highlight Stat & Thrill Rating Row directly above Location */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                <Mountain className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                <span>{adventure.elevationOrDepth}</span>
                {isCompleted && (
                  <span className="ml-1 rounded-full bg-[#EDF7F5] px-2 py-0.5 text-[10px] font-bold text-[#0F766E]">
                    Unlocked
                  </span>
                )}
              </div>

              <div
                className="flex items-center gap-0.5"
                aria-label={`Thrill rating ${adventure.thrillRating} out of 5`}
              >
                {[1, 2, 3, 4, 5].map((level) => (
                  <Flame
                    key={level}
                    className={`h-3.5 w-3.5 ${
                      level <= adventure.thrillRating ? 'text-[#B45309]' : 'text-slate-200'
                    }`}
                    fill={level <= adventure.thrillRating ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-[#0F766E]">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {adventure.location}, {adventure.state}
                </span>
              </p>
              <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#111827]">
                {adventure.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{adventure.subtitle}</p>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-[#ECE7DF] pt-3 text-xs">
              <div>
                <dt className="flex items-center gap-1 text-[#64748B]">
                  <Clock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  Duration
                </dt>
                <dd className="mt-0.5 font-semibold text-[#111827]">{adventure.duration}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  Best Season
                </dt>
                <dd className="mt-0.5 font-semibold text-[#111827]">{adventure.bestSeason}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="mb-3">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                Starting from
              </span>
              <span className="font-display text-xl font-semibold tracking-[-0.02em] text-[#111827]">
                {formatINR(adventure.priceInr)}
              </span>
              <span className="ml-1 text-xs text-[#64748B]">/ person</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onExplore3D(adventure)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-semibold text-[#111827] transition hover:border-slate-300 hover:bg-[#FAF8F4] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <Compass className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                Explore in 3D
              </button>
              <button
                type="button"
                onClick={() => onBookNow(adventure)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#111827] px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(17,24,39,0.16)] transition hover:bg-[#1F2937] hover:shadow-[0_10px_24px_rgba(17,24,39,0.22)] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Book Now
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
