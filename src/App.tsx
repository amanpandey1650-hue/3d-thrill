import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Anchor,
  Bookmark,
  ChevronDown,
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
import { BookingPrefillConfig, ExperienceDetailView } from './components/ExperienceDetailView';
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

function parseDetailIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/thrill\/([a-z0-9-]+)$/i);
  if (!match) return null;
  const id = match[1];
  return ADVENTURES.some((a) => a.id === id) ? id : null;
}

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [motionPaused, setMotionPaused] = useState<boolean>(false);
  const effectivePaused = prefersReducedMotion || motionPaused;

  const [navScrolled, setNavScrolled] = useState<boolean>(false);
  const [activeSection, setActiveSection] = useState<'home' | 'india-map' | 'thrill-studio' | 'explorer'>('home');
  const [heroSlideIndex, setHeroSlideIndex] = useState<number>(0);
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(parseDetailIdFromHash);
  const savedScrollYRef = useRef<number>(0);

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
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefillConfig | null>(null);

  const bucket = useBucketList();

  const selectedDetailAdventure = useMemo(
    () => (selectedDetailId ? ADVENTURES.find((a) => a.id === selectedDetailId) ?? null : null),
    [selectedDetailId]
  );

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

  const scrollToSectionAfterReturn = (sectionId: string) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });
  };

  const handleOpenDetail = (adventure: Adventure) => {
    savedScrollYRef.current = window.scrollY;
    setSelectedDetailId(adventure.id);
    if (window.location.hash !== `#/thrill/${adventure.id}`) {
      window.history.pushState({ thrillId: adventure.id }, '', `#/thrill/${adventure.id}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleCloseDetail = (targetSectionId?: string) => {
    setSelectedDetailId(null);
    if (window.location.hash.startsWith('#/thrill/')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    if (targetSectionId) {
      scrollToSectionAfterReturn(targetSectionId);
      return;
    }
    const restoreY = savedScrollYRef.current;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
      });
    });
  };

  const handleExplore3D = (adventure: Adventure) => {
    setSelectedHubId(adventure.hubId);
    setActiveDiorama(adventure.dioramaType);
    if (selectedDetailId) {
      handleCloseDetail('thrill-studio');
      return;
    }
    const el = document.getElementById('thrill-studio');
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleNavAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: 'home' | 'india-map' | 'thrill-studio' | 'explorer'
  ) => {
    if (selectedDetailId) {
      e.preventDefault();
      handleCloseDetail(sectionId);
    }
  };

  const handleNavSearchClick = () => {
    if (selectedDetailId) {
      handleCloseDetail('explorer');
    } else {
      const el = document.getElementById('explorer');
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }
    window.setTimeout(
      () => {
        document.getElementById('adventure-search')?.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 60 : 520
    );
  };

  useEffect(() => {
    const handleHashOrPop = () => {
      const nextId = parseDetailIdFromHash();
      setSelectedDetailId((prev) => {
        if (prev && !nextId) {
          const restoreY = savedScrollYRef.current;
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              window.scrollTo({ top: restoreY, behavior: 'auto' });
            });
          });
        } else if (!prev && nextId) {
          savedScrollYRef.current = window.scrollY;
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return nextId;
      });
    };

    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  useEffect(() => {
    if (selectedDetailId) {
      setActiveSection('explorer');
      return;
    }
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
  }, [selectedDetailId]);

  return (
    <>
      <AnimatePresence>
        {showIntro && <RiverRaftingIntro key="intro" onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      <div className="min-h-screen bg-[#0F181E] text-[#F8FAFC]">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-lg bg-[#3572EF] px-4 py-2 text-sm font-bold text-white shadow-lg"
      >
        Skip to main content
      </a>

      {/* Floating Transparent -> Dark Slate Frosted Glass Navbar */}
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
          navScrolled || selectedDetailAdventure
            ? 'border-b border-white/[0.08] bg-[rgba(20,30,38,0.88)] shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md'
            : 'bg-gradient-to-b from-[#0F181E]/85 to-transparent'
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-4 px-4 py-3.5 sm:px-6 md:grid-cols-3 lg:px-8">
          {/* Left: Compact Bharat Thrill Logo Mark + Clean White Wordmark */}
          <a
            href="#home"
            onClick={(e) => handleNavAnchorClick(e, 'home')}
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
                  onClick={(e) => handleNavAnchorClick(e, item.id)}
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

          {/* Right: Circular Search Icon + Clean Bucket List Trigger */}
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleNavSearchClick}
              aria-label="Search destinations"
              title="Search destinations"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-[#202F3A]/90 text-[#F8FAFC] shadow-md transition hover:scale-105 hover:bg-[#273946] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setBucketDrawerOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-white/[0.12] bg-[#202F3A]/85 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] backdrop-blur-sm transition hover:bg-[#273946] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF] sm:text-sm"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
              <span className="hidden sm:inline">Bucket List</span>
              <span className="rounded bg-[#3572EF] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
                {bucket.savedCount}
              </span>
              <span className="hidden border-l border-white/[0.14] pl-2 font-mono text-xs font-semibold tabular-nums text-[#F8FAFC] lg:inline">
                {formatINR(bucket.totalBudgetInr)}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {selectedDetailAdventure ? (
          <ExperienceDetailView
            adventure={selectedDetailAdventure}
            isSaved={bucket.isSaved(selectedDetailAdventure.id)}
            isCompleted={bucket.getStatus(selectedDetailAdventure.id) === 'completed'}
            onBack={() => handleCloseDetail()}
            onToggleSave={bucket.toggleSave}
            onExplore3D={handleExplore3D}
            onBookNow={(adv, config) => {
              setBookingPrefill(config);
              setBookingAdventure(adv);
            }}
          />
        ) : (
          <>
        {/* ---------------------------------------------------------------- */}
        {/* SECTION 1: FULL-BLEED CINEMATIC EXPEDITION HERO (100VH)           */}
        {/* ---------------------------------------------------------------- */}
        <CinematicHero
          activeIndex={heroSlideIndex}
          onActiveIndexChange={setHeroSlideIndex}
          isSaved={bucket.isSaved}
          onToggleSave={bucket.toggleSave}
          onOpenDetail={handleOpenDetail}
          onPreview3D={handleExplore3D}
        />

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 2: SUNLIT 3D EXPEDITION MAP ON DARK SLATE CANVAS         */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="india-map"
          aria-labelledby="map-section-title"
          className="border-t border-white/[0.06] bg-[#0F181E] pb-14 pt-12"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
                  INTERACTIVE TOPOGRAPHY
                </p>
                <h2
                  id="map-section-title"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl"
                >
                  Interactive 3D Expedition Map
                </h2>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Orbit across India from Ladakh&apos;s frozen passes to Andaman coral reefs and fly
                  straight to any beacon.
                </p>
              </div>
              <span className="rounded-lg border border-white/[0.09] bg-[#18242C] px-3 py-1.5 text-xs font-medium text-[#2DD4BF] shadow-sm">
                8 Verified Thrill Hubs · Live Sunlit Ocean
              </span>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#131E26] shadow-[0_24px_70px_-15px_rgba(0,0,0,0.65),0_0_50px_-18px_rgba(45,212,191,0.16)]">
              {/* 3D Canvas Stage */}
              <div className="relative h-[520px] w-full bg-[radial-gradient(ellipse_at_60%_48%,#E8F4F8_0%,#CEE6F2_100%)] sm:h-[580px] lg:h-[660px]">
                <IndiaMap3D
                  selectedHubId={selectedHubId}
                  onSelectHub={handleSelectHub}
                  resetTrigger={mapResetTrigger}
                  pausedMotion={effectivePaused}
                />

                {/* Top-left Compact Dark Slate Frosted Glass Map Guide Overlay */}
                <div className="pointer-events-auto absolute left-4 top-4 z-10 w-fit max-w-[270px] rounded-2xl border border-white/[0.12] bg-[rgba(15,24,30,0.82)] p-3.5 text-[#F8FAFC] shadow-[0_16px_40px_rgba(0,0,0,0.45)] backdrop-blur-md sm:p-4">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
                    8 THRILL HUBS · INTERACTIVE 3D
                  </p>
                  <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-[#F8FAFC] sm:text-xl">
                    India&apos;s Wildest{' '}
                    <span className="text-[#2DD4BF]">Bucket-List</span> in 3D
                  </h3>
                  <p className="mb-3 mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    Click any pin to fly in &amp; preview thrills.
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href="#thrill-studio"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#3572EF] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#2563EB] hover:shadow-md active:scale-[0.98]"
                    >
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      3D Dioramas
                    </a>
                    <button
                      type="button"
                      onClick={handleResetMap}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#202F3A] px-2.5 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:-translate-y-0.5 hover:bg-[#273946] active:scale-[0.98]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                      Reset
                    </button>
                  </div>
                </div>

                {/* Top-right Dark Translucent Pause 3D Control inside Map Container */}
                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  aria-label={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
                  title={effectivePaused ? 'Resume 3D animations' : 'Pause 3D animations'}
                  className={`pointer-events-auto absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[rgba(15,24,30,0.82)] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-[#202F3A] ${
                    selectedHub ? 'lg:right-[408px]' : ''
                  }`}
                >
                  {effectivePaused ? (
                    <Play className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                  )}
                  <span>{effectivePaused ? 'Play 3D' : 'Pause 3D'}</span>
                </button>

                {/* Right-side Dark Slate Experience Preview Drawer (Desktop overlay) */}
                {selectedHub && (
                  <div className="pointer-events-auto absolute bottom-16 right-5 top-5 z-20 hidden lg:block">
                    <ExperiencePreviewPanel
                      hub={selectedHub}
                      hubAdventures={selectedHubAdventures}
                      isSaved={bucket.isSaved}
                      onToggleSave={bucket.toggleSave}
                      onOpenDiorama={handleExplore3D}
                      onBookNow={(adv) => {
                        setBookingPrefill(null);
                        setBookingAdventure(adv);
                      }}
                      onOpenDetail={handleOpenDetail}
                      onClose={() => setSelectedHubId(null)}
                    />
                  </div>
                )}

                {/* Bottom Floating Dark Translucent Glass "Fly to Hub" Dock */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-10 px-4 sm:px-6">
                  <div className="pointer-events-auto mx-auto flex w-fit max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.12] bg-[rgba(15,24,30,0.78)] p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-md no-scrollbar">
                    <span className="hidden shrink-0 items-center gap-1.5 pl-2.5 pr-1 text-xs font-semibold text-[#94A3B8] sm:inline-flex">
                      <MapPin className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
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
                              ? 'bg-[#3572EF] font-semibold text-white shadow-sm'
                              : 'bg-transparent text-[#F8FAFC]/85 hover:bg-[#202F3A] hover:text-white'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full transition-colors ${
                              active
                                ? 'bg-[#2DD4BF]'
                                : 'bg-[#94A3B8] group-hover:bg-[#2DD4BF]'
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
                <div className="border-t border-white/[0.09] bg-[#131E26] p-4 lg:hidden">
                  <ExperiencePreviewPanel
                    hub={selectedHub}
                    hubAdventures={selectedHubAdventures}
                    isSaved={bucket.isSaved}
                    onToggleSave={bucket.toggleSave}
                    onOpenDiorama={handleExplore3D}
                    onBookNow={(adv) => {
                      setBookingPrefill(null);
                      setBookingAdventure(adv);
                    }}
                    onOpenDetail={handleOpenDetail}
                    onClose={() => setSelectedHubId(null)}
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION B: 3D THRILL PREVIEW STUDIO (#111B22)                    */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="thrill-studio"
          aria-labelledby="studio-heading"
          className="border-y border-white/[0.06] bg-[#111B22] py-14"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
                  INTERACTIVE 3D PREVIEW
                </p>
                <h2
                  id="studio-heading"
                  className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl"
                >
                  Preview the Thrill Before You Go
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#94A3B8]">
                  Explore terrain, drop heights, and water conditions in 3D before booking.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDioramaResetTrigger((n) => n + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1C2A34] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#273946]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  Reset Camera
                </button>
                <button
                  type="button"
                  onClick={() => setMotionPaused((p) => !p)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#1C2A34] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#273946]"
                >
                  {effectivePaused ? (
                    <Play className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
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
                        ? '-translate-y-0.5 border-[#2DD4BF]/60 bg-[#1F313D] shadow-[0_16px_38px_rgba(0,0,0,0.35),0_0_24px_rgba(45,212,191,0.12)] ring-1 ring-[#2DD4BF]/30'
                        : 'border-white/[0.09] bg-[#18242C] text-[#94A3B8] hover:-translate-y-0.5 hover:border-white/[0.16] hover:bg-[#1F2D37]'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${
                        selected
                          ? 'bg-[#3572EF] text-white'
                          : 'bg-[#202F3A] text-[#2DD4BF]'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate font-display text-sm font-bold text-[#F8FAFC]">
                        {tab.label}
                      </span>
                      <span className="block truncate text-xs text-[#94A3B8]">{tab.location}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Diorama Viewport + Telemetry Card */}
            <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
              <div className="relative h-[380px] overflow-hidden rounded-3xl border border-white/[0.12] bg-[#131E26] shadow-[0_24px_55px_-12px_rgba(0,0,0,0.5)] sm:h-[460px] lg:col-span-8 lg:h-auto lg:min-h-[480px]">
                <AdventureDiorama3D
                  activeDiorama={activeDiorama}
                  paused={effectivePaused}
                  cameraResetTrigger={dioramaResetTrigger}
                />
                <div className="pointer-events-none absolute bottom-3 left-3 rounded-full border border-white/[0.12] bg-[rgba(15,24,30,0.82)] px-3 py-1 text-[11px] font-medium text-[#F8FAFC] shadow-sm backdrop-blur-md">
                  Drag to rotate · Scroll to zoom
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)] lg:col-span-4">
                <div className="space-y-4">
                  <div>
                    <span className="inline-block rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 px-3 py-1 text-xs font-semibold text-[#2DD4BF]">
                      {activeDioramaMeta.location}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-2xl">
                      {activeDioramaMeta.headline}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                      {activeDioramaMeta.description}
                    </p>
                  </div>

                  <dl className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#131E26] px-4 py-1.5">
                    {activeDioramaMeta.telemetry.map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2.5 text-xs">
                        <dt className="font-medium text-[#94A3B8]">{item.label}</dt>
                        <dd className="font-mono font-semibold text-[#F8FAFC]">{item.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex items-start gap-2 rounded-xl border border-[#2DD4BF]/25 bg-[#2DD4BF]/10 p-3 text-xs font-medium text-[#2DD4BF]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                    <span>{featuredDioramaAdventure.safetyNotes[0]}</span>
                  </div>
                </div>

                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-[#94A3B8]">Flagship Pass</span>
                    <span className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                      {formatINR(featuredDioramaAdventure.priceInr)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => bucket.toggleSave(featuredDioramaAdventure.id)}
                      aria-pressed={bucket.isSaved(featuredDioramaAdventure.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#202F3A] px-3 py-2 text-xs font-bold text-[#F8FAFC] transition hover:bg-[#273946]"
                    >
                      <Bookmark
                        className="h-4 w-4 text-[#2DD4BF]"
                        fill={bucket.isSaved(featuredDioramaAdventure.id) ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      {bucket.isSaved(featuredDioramaAdventure.id) ? 'Saved' : 'Save Thrill'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBookingPrefill(null);
                        setBookingAdventure(featuredDioramaAdventure);
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#3572EF] px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#2563EB] hover:shadow-md"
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
        {/* SECTION C: EXPERIENCE EXPLORER & 3D TILT CARDS (#0F181E)         */}
        {/* ---------------------------------------------------------------- */}
        <section id="explorer" aria-labelledby="explorer-heading" className="bg-[#0F181E] py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#2DD4BF]">
                  Curated Pan-India Catalog
                </p>
                <h2
                  id="explorer-heading"
                  className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl"
                >
                  Explore Indian Bucket-List Thrills
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/[0.09] bg-[#18242C] px-4 py-2 text-xs font-semibold text-[#F8FAFC] shadow-sm transition hover:border-white/[0.16] hover:bg-[#202F3A]"
              >
                <span className="h-2 w-2 rounded-full bg-[#2DD4BF]" aria-hidden="true" />
                <span>
                  {bucket.completedCount} of {bucket.totalCatalogCount} Thrills Unlocked
                </span>
              </button>
            </div>

            {/* Dark Slate Glass Search & Filter Dock */}
            <search className="mb-8 rounded-2xl border border-white/[0.09] bg-[#18242C] p-4 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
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
                            ? 'bg-[#3572EF] text-white shadow-sm'
                            : 'border border-white/[0.08] bg-[#202F3A] text-[#94A3B8] hover:bg-[#273946] hover:text-[#F8FAFC]'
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
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                      aria-hidden="true"
                    />
                    <input
                      id="adventure-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search Goa, Bungee..."
                      className="h-[42px] w-full rounded-xl border border-white/[0.12] bg-[#1F2E38] pl-9 pr-3 text-sm text-[#F8FAFC] transition placeholder:text-[#94A3B8] focus:border-[#2DD4BF] focus:bg-[#202F3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="state-filter" className="visually-hidden">
                      Filter by Indian state or union territory
                    </label>
                    <div className="relative">
                      <Filter
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                      <select
                        id="state-filter"
                        value={selectedState}
                        onChange={(e) => setSelectedState(e.target.value)}
                        className="custom-select h-[42px] w-full appearance-none rounded-xl border border-white/[0.12] bg-[#1F2E38] py-2 pl-9 pr-9 text-sm leading-normal text-[#F8FAFC] transition focus:border-[#2DD4BF] focus:bg-[#202F3A] focus:outline-none"
                      >
                        {availableStates.map((st) => (
                          <option key={st} value={st}>
                            {st === 'All' ? 'All States' : st}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sort-select" className="visually-hidden">
                      Sort adventures
                    </label>
                    <div className="relative">
                      <select
                        id="sort-select"
                        value={sortBy}
                        onChange={(e) =>
                          setSortBy(
                            e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'thrill'
                          )
                        }
                        className="custom-select h-[42px] w-full appearance-none rounded-xl border border-white/[0.12] bg-[#1F2E38] py-2 pl-3.5 pr-9 text-sm leading-normal text-[#F8FAFC] transition focus:border-[#2DD4BF] focus:bg-[#202F3A] focus:outline-none"
                      >
                        <option value="featured">Sort: Featured</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="thrill">Highest Thrill Rating</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </search>

            {/* 3D Tilt Adventure Card Grid */}
            {filteredAdventures.length === 0 ? (
              <div className="rounded-3xl border border-white/[0.09] bg-[#18242C] p-10 text-center shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                <p className="font-display text-lg font-bold text-[#F8FAFC]">
                  No thrills match your current filter
                </p>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Try clearing your search or switching back to all Indian adventure categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedState('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#3572EF] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2563EB]"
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
                    onBookNow={(adv) => {
                      setBookingPrefill(null);
                      setBookingAdventure(adv);
                    }}
                    onOpenDetail={handleOpenDetail}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bucket List Progress Banner */}
        <section className="bg-[#0F181E] pb-4 pt-2">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/[0.09] bg-[#18242C] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-xl flex-1 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#2DD4BF]">
                  Live Bucket List Tracker
                </p>
                <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-2xl">
                  {bucket.completedCount} of {bucket.totalCatalogCount} Indian Thrills Unlocked
                </h2>
                <p className="text-sm text-[#94A3B8]">
                  Current saved budget:{' '}
                  <strong className="text-[#F8FAFC]">{formatINR(bucket.totalBudgetInr)}</strong>{' '}
                  {`across ${bucket.savedCount} saved ${
                    bucket.savedCount === 1 ? 'destination' : 'destinations'
                  }.`}
                </p>
                <div className="h-2.5 w-full max-w-md overflow-hidden rounded-full bg-[#131E26] ring-1 ring-inset ring-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#3572EF] to-[#2DD4BF] transition-all duration-500"
                    style={{
                      width: `${Math.max(bucket.completionPct, bucket.completedCount > 0 ? 8 : 0)}%`,
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#3572EF] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(53,114,239,0.28)] transition hover:-translate-y-0.5 hover:bg-[#2563EB] active:scale-[0.98]"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                Open My Bucket List
              </button>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <footer className="mt-14 border-t border-white/[0.06] bg-[#131E26] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-semibold tracking-[-0.02em] text-[#F8FAFC]">
              Bharat <span className="text-[#2DD4BF]">Thrill</span>
            </p>
            <p className="mt-1 text-[#94A3B8]">
              Verified adventure operators across 8 Indian states · Transparent INR pricing
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="text-[11px] font-medium tracking-wide text-[#94A3B8]">
              ATOAI · SANZ · PADI Partner Network
            </span>
            <nav aria-label="Footer" className="flex flex-wrap items-center gap-4 font-medium">
              <a
                href="#india-map"
                onClick={(e) => handleNavAnchorClick(e, 'india-map')}
                className="text-[#94A3B8] transition hover:text-[#2DD4BF]"
              >
                3D Map
              </a>
              <a
                href="#thrill-studio"
                onClick={(e) => handleNavAnchorClick(e, 'thrill-studio')}
                className="text-[#94A3B8] transition hover:text-[#2DD4BF]"
              >
                3D Previews
              </a>
              <a
                href="#explorer"
                onClick={(e) => handleNavAnchorClick(e, 'explorer')}
                className="text-[#94A3B8] transition hover:text-[#2DD4BF]"
              >
                Explore
              </a>
              <button
                type="button"
                onClick={() => setBucketDrawerOpen(true)}
                className="text-[#94A3B8] transition hover:text-[#2DD4BF]"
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
          setBookingPrefill(null);
          setBookingAdventure(adv);
        }}
        onAddStarter={(id) => bucket.addIfMissing(id, 'planned')}
      />

      {/* Interactive Booking Modal + Digital Boarding Pass (<dialog>) */}
      <BookingModal
        adventure={bookingAdventure}
        initialConfig={bookingPrefill}
        onClose={() => {
          setBookingAdventure(null);
          setBookingPrefill(null);
        }}
        onMarkUnlocked={(id) => bucket.addIfMissing(id, 'completed')}
      />
      </div>
    </>
  );
}

export default App;
