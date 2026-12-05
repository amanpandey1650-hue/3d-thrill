import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Anchor,
  Bookmark,
  Compass,
  Filter,
  Flame,
  MapPin,
  Mountain,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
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
    id: 'bungee',
    label: 'Bungee Jumping',
    location: 'Rishikesh · 83m',
    headline: '83m Cantilever Canyon Bungee Physics',
    description:
      'Watch real-time harmonic spring-damper rebound dynamics above the Hall River gorge before stepping onto India’s highest fixed jump deck.',
    telemetry: [
      { label: 'Drop Height', value: '83 Meters' },
      { label: 'Freefall Speed', value: '~95 km/h' },
      { label: 'Safety Standard', value: 'SANZ Triple-Cord' },
    ],
    featuredAdventureId: 'rishikesh-bungee-83m',
    icon: Mountain,
  },
  {
    id: 'rafting',
    label: 'River Rafting',
    location: 'Ganga / Kolad',
    headline: 'Grade-IV White-Water Rapid Hydrodynamics',
    description:
      'Explore an undulating 3D wave heightfield with whitewater spray particles and a buoyancy-balanced expedition raft riding the crests.',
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
    headline: 'Dhauladhar Thermal Soaring Flight Path',
    description:
      'Track a cambered 9-cell tandem glider wing banking cleanly along a figure-eight ridge lift trajectory with wingtip wind trails.',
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
    headline: 'Andaman Reef Caustics & Marine Ecosystem',
    description:
      'Descend beneath sunlit tropical ocean rays surrounded by branching staghorn corals, rising oxygen bubbles, and schools of reef fish.',
    telemetry: [
      { label: 'Dive Depth', value: '12m – 18m' },
      { label: 'Visibility', value: '25 Meters' },
      { label: 'Certification', value: 'PADI / SSI 1:1' },
    ],
    featuredAdventureId: 'havelock-scuba-diving',
    icon: Anchor,
  },
];

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const effectivePaused = prefersReducedMotion || motionPaused;

  const [selectedHubId, setSelectedHubId] = useState<string | null>(null);
  const [mapResetTrigger, setMapResetTrigger] = useState<number>(0);

  const [activeDiorama, setActiveDiorama] = useState<DioramaType>('bungee');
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

  return (
    <>
      <AnimatePresence>
        {showIntro && <RiverRaftingIntro key="intro" onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      <div className="min-h-screen bg-[#FAF8F4] text-[#111827]">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-50 rounded-lg bg-[#111827] px-4 py-2 text-sm font-bold text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Sticky White Editorial Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E7E2D8] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#india-map"
            className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#111827] text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block font-display text-lg font-black tracking-tight text-[#111827]">
                BharatThrill <span className="text-[#0F766E]">3D</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                India Bucketlist Studio
              </span>
            </div>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm font-semibold md:flex">
            <a href="#india-map" className="text-[#334155] transition hover:text-[#0F766E]">
              3D India Map
            </a>
            <a href="#thrill-studio" className="text-[#334155] transition hover:text-[#0F766E]">
              3D Thrill Studio
            </a>
            <a href="#explorer" className="text-[#334155] transition hover:text-[#0F766E]">
              Explore Adventures
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
              title={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
              className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111827] transition hover:bg-[#FAF8F4] sm:inline-flex"
            >
              {effectivePaused ? (
                <Play className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
              )}
              <span>{effectivePaused ? 'Play 3D' : 'Pause 3D'}</span>
            </button>

            <button
              type="button"
              onClick={() => setBucketDrawerOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-bold text-[#111827] transition hover:bg-[#FAF8F4] sm:text-sm"
            >
              <Bookmark className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              <span>Bucket List</span>
              <span className="rounded-md bg-[#111827] px-2 py-0.5 font-mono text-xs font-extrabold text-white">
                {bucket.savedCount}
              </span>
              <span className="hidden border-l border-[#E2DDD3] pl-2 font-mono text-xs font-bold text-[#0F766E] lg:inline">
                {formatINR(bucket.totalBudgetInr)}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* ---------------------------------------------------------------- */}
        {/* HERO SECTION: OCEAN MIST 3D MAP OF INDIA (WARM LIMESTONE PAGE)   */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="india-map"
          aria-labelledby="hero-title"
          className="bg-[#FAF8F4] pb-12 pt-6"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-[#E7E2D8] bg-[radial-gradient(ellipse_at_60%_48%,#E8F4F8_0%,#CEE6F2_100%)] shadow-[0_8px_30px_rgb(15,23,42,0.06)]">
              {/* 3D Canvas Stage */}
              <div className="relative h-[520px] w-full sm:h-[580px] lg:h-[660px]">
                <IndiaMap3D
                  selectedHubId={selectedHubId}
                  onSelectHub={handleSelectHub}
                  resetTrigger={mapResetTrigger}
                  pausedMotion={effectivePaused}
                />

                {/* Top-left Frosted White Hero Overlay Card */}
                <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex flex-col gap-2.5 sm:left-5 sm:top-5 lg:max-w-[365px]">
                  <div className="pointer-events-auto inline-flex w-fit items-center gap-2 rounded-full border border-[#CBE7E2] bg-[#EDF7F5] px-3 py-1 text-[11px] font-bold text-[#0F766E] shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span>Interactive 3D India · 8 Thrill Hubs</span>
                  </div>

                  <div className="pointer-events-auto rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-xl sm:p-5">
                    <h1
                      id="hero-title"
                      className="font-display text-2xl font-black leading-tight tracking-tight text-[#111827] sm:text-3xl"
                    >
                      India&apos;s Wildest{' '}
                      <span className="text-[#0F766E]">Bucket-List Thrills</span> in 3D
                    </h1>
                    <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">
                      Orbit across India from Ladakh&apos;s frozen passes to Andaman coral reefs.
                      Click any beacon to fly the camera and preview thrills.
                    </p>
                    <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                      <a
                        href="#thrill-studio"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#111827] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        3D Dioramas
                      </a>
                      <button
                        type="button"
                        onClick={handleResetMap}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-bold text-[#111827] transition hover:bg-slate-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                        Reset Overview
                      </button>
                    </div>
                  </div>
                </div>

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

                {/* Bottom Frosted White "Fly to Hub" Pill Bar */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 px-4 sm:px-6">
                  <div className="pointer-events-auto flex items-center gap-2 overflow-x-auto rounded-2xl border border-[#E7E2D8] bg-white/95 p-2 shadow-lg backdrop-blur-md">
                    <span className="hidden shrink-0 items-center gap-1.5 pl-2 text-xs font-semibold text-[#475569] sm:inline-flex">
                      <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                      Fly to Hub:
                    </span>
                    {ADVENTURE_HUBS.map((hub) => {
                      const active = hub.id === selectedHubId;
                      return (
                        <button
                          key={hub.id}
                          type="button"
                          onClick={() => handleSelectHub(hub)}
                          aria-pressed={active}
                          className={`group inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border border-[#CBE7E2] bg-[#EDF7F5] font-bold text-[#111827] shadow-sm'
                              : 'border border-transparent bg-transparent text-[#475569] hover:border-slate-200 hover:bg-slate-50 hover:text-[#111827]'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full transition-colors ${
                              active
                                ? 'bg-[#0F766E]'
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
          className="border-y border-[#E7E2D8] bg-[#F3EFE8] py-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#CBE7E2] bg-[#EDF7F5] px-3 py-1 text-xs font-bold text-[#0F766E]">
                  <Flame className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Live Procedural 3D Scenes
                </div>
                <h2
                  id="studio-heading"
                  className="font-display text-3xl font-black tracking-tight text-[#111827] sm:text-4xl"
                >
                  3D Thrill Preview Studio
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#475569]">
                  Inspect each flagship experience in sunlit interactive 3D before you book. Drag to
                  orbit and scroll to zoom inside every diorama.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDioramaResetTrigger((n) => n + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  Reset Camera
                </button>
                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E2DDD3] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition hover:bg-slate-50"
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
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#111827] bg-white shadow-[0_8px_30px_rgb(15,23,42,0.06)]'
                        : 'border-[#E7E2D8] bg-white text-[#475569] hover:border-[#D6CFC2]'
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
              <div className="relative h-[380px] overflow-hidden rounded-3xl border border-[#E7E2D8] bg-[#E0F2FE] shadow-[0_8px_30px_rgb(15,23,42,0.06)] sm:h-[460px] lg:col-span-8">
                <AdventureDiorama3D
                  activeDiorama={activeDiorama}
                  paused={effectivePaused}
                  cameraResetTrigger={dioramaResetTrigger}
                />
                <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-[#E7E2D8] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#475569] shadow-sm backdrop-blur-md">
                  Drag to rotate · Scroll to zoom
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[#E7E2D8] bg-white p-6 shadow-[0_8px_30px_rgb(15,23,42,0.06)] lg:col-span-4">
                <div className="space-y-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#CBE7E2] bg-[#EDF7F5] px-3 py-1 text-xs font-bold text-[#0F766E]">
                      {activeDioramaMeta.location}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-extrabold text-[#111827]">
                      {activeDioramaMeta.headline}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                      {activeDioramaMeta.description}
                    </p>
                  </div>

                  <dl className="space-y-2.5 rounded-2xl border border-[#E7E2D8] bg-[#FAF8F4] p-4">
                    {activeDioramaMeta.telemetry.map((item) => (
                      <div key={item.label} className="flex items-center justify-between text-xs">
                        <dt className="font-medium text-[#64748B]">{item.label}</dt>
                        <dd className="font-mono font-bold text-[#111827]">{item.value}</dd>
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
                    <span className="font-display text-2xl font-extrabold text-[#111827]">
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
                  className="mt-1 font-display text-3xl font-black tracking-tight text-[#111827] sm:text-4xl"
                >
                  Explore Indian Bucket-List Thrills
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-semibold text-[#111827] transition hover:border-[#D6CFC2] hover:bg-[#F3EFE8]"
              >
                <Sparkles className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>
                  {bucket.completedCount} of {bucket.totalCatalogCount} Thrills Unlocked
                </span>
              </button>
            </div>

            {/* Search & Filter Controls */}
            <search className="mb-8 rounded-2xl border border-[#E7E2D8] bg-[#F3EFE8] p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Category Pills */}
                <div
                  className="flex flex-wrap items-center gap-2"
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
                        className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-[#111827] text-white shadow-sm'
                            : 'border border-[#E7E2D8] bg-white text-[#475569] hover:border-slate-300 hover:text-[#111827]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input, State Filter, Sort */}
                <div className="grid gap-3 sm:grid-cols-3 lg:w-[560px]">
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
                      placeholder="Search Goa, Bungee, Ladakh..."
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400"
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
                        className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-[#0F172A]"
                      >
                        {availableStates.map((st) => (
                          <option key={st} value={st}>
                            {st === 'All' ? 'All States / Regions' : st}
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
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A]"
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

        {/* Bucket List Progress Banner (Soft Sand #F3EFE8) */}
        <section className="border-t border-[#E7E2D8] bg-[#F3EFE8] py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#E7E2D8] bg-white p-6 shadow-[0_8px_30px_rgb(15,23,42,0.06)] sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-xl flex-1 space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-[#0F766E]">
                  Live Bucket List Tracker
                </p>
                <h2 className="font-display text-2xl font-black text-[#111827]">
                  {bucket.completedCount} of {bucket.totalCatalogCount} Indian Thrills Unlocked
                </h2>
                <p className="text-sm text-[#475569]">
                  Current saved budget:{' '}
                  <strong className="text-[#111827]">{formatINR(bucket.totalBudgetInr)}</strong>{' '}
                  across {bucket.savedCount} saved destination{bucket.savedCount === 1 ? '' : 's'}.
                </p>
                <div className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#0F766E] transition-all duration-500"
                    style={{
                      width: `${Math.max(bucket.completionPct, bucket.completedCount > 0 ? 8 : 0)}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-lg bg-[#111827] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Open My Bucket List
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7E2D8] bg-[#FAF8F4] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#64748B] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-bold text-[#111827]">
              BharatThrill <span className="text-[#0F766E]">3D</span>
            </p>
            <p className="mt-0.5 text-[#475569]">
              Procedural 3D Adventure & Bucket-List Planner across India · SANZ, IRF, APPI & PADI
              certified partner guides.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <a href="#india-map" className="text-[#475569] hover:text-[#0F766E]">
              3D India Map
            </a>
            <a href="#thrill-studio" className="text-[#475569] hover:text-[#0F766E]">
              3D Studio
            </a>
            <a href="#explorer" className="text-[#475569] hover:text-[#0F766E]">
              All Thrills
            </a>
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
