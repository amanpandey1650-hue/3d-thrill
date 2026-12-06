import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Anchor,
  Bookmark,
  Compass,
  Filter,
  MapPin,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Ticket,
  Waves,
  Wind,
} from 'lucide-react';
import {
  ADVENTURES,
  ADVENTURE_HUBS,
  ALL_CATEGORIES,
  Adventure,
  AdventureCategory,
  DioramaType,
  HubLocation,
  formatINR,
} from './data/adventures';
import { IndiaMap3D } from './components/three/IndiaMap3D';
import { AdventureDiorama3D } from './components/three/AdventureDiorama3D';
import { AdventureCard3D } from './components/AdventureCard3D';
import { ExperiencePreviewPanel } from './components/ExperiencePreviewPanel';
import { BucketListDrawer } from './components/BucketListDrawer';
import { BookingModal } from './components/BookingModal';
import { CinematicHero } from './components/CinematicHero';
import { RiverRaftingIntro } from './components/RiverRaftingIntro';
import { useBucketList } from './hooks/useBucketList';
import { usePrefersReducedMotion } from './hooks/useReducedMotion';

interface DioramaMeta {
  id: DioramaType;
  label: string;
  location: string;
  headline: string;
  description: string;
  telemetry: { label: string; value: string }[];
  featuredAdventureId: string;
  icon: typeof Mountain;
}

const DIORAMA_TABS: readonly DioramaMeta[] = [
  {
    id: 'rafting',
    label: 'River Rafting',
    location: 'Ganga / Kolad',
    headline: 'Ganga Grade-IV White-Water Rapids',
    description:
      'Navigate 13 iconic rapids including Roller Coaster and The Wall along a 26 km Himalayan river stretch.',
    telemetry: [
      { label: 'Rapid Class', value: 'Grade III+ / IV' },
      { label: 'Course Span', value: '12 – 26 km' },
      { label: 'Flow Speed', value: '18 knots' },
    ],
    featuredAdventureId: 'rishikesh-ganga-rafting',
    icon: Waves,
  },
  {
    id: 'paragliding',
    label: 'Paragliding',
    location: 'Bir Billing · 2,400m',
    headline: 'Bir Billing 2,400m Tandem Flight',
    description:
      "Launch off Asia's premier paragliding ridge and glide above Kangra's tea gardens with licensed tandem pilots.",
    telemetry: [
      { label: 'Launch ASL', value: '2,400 Meters' },
      { label: 'Glide Ratio', value: '9.5 : 1' },
      { label: 'World Rank', value: '#2 High Site' },
    ],
    featuredAdventureId: 'bir-billing-paragliding',
    icon: Wind,
  },
  {
    id: 'scuba',
    label: 'Scuba Diving',
    location: 'Havelock · -18m',
    headline: 'Havelock Island Reef Dive',
    description:
      'Explore crystal-clear coral gardens 12m–18m beneath Swaraj Dweep with 1-on-1 PADI-certified dive instructors.',
    telemetry: [
      { label: 'Dive Depth', value: '12m – 18m' },
      { label: 'Visibility', value: '25 Meters' },
      { label: 'Certification', value: 'PADI / SSI 1:1' },
    ],
    featuredAdventureId: 'havelock-scuba-diving',
    icon: Anchor,
  },
  {
    id: 'bungee',
    label: 'Bungee Jumping',
    location: 'Rishikesh · 83m',
    headline: 'Rishikesh 83m Canyon Bungee',
    description:
      "India's highest fixed cantilever jump platform over the Hall River gorge, run by New Zealand-certified jump masters.",
    telemetry: [
      { label: 'Drop Height', value: '83 Meters' },
      { label: 'Freefall Speed', value: '~95 km/h' },
      { label: 'Safety Standard', value: 'SANZ Triple-Cord' },
    ],
    featuredAdventureId: 'rishikesh-bungee-83m',
    icon: Mountain,
  },
];

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const effectivePaused = prefersReducedMotion || motionPaused;

  const [navScrolled, setNavScrolled] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<'home' | 'india-map' | 'thrill-studio' | 'explorer'>('home');

  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [mapResetTrigger, setMapResetTrigger] = useState<number>(0);

  const [activeDiorama, setActiveDiorama] = useState<DioramaType>('rafting');
  const [dioramaResetTrigger, setDioramaResetTrigger] = useState<number>(0);

  const [selectedCategory, setSelectedCategory] = useState<'All' | AdventureCategory>('All');
  const [selectedState, setSelectedState] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'thrill'>(
    'featured'
  );

  const [bucketDrawerOpen, setBucketDrawerOpen] = useState<boolean>(false);
  const [bookingAdventure, setBookingAdventure] = useState<Adventure | null>(null);

  const bucket = useBucketList();

  const selectedHub = useMemo(
    () => ADVENTURE_HUBS.find((h) => h.id === selectedHubId) ?? null,
    [selectedHubId]
  );

  const selectedHubAdventures = useMemo(
    () => (selectedHub ? ADVENTURES.filter((a) => a.hubId === selectedHub.id) : []),
    [selectedHub]
  );

  const availableStates = useMemo(() => {
    const unique = Array.from(new Set(ADVENTURES.map((a) => a.state)));
    return ['All', ...unique];
  }, []);

  const filteredAdventures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ADVENTURES.filter((adv) => {
      if (selectedCategory !== 'All' && adv.category !== selectedCategory) return false;
      if (selectedState !== 'All' && adv.state !== selectedState) return false;
      if (q) {
        const hay = `${adv.title} ${adv.subtitle} ${adv.location} ${adv.state} ${adv.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.priceInr - a.priceInr);
    }
    if (sortBy === 'thrill') {
      return [...list].sort((a, b) => b.thrillRating - a.thrillRating);
    }
    return list;
  }, [selectedCategory, selectedState, searchQuery, sortBy]);

  const activeDioramaMeta = useMemo(
    () => DIORAMA_TABS.find((t) => t.id === activeDiorama) ?? DIORAMA_TABS[0],
    [activeDiorama]
  );

  const featuredDioramaAdventure = useMemo(
    () =>
      ADVENTURES.find((a) => a.id === activeDioramaMeta.featuredAdventureId) ?? ADVENTURES[0],
    [activeDioramaMeta]
  );

  const handleSelectHub = (hub: HubLocation) => {
    setSelectedHubId(hub.id);
  };

  const handleResetMap = () => {
    setSelectedHubId(null);
    setMapResetTrigger((n) => n + 1);
  };

  const handleExplore3D = (adventure: Adventure) => {
    setSelectedHubId(adventure.hubId);
    setActiveDiorama(adventure.dioramaType);
    const el = document.getElementById('thrill-studio');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleHeroExploreHub = (hub: HubLocation) => {
    setSelectedHubId(hub.id);
    const el = document.getElementById('india-map');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleNavSearchClick = () => {
    const el = document.getElementById('explorer');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
    window.setTimeout(
      () => {
        document.getElementById('adventure-search')?.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 40 : 480
    );
  };

  useEffect(() => {
    const handleScroll = () => {
      setNavScrolled(window.scrollY >= 40);
      const probeY = window.scrollY + 140;
      const explorerEl = document.getElementById('explorer');
      const studioEl = document.getElementById('thrill-studio');
      const mapEl = document.getElementById('india-map');

      if (explorerEl && probeY >= explorerEl.offsetTop) {
        setActiveSection('explorer');
      } else if (studioEl && probeY >= studioEl.offsetTop) {
        setActiveSection('thrill-studio');
      } else if (mapEl && probeY >= mapEl.offsetTop) {
        setActiveSection('india-map');
      } else {
        setActiveSection('home');
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <AnimatePresence>
        {showIntro && <RiverRaftingIntro key="intro" onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      <div className="min-h-screen bg-[#FAF8F4] text-[#111827]">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-lg bg-[#24579B] px-4 py-2 text-sm font-bold text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Floating Transparent -> Frosted Marine Glass Navbar */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
          navScrolled
            ? 'border-b border-white/10 bg-[#081520]/85 shadow-[0_10px_30px_rgba(7,19,30,0.35)] backdrop-blur-md'
            : 'bg-gradient-to-b from-[#07131E]/75 to-transparent'
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-4 px-4 py-3.5 sm:px-6 md:grid-cols-3 lg:px-8">
          {/* Left: Compact Bharat Thrill Logo Mark + Clean White Wordmark */}
          <a
            href="#home"
            className="flex w-fit items-center gap-2.5 rounded-lg py-0.5 text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white backdrop-blur-sm">
              <Compass className="h-4.5 w-4.5" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-semibold tracking-[-0.02em] text-white sm:text-lg">
              Bharat Thrill
            </span>
          </a>

          {/* Center: Minimal Navigation Links with Crisp Active Bottom Indicator */}
          <nav aria-label="Primary" className="hidden items-center justify-center gap-7 md:flex">
            {[
              { id: 'home' as const, href: '#home', label: 'Home' },
              { id: 'india-map' as const, href: '#india-map', label: '3D India Map' },
              { id: 'thrill-studio' as const, href: '#thrill-studio', label: '3D Previews' },
              { id: 'explorer' as const, href: '#explorer', label: 'Destinations' },
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`relative whitespace-nowrap py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                    isActive ? 'text-white' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-white"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right: Circular White Search Icon + Clean Bucket List Trigger */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleNavSearchClick}
              aria-label="Search destinations"
              title="Search destinations"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0B1926] shadow-md transition hover:scale-105 hover:bg-white/95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setBucketDrawerOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm transition hover:bg-white/20 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:text-sm"
            >
              <Bookmark className="h-3.5 w-3.5 text-white" aria-hidden="true" />
              <span className="hidden sm:inline">Bucket List</span>
              <span className="rounded bg-[#24579B] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
                {bucket.savedCount}
              </span>
              <span className="hidden border-l border-white/20 pl-2 font-mono text-xs font-semibold tabular-nums text-white lg:inline">
                {formatINR(bucket.totalBudgetInr)}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* ---------------------------------------------------------------- */}
        {/* SECTION 1: FULL-BLEED CINEMATIC EXPEDITION HERO (100VH)           */}
        {/* ---------------------------------------------------------------- */}
        <CinematicHero
          isSaved={bucket.isSaved}
          onToggleSave={bucket.toggleSave}
          onExploreHub={handleHeroExploreHub}
          onPreview3D={handleExplore3D}
        />

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 2: SUNLIT 3D EXPEDITION MAP OF INDIA                     */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="india-map"
          aria-labelledby="map-section-title"
          className="bg-gradient-to-b from-[#07141F] via-[#0B1F2E] via-35% to-[#FAF8F4] pb-12 pt-10"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="map-section-title"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl"
                >
                  Interactive 3D Expedition Map
                </h2>
                <p className="mt-1 text-sm text-white/75">
                  Orbit across India from Ladakh&apos;s frozen passes to Andaman coral reefs and fly
                  straight to any beacon.
                </p>
              </div>
              <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-sm">
                8 Verified Thrill Hubs · Live Sunlit Ocean
              </span>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-[radial-gradient(ellipse_at_60%_48%,#E8F4F8_0%,#CEE6F2_100%)] shadow-[0_24px_60px_-15px_rgba(7,20,31,0.45)] ring-1 ring-black/[0.04]">
              {/* 3D Canvas Stage */}
              <div className="relative h-[520px] w-full sm:h-[580px] lg:h-[660px]">
                <IndiaMap3D
                  selectedHubId={selectedHubId}
                  onSelectHub={handleSelectHub}
                  resetTrigger={mapResetTrigger}
                  pausedMotion={effectivePaused}
                />

                {/* Top-left Compact Frosted Glass Map Guide Overlay */}
                <div className="pointer-events-auto absolute left-4 top-4 z-10 w-fit max-w-[265px] rounded-2xl border border-white/85 bg-white/78 p-3.5 shadow-[0_16px_40px_rgba(15,23,42,0.09)] ring-1 ring-inset ring-white/60 backdrop-blur-xl sm:p-4">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#0F766E]">
                    8 THRILL HUBS · INTERACTIVE 3D
                  </p>
                  <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#111827] sm:text-xl">
                    India&apos;s Wildest{' '}
                    <span className="text-[#0F766E]">Bucket-List</span> in 3D
                  </h3>
                  <p className="mb-3 mt-1 text-xs leading-relaxed text-slate-600">
                    Click any pin to fly in &amp; preview thrills.
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href="#thrill-studio"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#24579B] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#1D4780] hover:shadow-md active:scale-[0.98]"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      3D Dioramas
                    </a>
                    <button
                      type="button"
                      onClick={handleResetMap}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1.5 text-xs font-medium text-[#111827] transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:scale-[0.98]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                      Reset
                    </button>
                  </div>
                </div>

                {/* Top-right Subtle Pause 3D Control inside Map Container */}
                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  aria-label={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
                  title={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
                  className={`pointer-events-auto absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-xl border border-white/85 bg-white/78 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-[0_8px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white ${
                    selectedHub ? 'lg:right-[408px]' : ''
                  }`}
                >
                  {effectivePaused ? (
                    <Play className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  )}
                  <span>{effectivePaused ? 'Play 3D' : 'Pause 3D'}</span>
                </button>

                {/* Right-side Frosted White Experience Preview Drawer (Desktop overlay) */}
                {selectedHub && (
                  <div className="pointer-events-auto absolute bottom-16 right-5 top-5 z-20 hidden lg:block">
                    <ExperiencePreviewPanel
                      hub={selectedHub}
                      hubAdventures={selectedHubAdventures}
                      isSaved={bucket.isSaved}
                      onToggleSave={bucket.toggleSave}
                      onOpenDiorama={handleExplore3D}
                      onBookNow={setBookingAdventure}
                      onClose={() => setSelectedHubId(null)}
                    />
                  </div>
                )}

                {/* Bottom Floating Glass "Fly to Hub" Dock */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-10 px-4 sm:px-6">
                  <div className="pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/85 bg-white/82 p-1.5 shadow-[0_14px_38px_rgba(15,23,42,0.10)] ring-1 ring-black/[0.03] backdrop-blur-xl">
                    <span className="hidden shrink-0 items-center gap-1.5 pl-2.5 pr-1 text-xs font-semibold text-[#475569] sm:inline-flex">
                      <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      Fly to Hub
                    </span>
                    {ADVENTURE_HUBS.map((hub) => {
                      const active = hub.id === selectedHubId;
                      return (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => handleSelectHub(hub)}
                          aria-pressed={active}
                          className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'bg-[#111827] font-semibold text-white shadow-sm'
                              : 'bg-transparent text-[#475569] hover:bg-white/90 hover:text-[#111827] hover:shadow-sm'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full transition-colors ${
                              active
                                ? 'bg-[#2DD4BF]'
                                : 'bg-[#94A3B8] group-hover:bg-[#0F766E]'
                            }`}
                          />
                          {hub.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Experience Preview Panel */}
              {selectedHub && (
                <div className="border-t border-[#E7E2D8] bg-white p-4 lg:hidden">
                  <ExperiencePreviewPanel
                    hub={selectedHub}
                    hubAdventures={selectedHubAdventures}
                    isSaved={bucket.isSaved}
                    onToggleSave={bucket.toggleSave}
                    onOpenDiorama={handleExplore3D}
                    onBookNow={setBookingAdventure}
                    onClose={() => setSelectedHubId(null)}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION B: 3D THRILL PREVIEW STUDIO (SOFT SAND #F3EFE8)          */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="thrill-studio"
          aria-labelledby="studio-heading"
          className="border-y border-[#E5DFD3] bg-gradient-to-b from-[#F3EFE8] via-[#F5F1EA] to-[#EFEAE0] py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F766E]">
                  INTERACTIVE 3D PREVIEW
                </p>
                <h2
                  id="studio-heading"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#111827] sm:text-3xl"
                >
                  Preview the Thrill Before You Go
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
                  Explore terrain, drop heights, and water conditions in 3D before booking.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDioramaResetTrigger((n) => n + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2DDD3] bg-white/90 px-4 py-2 text-xs font-semibold text-[#111827] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white hover:shadow"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Reset Camera
                </button>
                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E2DDD3] bg-white/90 px-4 py-2 text-xs font-semibold text-[#111827] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white hover:shadow"
                >
                  {effectivePaused ? (
                    <Play className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                  )}
                  {effectivePaused ? 'Resume' : 'Pause'}
                </button>
              </div>
            </div>

            {/* Selectable Diorama Tabs */}
            <div
              role="tablist"
              aria-label="Choose 3D adventure diorama"
              className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              {DIORAMA_TABS.map((tab) => {
                const Icon = tab.icon;
                const selected = activeDiorama === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveDiorama(tab.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                      selected
                        ? '-translate-y-0.5 border-[#111827]/20 bg-white shadow-[0_16px_38px_rgba(15,23,42,0.09)] ring-1 ring-[#111827]/15'
                        : 'border-[#E4DED4] bg-white/75 text-[#475569] backdrop-blur-md hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_10px_25px_rgba(15,23,42,0.05)]'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${
                        selected
                          ? 'bg-[#111827] text-white'
                          : 'bg-[#EDF7F5] text-[#0F766E]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate font-display text-sm font-bold text-[#111827]">
                        {tab.label}
                      </span>
                      <span className="block truncate text-xs text-[#64748B]">{tab.location}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Diorama Viewport + Telemetry Card */}
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="relative h-[380px] overflow-hidden rounded-3xl border border-white/80 bg-[#E0F2FE] shadow-[0_24px_55px_-12px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.04] sm:h-[460px] lg:col-span-8">
                <AdventureDiorama3D
                  activeDiorama={activeDiorama}
                  paused={effectivePaused}
                  cameraResetTrigger={dioramaResetTrigger}
                />
                <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/85 bg-white/82 px-3 py-1 text-[11px] font-medium text-[#475569] shadow-sm backdrop-blur-md">
                  Drag to rotate · Scroll to zoom
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[#E4DED4] bg-white/95 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.07)] backdrop-blur-md lg:col-span-4">
                <div className="space-y-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#CBE7E2] bg-[#EDF7F5] px-3 py-1 text-xs font-semibold text-[#0F766E]">
                      {activeDioramaMeta.location}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-[#111827] sm:text-2xl">
                      {activeDioramaMeta.headline}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {activeDioramaMeta.description}
                    </p>
                  </div>

                  <dl className="divide-y divide-[#ECE7DF] rounded-2xl border border-[#E7E2D8] bg-[#FAF8F4]/75 px-4 py-1.5">
                    {activeDioramaMeta.telemetry.map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2.5 text-xs">
                        <dt className="font-medium text-[#64748B]">{item.label}</dt>
                        <dd className="font-mono font-semibold text-[#111827]">{item.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex items-start gap-2 rounded-xl border border-[#CBE7E2] bg-[#EDF7F5] p-3 text-xs font-medium text-[#0F766E]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" aria-hidden="true" />
                    <span>{featuredDioramaAdventure.safetyNotes[0]}</span>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[#64748B]">Flagship Pass</span>
                    <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#111827]">
                      {formatINR(featuredDioramaAdventure.priceInr)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => bucket.toggleSave(featuredDioramaAdventure.id)}
                      aria-pressed={bucket.isSaved(featuredDioramaAdventure.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#111827] transition hover:bg-slate-50"
                    >
                      <Bookmark
                        className="h-4 w-4 text-[#111827]"
                        fill={bucket.isSaved(featuredDioramaAdventure.id) ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      {bucket.isSaved(featuredDioramaAdventure.id) ? 'Saved' : 'Save Thrill'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingAdventure(featuredDioramaAdventure)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
                    >
                      <Ticket className="h-4 w-4" aria-hidden="true" />
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION C: EXPERIENCE EXPLORER & 3D TILT CARDS (WARM LIMESTONE)  */}
        {/* ---------------------------------------------------------------- */}
        <section id="explorer" aria-labelledby="explorer-heading" className="bg-[#FAF8F4] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  Curated Pan-India Catalog
                </p>
                <h2
                  id="explorer-heading"
                  className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[#111827] sm:text-3xl"
                >
                  Explore Indian Bucket-List Thrills
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition hover:border-[#D6CFC2] hover:bg-[#F3EFE8]"
              >
                <span className="h-2 w-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
                <span>
                  {bucket.completedCount} of {bucket.totalCatalogCount} Thrills Unlocked
                </span>
              </button>
            </div>

            {/* Floating Glass Search & Filter Dock */}
            <search className="mb-8 rounded-2xl border border-white/85 bg-white/85 p-4 shadow-[0_14px_40px_rgba(15,23,42,0.05)] ring-1 ring-[#E7E2D8]/80 backdrop-blur-xl">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Category Pills */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter by category"
                >
                  {ALL_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        aria-pressed={active}
                        className={`min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#111827] text-white shadow-sm'
                            : 'border border-transparent bg-[#FAF8F4]/90 text-[#475569] hover:border-[#E2DDD3] hover:bg-white hover:text-[#111827]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input, State Filter, Sort */}
                <div className="grid gap-3 sm:grid-cols-[1.25fr_1fr_1fr] lg:w-[600px]">
                  <div className="relative">
                    <label htmlFor="adventure-search" className="visually-hidden">
                      Search adventures by name or location
                    </label>
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                      aria-hidden="true"
                    />
                    <input
                      id="adventure-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Goa, Bungee..."
                      className="min-h-[42px] w-full rounded-xl border border-[#E2DDD3] bg-[#FAF8F4]/70 pl-9 pr-3 text-sm text-[#0F172A] transition placeholder:text-slate-400 focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="state-filter" className="visually-hidden">
                      Filter by Indian state or union territory
                    </label>
                    <div className="relative">
                      <Filter
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <select
                        id="state-filter"
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-[#E2DDD3] bg-[#FAF8F4]/70 pl-9 pr-3 text-sm text-[#0F172A] transition focus:border-[#0F766E] focus:bg-white focus:outline-none"
                      >
                        {availableStates.map((st) => (
                          <option key={st} value={st}>
                            {st === 'All' ? 'All States' : st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sort-select" className="visually-hidden">
                      Sort adventures
                    </label>
                    <select
                      id="sort-select"
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'thrill'
                        )
                      }
                      className="min-h-[42px] w-full rounded-xl border border-[#E2DDD3] bg-[#FAF8F4]/70 px-3 text-sm text-[#0F172A] transition focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    >
                      <option value="featured">Sort: Featured</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="thrill">Highest Thrill Rating</option>
                    </select>
                  </div>
                </div>
              </div>
            </search>

            {/* 3D Tilt Adventure Card Grid */}
            {filteredAdventures.length === 0 ? (
              <div className="rounded-3xl border border-[#E7E2D8] bg-white p-10 text-center">
                <p className="font-display text-lg font-bold text-[#0F172A]">
                  No thrills match your current filter
                </p>
                <p className="mt-1 text-sm text-[#475569]">
                  Try clearing your search or switching back to all Indian adventure categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedState('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#111827] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#1F2937]"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredAdventures.map((adventure, idx) => (
                  <AdventureCard3D
                    key={adventure.id}
                    adventure={adventure}
                    index={idx}
                    isSaved={bucket.isSaved(adventure.id)}
                    isCompleted={bucket.getStatus(adventure.id) === 'completed'}
                    onToggleSave={bucket.toggleSave}
                    onExplore3D={handleExplore3D}
                    onBookNow={setBookingAdventure}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bucket List Progress Banner */}
        <section className="bg-[#FAF8F4] pb-2 pt-2">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/85 bg-white/95 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.07)] ring-1 ring-[#E7E2D8]/80 backdrop-blur-md sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-xl flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0F766E]">
                  Live Bucket List Tracker
                </p>
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#111827] sm:text-2xl">
                  {bucket.completedCount} of {bucket.totalCatalogCount} Indian Thrills Unlocked
                </h2>
                <p className="text-sm text-[#475569]">
                  Current saved budget:{' '}
                  <strong className="text-[#111827]">{formatINR(bucket.totalBudgetInr)}</strong>{' '}
                  across {bucket.savedCount} saved destination{bucket.savedCount === 1 ? '' : 's'}.
                </p>
                <div className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-black/[0.04]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F766E] to-[#14B8A6] transition-all duration-500"
                    style={{
                      width: `${Math.max(bucket.completionPct, bucket.completedCount > 0 ? 8 : 0)}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#111827] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(17,24,39,0.2)] transition hover:-translate-y-0.5 hover:bg-[#1F2937] hover:shadow-[0_14px_32px_rgba(17,24,39,0.25)] active:scale-[0.98]"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Open My Bucket List
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-[#E4DED4] bg-[#F3EFE8] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-semibold tracking-[-0.02em] text-[#111827]">
              Bharat <span className="text-[#0F766E]">Thrill</span>
            </p>
            <p className="mt-1 text-[#475569]">
              Verified adventure operators across 8 Indian states · Transparent INR pricing
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="text-[11px] font-medium tracking-wide text-[#64748B]">
              ATOAI · SANZ · PADI Partner Network
            </span>
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-4 font-medium">
              <a href="#india-map" className="text-[#475569] transition hover:text-[#0F766E]">
                3D Map
              </a>
              <a href="#thrill-studio" className="text-[#475569] transition hover:text-[#0F766E]">
                3D Previews
              </a>
              <a href="#explorer" className="text-[#475569] transition hover:text-[#0F766E]">
                Explore
              </a>
              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="text-[#475569] transition hover:text-[#0F766E]"
              >
                Bucket List
              </button>
            </nav>
          </div>
        </div>
      </footer>

      {/* Persistent Bucket List Drawer (<dialog>) */}
      <BucketListDrawer
        isOpen={bucketDrawerOpen}
        onClose={() => setBucketDrawerOpen(false)}
        items={bucket.items}
        completedCount={bucket.completedCount}
        totalCatalogCount={bucket.totalCatalogCount}
        completionPct={bucket.completionPct}
        totalBudgetInr={bucket.totalBudgetInr}
        plannedBudgetInr={bucket.plannedBudgetInr}
        onToggleStatus={bucket.toggleStatus}
        onRemoveItem={bucket.removeItem}
        onBookItem={(adv) => {
          setBucketDrawerOpen(false);
          setBookingAdventure(adv);
        }}
        onAddStarter={(id) => bucket.addIfMissing(id, 'planned')}
      />

      {/* Interactive Booking Modal + Digital Boarding Pass (<dialog>) */}
      <BookingModal
        adventure={bookingAdventure}
        onClose={() => setBookingAdventure(null)}
        onMarkUnlocked={(id) => bucket.addIfMissing(id, 'completed')}
      />
      </div>
    </>
  );
}

export default App;
