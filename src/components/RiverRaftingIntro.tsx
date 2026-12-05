import { useCallback, useEffect, useRef } from 'react';
import { motion, useIsPresent } from 'framer-motion';
import { Compass } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

export interface RiverRaftingIntroProps {
  onComplete: () => void;
}

const INTRO_DURATION_MS = 2800;

const SPRAY_DROPLETS = [
  { id: 'd1', cx: 145, cy: 158, r: 3.2, dx: -38, dy: -16, delay: 0.1 },
  { id: 'd2', cx: 156, cy: 164, r: 2.5, dx: -44, dy: -22, delay: 0.35 },
  { id: 'd3', cx: 140, cy: 166, r: 2.0, dx: -30, dy: -12, delay: 0.6 },
  { id: 'd4', cx: 164, cy: 168, r: 2.8, dx: -42, dy: -14, delay: 0.85 },
  { id: 'd5', cx: 294, cy: 160, r: 2.6, dx: -22, dy: -18, delay: 0.45 },
];

/**
 * Generates a tileable SVG sine-like crest path across [0..880] (two exact 440px viewport loops)
 * using an integer number of full cycles per 440px so `-50%` horizontal loop wraps seamlessly.
 */
function buildTileableWaveCrestPath(
  baseY: number,
  amplitude: number,
  cyclesPerViewport: number
): string {
  const halfPeriodsPerLoop = cyclesPerViewport * 2;
  const totalHalfPeriods = halfPeriodsPerLoop * 2;
  const stepX = (i: number) => Number(((i * 440) / halfPeriodsPerLoop).toFixed(2));

  const x1 = stepX(1);
  const cx = Number((x1 * 0.5).toFixed(2));
  let d = `M 0 ${baseY} Q ${cx} ${baseY - amplitude} ${x1} ${baseY}`;
  for (let i = 2; i <= totalHalfPeriods; i += 1) {
    d += ` T ${stepX(i)} ${baseY}`;
  }
  return d;
}

function buildTileableWaveAreaPath(
  baseY: number,
  amplitude: number,
  cyclesPerViewport: number
): string {
  return `${buildTileableWaveCrestPath(baseY, amplitude, cyclesPerViewport)} L 880 230 L 0 230 Z`;
}

const WAVE_BACK_AREA = buildTileableWaveAreaPath(128, 12, 2);
const WAVE_BACK_CREST = buildTileableWaveCrestPath(128, 12, 2);

const WAVE_MID_AREA = buildTileableWaveAreaPath(148, 14, 3);
const WAVE_MID_CREST = buildTileableWaveCrestPath(148, 14, 3);

const WAVE_FRONT_AREA = buildTileableWaveAreaPath(174, 15, 4);
const WAVE_FRONT_CREST = buildTileableWaveCrestPath(174, 15, 4);

export function RiverRaftingIntro({ onComplete }: RiverRaftingIntroProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPresent = useIsPresent();

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const hasCompletedRef = useRef(false);
  const prevOverflowRef = useRef<string | null>(null);

  const restoreScrollLock = useCallback(() => {
    if (prevOverflowRef.current !== null) {
      document.body.style.overflow = prevOverflowRef.current;
      prevOverflowRef.current = null;
    }
  }, []);

  const triggerComplete = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    restoreScrollLock();
    onCompleteRef.current();
  }, [restoreScrollLock]);

  useEffect(() => {
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const duration = prefersReducedMotion ? 1400 : INTRO_DURATION_MS;
    const timer = window.setTimeout(() => {
      triggerComplete();
    }, duration);

    return () => {
      window.clearTimeout(timer);
      restoreScrollLock();
    };
  }, [prefersReducedMotion, restoreScrollLock, triggerComplete]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="BharatThrill 3D river rafting introduction"
      initial={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden overscroll-contain bg-[#FAF8F4] px-4 ${
        isPresent ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle Skip Control (Top-Right) */}
      <button
        type="button"
        onClick={triggerComplete}
        className="absolute right-5 top-5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-[#F3EFE8] hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E] sm:right-8 sm:top-6"
      >
        Skip Intro →
      </button>

      {/* Main Centered Intro Stage */}
      <div className="flex flex-col items-center">
        {/* Animated River Diorama Viewport */}
        <div className="relative h-[220px] w-[340px] overflow-hidden rounded-3xl border border-[#E2DDD3] bg-gradient-to-b from-[#E6F3F7] to-[#D4ECF5] shadow-xl sm:w-[440px]">
          {/* Soft Sun Disc & Horizon Glow */}
          <svg
            viewBox="0 0 440 220"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="introSunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FDE68A" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#E6F3F7" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="352" cy="44" r="36" fill="url(#introSunGlow)" />
            <circle cx="352" cy="44" r="14" fill="#FFFBEB" opacity="0.95" />

            {/* Soft Drifting Sky Clouds */}
            <motion.g
              animate={
                prefersReducedMotion
                  ? undefined
                  : { x: [0, -18, 0] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              opacity="0.78"
            >
              <ellipse cx="96" cy="42" rx="28" ry="10" fill="#FFFFFF" />
              <ellipse cx="112" cy="36" rx="18" ry="9" fill="#FFFFFF" />
              <ellipse cx="242" cy="30" rx="22" ry="8" fill="#FFFFFF" />
            </motion.g>
          </svg>

          {/* Parallax Mountain Ridge Layer 1 (Far Himalayan Silhouettes #94B8B5) */}
          <motion.svg
            viewBox="0 0 880 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-[200%] max-w-none"
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 16, ease: 'linear', repeat: Infinity }}
          >
            <path
              d="M 0 132 L 45 78 L 92 104 L 146 62 L 204 102 L 265 70 L 328 108 L 385 74 L 440 132 L 485 78 L 532 104 L 586 62 L 644 102 L 705 70 L 768 108 L 825 74 L 880 132 L 880 220 L 0 220 Z"
              fill="#94B8B5"
              opacity="0.78"
            />
            {/* Delicate Snow Ridge Caps */}
            <path
              d="M 146 62 L 160 72 L 149 74 L 138 71 Z M 265 70 L 278 80 L 266 82 L 254 79 Z M 586 62 L 600 72 L 589 74 L 578 71 Z M 705 70 L 718 80 L 706 82 L 694 79 Z"
              fill="#F8FAFC"
              opacity="0.85"
            />
          </motion.svg>

          {/* Parallax Mountain Ridge Layer 2 (Near Canyon Hills #649E99) */}
          <motion.svg
            viewBox="0 0 880 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-[200%] max-w-none"
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 11, ease: 'linear', repeat: Infinity }}
          >
            <path
              d="M 0 136 Q 55 96 112 116 T 224 98 T 334 114 T 440 136 Q 495 96 552 116 T 664 98 T 774 114 T 880 136 L 880 220 L 0 220 Z"
              fill="#649E99"
              opacity="0.88"
            />
          </motion.svg>

          {/* River Rapid Layer 1 (Deep Himalayan Pine Current #0F766E) */}
          <motion.svg
            viewBox="0 0 880 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-[200%] max-w-none"
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 3.4, ease: 'linear', repeat: Infinity }}
          >
            <path d={WAVE_BACK_AREA} fill="#0F766E" />
            <path
              d={WAVE_BACK_CREST}
              fill="none"
              stroke="#CCFBF1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="18 22 9 18"
              opacity="0.55"
            />
          </motion.svg>

          {/* River Rapid Layer 2 (Mid Turquoise Current #14B8A6) */}
          <motion.svg
            viewBox="0 0 880 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-[200%] max-w-none"
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 2.1, ease: 'linear', repeat: Infinity }}
          >
            <path d={WAVE_MID_AREA} fill="#14B8A6" />
            <path
              d={WAVE_MID_CREST}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="24 18 12 20"
              opacity="0.72"
            />
          </motion.svg>

          {/* Centerpiece: Animated 2.5D Adventure Rafting Boat, Rafters & Spray */}
          <svg
            viewBox="0 0 440 220"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <motion.g
              initial={
                prefersReducedMotion
                  ? { x: 0, y: 0, opacity: 1 }
                  : { x: -175, y: 14, scale: 0.9, opacity: 0 }
              }
              animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Trailing White-Water Wake Streaks */}
              {!prefersReducedMotion && (
                <g>
                  <motion.path
                    d="M 105 168 Q 132 162 162 166"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                    animate={{ opacity: [0.25, 0.9, 0.25], x: [0, -14, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  <motion.path
                    d="M 90 175 Q 118 171 146 174"
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    animate={{ opacity: [0.3, 0.85, 0.3], x: [-6, -16, -6] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                  />
                  {SPRAY_DROPLETS.map((drop) => (
                    <motion.circle
                      key={drop.id}
                      cx={drop.cx}
                      cy={drop.cy}
                      r={drop.r}
                      fill="#FFFFFF"
                      initial={{ opacity: 0, x: 0, y: 0, scale: 0.7 }}
                      animate={{
                        opacity: [0, 0.95, 0],
                        x: [0, drop.dx],
                        y: [0, drop.dy, 4],
                        scale: [0.7, 1.15, 0.5],
                      }}
                      transition={{
                        duration: 0.95,
                        repeat: Infinity,
                        delay: drop.delay,
                        ease: 'easeOut',
                      }}
                    />
                  ))}
                </g>
              )}

              {/* Initial Entrance Splash Burst */}
              {!prefersReducedMotion && (
                <motion.g
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0, 0.95, 0], scale: [0.4, 1.25, 1.55] }}
                  transition={{ duration: 0.75, delay: 0.25, ease: 'easeOut' }}
                  style={{ transformOrigin: '235px 168px' }}
                >
                  <path
                    d="M 192 166 C 185 152, 174 146, 168 150 M 266 164 C 276 146, 290 144, 296 150 M 228 164 C 232 146, 240 142, 244 148"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </motion.g>
              )}

              {/* Rocking & Heaving Raft Hull */}
              <motion.g
                style={{ transformOrigin: '222px 154px' }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        rotate: [-5, 4, -3, 5, -2, -5],
                        y: [0, -8, 3, -6, 1, 0],
                      }
                }
                transition={{
                  duration: 1.75,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                {/* Far Side Gunwale Rim (2.5D Depth) */}
                <path
                  d="M 164 148 C 170 136, 276 136, 282 148"
                  fill="none"
                  stroke="#9F3923"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                {/* Recessed Interior Floor */}
                <ellipse cx="223" cy="150" rx="54" ry="12" fill="#111827" />

                {/* Stern Rafter (Left) */}
                <g>
                  {/* Torso + PFD Vest */}
                  <path
                    d="M 190 148 L 193 130 C 193 125, 207 125, 208 130 L 210 148 Z"
                    fill="#0F766E"
                  />
                  {/* Vest Strap */}
                  <rect x="195" y="131" width="10" height="4" rx="1.5" fill="#F59E0B" />
                  {/* Head & Helmet */}
                  <circle cx="200" cy="120" r="6.5" fill="#FDBA74" />
                  <path
                    d="M 193 120 C 193 111, 207 111, 207 120 Z"
                    fill="#F59E0B"
                    stroke="#111827"
                    strokeWidth="1.2"
                  />
                  {/* Animated Paddle 1 */}
                  <motion.g
                    style={{ transformOrigin: '204px 136px' }}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { rotate: [-18, 22, -18], y: [-1, 3, -1] }
                    }
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <line
                      x1="196"
                      y1="127"
                      x2="218"
                      y2="168"
                      stroke="#111827"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 213 163 L 222 160 L 226 174 C 224 177, 217 177, 215 174 Z"
                      fill="#F59E0B"
                      stroke="#111827"
                      strokeWidth="1.2"
                    />
                  </motion.g>
                </g>

                {/* Bow Rafter (Right / Lead) */}
                <g>
                  <path
                    d="M 230 148 L 233 128 C 233 123, 247 123, 248 128 L 250 148 Z"
                    fill="#1E293B"
                  />
                  <path d="M 233 130 L 247 130 L 246 144 L 234 144 Z" fill="#F59E0B" />
                  <circle cx="240" cy="118" r="6.5" fill="#FDBA74" />
                  <path
                    d="M 233 118 C 233 109, 247 109, 247 118 Z"
                    fill="#FFFFFF"
                    stroke="#111827"
                    strokeWidth="1.2"
                  />
                  {/* Animated Paddle 2 (Counter-phase stroke) */}
                  <motion.g
                    style={{ transformOrigin: '245px 134px' }}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { rotate: [20, -18, 20], y: [3, -1, 3] }
                    }
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <line
                      x1="237"
                      y1="126"
                      x2="262"
                      y2="167"
                      stroke="#111827"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 257 162 L 266 159 L 270 173 C 268 176, 261 176, 259 173 Z"
                      fill="#0F766E"
                      stroke="#111827"
                      strokeWidth="1.2"
                    />
                  </motion.g>
                </g>

                {/* Stylized 2.5D Front Inflatable Hull (#C84B31 Terracotta + #F59E0B Amber Accent) */}
                <path
                  d="M 154 150 C 154 140, 166 138, 180 142 C 204 146, 242 146, 268 142 C 282 138, 294 140, 294 150 C 294 164, 274 170, 224 170 C 174 170, 154 164, 154 150 Z"
                  fill="#C84B31"
                  stroke="#9F3923"
                  strokeWidth="1.8"
                />
                {/* Warm Amber Bow & Stern Reinforced Caps */}
                <path
                  d="M 155 151 C 155 142, 166 140, 178 143 L 176 164 C 162 162, 155 158, 155 151 Z"
                  fill="#F59E0B"
                />
                <path
                  d="M 293 151 C 293 142, 282 140, 270 143 L 272 164 C 286 162, 293 158, 293 151 Z"
                  fill="#F59E0B"
                />
                {/* Top Tube Specular Highlight */}
                <path
                  d="M 182 147 Q 224 152 266 147"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Exterior Perimeter Grab Cord */}
                <path
                  d="M 172 154 Q 198 161 224 156 Q 250 161 276 154"
                  fill="none"
                  stroke="#111827"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </motion.g>
            </motion.g>
          </svg>

          {/* River Rapid Layer 3 (Foreground Coastal Turquoise Surf #7DD3FC / #38BDF8) */}
          <motion.svg
            viewBox="0 0 880 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-[200%] max-w-none"
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 1.5, ease: 'linear', repeat: Infinity }}
          >
            <defs>
              <linearGradient id="frontRiverGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.94" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <path d={WAVE_FRONT_AREA} fill="url(#frontRiverGrad)" />
            <path
              d={WAVE_FRONT_CREST}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="28 16 14 24"
              opacity="0.9"
            />
          </motion.svg>
        </div>

        {/* Brand Lockup + Caption + Progress Bar */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15, ease: 'easeOut' }}
          className="mt-7 flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#111827] text-white shadow-sm">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="text-left">
              <span className="block font-display text-xl font-black tracking-tight text-[#111827]">
                BharatThrill <span className="text-[#0F766E]">3D</span>
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#64748B]">
                India Bucketlist Studio
              </span>
            </div>
          </div>

          <p className="mt-3.5 text-xs font-medium tracking-wide text-[#475569] sm:text-sm">
            Navigating India&apos;s Wildest Thrills...
          </p>

          {/* Sleek Thin Pine-Teal Progress Bar */}
          <div
            role="progressbar"
            aria-label="Loading BharatThrill 3D experience"
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-[#E7E2D8] sm:w-64"
          >
            <motion.div
              className="h-full w-full origin-left rounded-full bg-[#0F766E]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 1.2 : 2.6,
                ease: [0.22, 0.85, 0.36, 1],
              }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
