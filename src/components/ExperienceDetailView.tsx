import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Bookmark,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Flame,
  Gauge,
  MapPin,
  Minus,
  Mountain,
  Plus,
  Scale,
  ShieldCheck,
  Ticket,
  Users,
  XCircle,
} from 'lucide-react';
import { ADVENTURES, Adventure, formatINR } from '../data/adventures';
import { SafeAdventureImage } from './SafeAdventureImage';

export interface BookingPrefillConfig {
  date: string;
  adventurers: number;
  includeGoPro: boolean;
}

interface ExperienceDetailViewProps {
  adventure: Adventure;
  isSaved: boolean;
  isCompleted: boolean;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onExplore3D: (adventure: Adventure) => void;
  onBookNow: (adventure: Adventure, config: BookingPrefillConfig) => void;
}

const GOPRO_PACKAGE_INR = 1200;
const GST_RATE = 0.18;

function getTomorrowIsoDate(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  return dt.toISOString().split('T')[0];
}

export function ExperienceDetailView({
  adventure,
  isSaved,
  isCompleted,
  onBack,
  onToggleSave,
  onExplore3D,
  onBookNow,
}: ExperienceDetailViewProps) {
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [date, setDate] = useState<string>(getTomorrowIsoDate);
  const [adventurers, setAdventurers] = useState<number>(2);
  const [includeGoPro, setIncludeGoPro] = useState<boolean>(true);

  useEffect(() => {
    setSelectedPhotoIdx(0);
    setOpenFaqIndex(0);
    setDate(getTomorrowIsoDate());
    setAdventurers(2);
    setIncludeGoPro(true);
  }, [adventure.id]);

  // Build a reliable local photo strip using the primary photo + related hub/category photos
  const galleryPhotos = useMemo(() => {
    const related = ADVENTURES.filter(
      (a) => a.id !== adventure.id && (a.hubId === adventure.hubId || a.category === adventure.category)
    ).slice(0, 3);
    return [
      { id: adventure.id, url: adventure.imageUrl, alt: adventure.imageAlt, label: adventure.title },
      ...related.map((item) => ({
        id: item.id,
        url: item.imageUrl,
        alt: item.imageAlt,
        label: item.title,
      })),
    ];
  }, [adventure]);

  const activePhoto = galleryPhotos[selectedPhotoIdx] ?? galleryPhotos[0];

  const baseTotal = adventure.priceInr * adventurers;
  const goproTotal = includeGoPro ? GOPRO_PACKAGE_INR : 0;
  const subtotal = baseTotal + goproTotal;
  const gstAmount = Math.round(subtotal * GST_RATE);
  const grandTotal = subtotal + gstAmount;

  const locationLabel = adventure.location.includes(adventure.state)
    ? adventure.location
    : `${adventure.location}, ${adventure.state}`;

  return (
    <div className="min-h-screen bg-[#0F181E] pb-20 pt-24 text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#18242C] px-4 py-2 text-sm font-semibold text-[#F8FAFC] shadow-sm transition hover:border-[#2DD4BF]/50 hover:bg-[#202F3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
          >
            <ArrowLeft className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            <span>Back to Destinations</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onExplore3D(adventure)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/[0.12] bg-[#202F3A] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#273946] sm:text-sm"
            >
              <Compass className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
              Explore in 3D
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(adventure.id)}
              aria-pressed={isSaved}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isSaved
                  ? 'border-[#3572EF] bg-[#3572EF] text-white'
                  : 'border-white/[0.12] bg-[#18242C] text-[#F8FAFC] hover:bg-[#202F3A]'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={isSaved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Saved to Bucket List' : 'Save to Bucket List'}</span>
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <section
          aria-labelledby="detail-hero-title"
          className="mb-8 overflow-hidden rounded-3xl border border-white/[0.09] bg-[#18242C] shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
        >
          <div className="relative h-[300px] w-full overflow-hidden bg-[#131E26] sm:h-[400px] lg:h-[440px]">
            <SafeAdventureImage
              src={activePhoto.url}
              alt={activePhoto.alt}
              loading="eager"
              className="h-full w-full object-cover transition-all duration-500"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F181E] via-[#0F181E]/45 to-black/20"
            />

            {/* Top Badges */}
            <div className="absolute left-5 top-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.15] bg-[rgba(15,24,30,0.82)] px-3 py-1 text-xs font-semibold text-[#F8FAFC] backdrop-blur-md">
                <span>{adventure.category}</span>
                <span aria-hidden="true" className="text-[#94A3B8]">
                  ·
                </span>
                <span className="font-mono font-bold text-[#2DD4BF]">{adventure.hubCode}</span>
              </span>
              {isCompleted && (
                <span className="rounded-full border border-[#2DD4BF]/35 bg-[#2DD4BF]/15 px-3 py-1 text-xs font-bold text-[#2DD4BF] backdrop-blur-md">
                  Unlocked in Bucket List
                </span>
              )}
            </div>

            {/* Bottom Hero Content */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#2DD4BF] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {locationLabel}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-[#F59E0B]"
                  aria-label={`Thrill rating ${adventure.thrillRating} out of 5`}
                >
                  {[1, 2, 3, 4, 5].map((level) => (
                    <Flame
                      key={level}
                      className={`h-3.5 w-3.5 ${
                        level <= adventure.thrillRating ? 'text-[#F59E0B]' : 'text-white/25'
                      }`}
                      fill={level <= adventure.thrillRating ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-1 font-semibold text-[#F8FAFC]">
                    {adventure.thrillRating}.0 Thrill Index
                  </span>
                </span>
              </div>

              <h1
                id="detail-hero-title"
                className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-4xl"
              >
                {adventure.title}
              </h1>
              <p className="mt-1.5 max-w-3xl text-sm text-[#94A3B8] sm:text-base">
                {adventure.subtitle}
              </p>
            </div>
          </div>

          {/* Optional Mini Photo Strip */}
          {galleryPhotos.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto border-t border-white/[0.08] bg-[#131E26] px-5 py-3 no-scrollbar">
              <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Regional Gallery
              </span>
              {galleryPhotos.map((photo, idx) => {
                const active = idx === selectedPhotoIdx;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhotoIdx(idx)}
                    aria-label={`Preview photo: ${photo.label}`}
                    aria-pressed={active}
                    className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border transition ${
                      active
                        ? 'border-[#2DD4BF] ring-2 ring-[#2DD4BF]/30'
                        : 'border-white/[0.12] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeAdventureImage
                      src={photo.url}
                      alt={photo.alt}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 2-Column Content Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-start">
          {/* LEFT COLUMN (lg:col-span-2) */}
          <div className="space-y-6 lg:col-span-2">
            {/* Quick Specs Bar */}
            <section
              aria-label="Quick specifications"
              className="grid grid-cols-2 gap-3 rounded-3xl border border-white/[0.09] bg-[#18242C] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:grid-cols-3"
            >
              {[
                { icon: Clock, label: 'Duration', value: adventure.duration },
                { icon: Mountain, label: 'Scale / Height', value: adventure.elevationOrDepth },
                { icon: Calendar, label: 'Best Season', value: adventure.bestSeason },
                { icon: Gauge, label: 'Difficulty', value: adventure.difficulty },
                { icon: Users, label: 'Age Limit', value: adventure.ageLimit },
                { icon: Scale, label: 'Weight Limit', value: adventure.weightLimit },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-white/[0.08] bg-[#131E26] p-3.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                      <Icon className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      <span>{spec.label}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#F8FAFC]">{spec.value}</p>
                  </div>
                );
              })}
            </section>

            {/* About & Highlights */}
            <section
              aria-labelledby="about-heading"
              className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
                EXPERIENCE OVERVIEW
              </p>
              <h2 id="about-heading" className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]">
                About This Thrill
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8] sm:text-base">
                {adventure.overview}
              </p>

              <h3 className="mt-6 text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                Key Highlights
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {adventure.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-[#131E26] p-3 text-sm text-[#F8FAFC]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Experience Timeline / Itinerary */}
            <section
              aria-labelledby="itinerary-heading"
              className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
                STEP-BY-STEP FLOW
              </p>
              <h2
                id="itinerary-heading"
                className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]"
              >
                Experience Itinerary
              </h2>

              <ol className="mt-5 space-y-4">
                {adventure.itinerary.map((item, idx) => (
                  <li key={item.step} className="relative flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2DD4BF]/40 bg-[#2DD4BF]/15 font-mono text-xs font-bold text-[#2DD4BF]">
                        {item.step}
                      </span>
                      {idx < adventure.itinerary.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="mt-2 h-full w-px bg-white/[0.1]"
                        />
                      )}
                    </div>
                    <div className="pb-2">
                      <h3 className="text-sm font-semibold text-[#F8FAFC] sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* Inclusions & Exclusions */}
            <section
              aria-label="Inclusions and exclusions"
              className="grid gap-5 rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:grid-cols-2"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  What&apos;s Included
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {adventure.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2 text-xs text-[#F8FAFC] sm:text-sm">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]"
                        aria-hidden="true"
                      />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/[0.08] pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  What&apos;s Excluded
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {adventure.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2 text-xs text-[#94A3B8] sm:text-sm">
                      <XCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/80"
                        aria-hidden="true"
                      />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Safety Guidelines & Things to Carry */}
            <section
              aria-label="Safety guidelines and packing checklist"
              className="grid gap-5 sm:grid-cols-2"
            >
              <div className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-2 text-[#2DD4BF]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    Safety Protocols
                  </h2>
                </div>
                <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                  {adventure.safetyNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2DD4BF]"
                        aria-hidden="true"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-2 text-[#2DD4BF]">
                  <Backpack className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    Things to Carry
                  </h2>
                </div>
                <ul className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                  {adventure.thingsToCarry.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3572EF]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Interactive FAQs Accordion */}
            <section
              aria-labelledby="faq-heading"
              className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
                NEED TO KNOW
              </p>
              <h2 id="faq-heading" className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]">
                Frequently Asked Questions
              </h2>

              <div className="mt-4 divide-y divide-white/[0.08]">
                {adventure.faqs.map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={faq.question} className="py-3.5 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#F8FAFC] transition hover:text-[#2DD4BF] sm:text-base"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#2DD4BF]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Booking & Pass Card */}
          <aside className="lg:sticky lg:top-24 lg:col-span-1">
            <div className="rounded-3xl border border-white/[0.1] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
              <div className="flex items-baseline justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Starting from
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                      {formatINR(adventure.priceInr)}
                    </span>
                    <span className="text-xs text-[#94A3B8]">/ person</span>
                  </div>
                </div>
                <span className="rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#2DD4BF]">
                  Instant Pass
                </span>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="detail-date"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                    Preferred Date
                  </label>
                  <input
                    id="detail-date"
                    type="date"
                    min={getTomorrowIsoDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.12] bg-[#1F2E38] px-3.5 py-2 text-sm text-[#F8FAFC] focus:border-[#2DD4BF] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
                    <Users className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                    Participants
                  </span>
                  <div className="flex min-h-[44px] items-center justify-between rounded-xl border border-white/[0.12] bg-[#1F2E38] px-3">
                    <button
                      type="button"
                      onClick={() => setAdventurers((n) => Math.max(1, n - 1))}
                      disabled={adventurers <= 1}
                      aria-label="Decrease participants"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#202F3A] text-[#F8FAFC] transition hover:bg-[#273946] disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-display text-sm font-bold text-[#F8FAFC]">
                      {adventurers} {adventurers === 1 ? 'Explorer' : 'Explorers'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdventurers((n) => Math.min(8, n + 1))}
                      disabled={adventurers >= 8}
                      aria-label="Increase participants"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-[#202F3A] text-[#F8FAFC] transition hover:bg-[#273946] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Optional Add-on Toggle */}
                <label
                  htmlFor="detail-gopro"
                  className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#131E26] p-3.5 transition hover:border-white/[0.15]"
                >
                  <div className="flex items-start gap-2.5">
                    <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-semibold text-[#F8FAFC]">
                        GoPro 4K / DSLR Media Reel
                      </span>
                      <span className="block text-[11px] text-[#94A3B8]">
                        +{formatINR(GOPRO_PACKAGE_INR)} per booking
                      </span>
                    </div>
                  </div>
                  <input
                    id="detail-gopro"
                    type="checkbox"
                    checked={includeGoPro}
                    onChange={(e) => setIncludeGoPro(e.target.checked)}
                    className="mt-0.5 h-4.5 w-4.5 cursor-pointer rounded accent-[#3572EF]"
                  />
                </label>

                {/* Live Fare Breakdown */}
                <dl className="space-y-2 rounded-2xl border border-white/[0.08] bg-[#131E26] p-4 text-xs">
                  <div className="flex justify-between text-[#94A3B8]">
                    <dt>
                      Base ({formatINR(adventure.priceInr)} × {adventurers})
                    </dt>
                    <dd className="font-semibold text-[#F8FAFC]">{formatINR(baseTotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <dt>Media Add-on</dt>
                    <dd className="font-semibold text-[#F8FAFC]">
                      {includeGoPro ? formatINR(goproTotal) : 'Not added'}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <dt>GST &amp; Safety Cess (18%)</dt>
                    <dd className="font-semibold text-[#F8FAFC]">{formatINR(gstAmount)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-white/[0.08] pt-2.5 text-sm font-bold text-[#F8FAFC]">
                    <dt>Estimated Total</dt>
                    <dd className="font-display text-lg text-[#2DD4BF]">{formatINR(grandTotal)}</dd>
                  </div>
                </dl>

                {/* Primary & Secondary CTAs */}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onBookNow(adventure, {
                        date,
                        adventurers,
                        includeGoPro,
                      })
                    }
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#3572EF] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(53,114,239,0.3)] transition hover:bg-[#2563EB]"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    Book Now · {formatINR(grandTotal)}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(adventure.id)}
                    aria-pressed={isSaved}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#202F3A] px-5 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#273946]"
                  >
                    <Bookmark
                      className="h-4 w-4 text-[#2DD4BF]"
                      fill={isSaved ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    {isSaved ? 'Saved in Bucket List' : 'Add to Bucket List'}
                  </button>
                </div>

                <p className="border-t border-white/[0.08] pt-3 text-[11px] leading-relaxed text-[#94A3B8]">
                  <strong className="text-[#F8FAFC]">Reporting:</strong> {adventure.reportingPoint}
                  <br />
                  100% refund on cancellations 24+ hours before slot.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
