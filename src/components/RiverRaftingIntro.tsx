import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useIsPresent } from 'framer-motion';
import { Compass } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

export interface RiverRaftingIntroProps {
  onComplete: () => void;
}

const DRAIN_START_MS = 2150;
const COMPLETE_MS = 3050;

const FULL_SCREEN_DROPLETS = [
  { id: 's1', x: '18vw', y: '56vh', size: 10, delay: 0.75, dx: -36, dy: -28 },
  { id: 's2', x: '34vw', y: '52vh', size: 8, delay: 0.95, dx: -44, dy: -34 },
  { id: 's3', x: '49vw', y: '55vh', size: 12, delay: 1.15, dx: -40, dy: -32 },
  { id: 's4', x: '66vw', y: '50vh', size: 9, delay: 1.35, dx: -48, dy: -30 },
  { id: 's5', x: '81vw', y: '54vh', size: 11, delay: 1.55, dx: -38, dy: -26 },
  { id: 's6', x: '27vw', y: '62vh', size: 7, delay: 1.05, dx: 24, dy: -22 },
  { id: 's7', x: '58vw', y: '61vh', size: 8, delay: 1.28, dx: 28, dy: -24 },
];

const RAFT_WAKE_SPRAY = [
  { id: 'w1', cx: 38, cy: 138, r: 5.5, dx: -56, dy: -26, delay: 0.05 },
  { id: 'w2', cx: 58, cy: 146, r: 4.5, dx: -68, dy: -34, delay: 0.22 },
  { id: 'w3', cx: 28, cy: 148, r: 3.8, dx: -46, dy: -18, delay: 0.42 },
  { id: 'w4', cx: 292, cy: 138, r: 5.2, dx: 34, dy: -34, delay: 0.14 },
  { id: 'w5', cx: 278, cy: 146, r: 4.2, dx: 28, dy: -24, delay: 0.36 },
];

/**
 * Generates a tileable C1-continuous SVG wave crest path across [0..1600]
 * (two exact 800-unit viewport loops) so `-50%` horizontal loop wraps seamlessly.
 */
function buildFullWidthCrestPath(
  baseY: number,
  amplitude: number,
  cyclesPerViewport: number
): string {
  const halfPeriodsPerLoop = cyclesPerViewport * 2;
  const totalHalfPeriods = halfPeriodsPerLoop * 2;
  const stepX = (i: number) => Number(((i * 800) / halfPeriodsPerLoop).toFixed(2));

  const x1 = stepX(1);
  const cx = Number((x1 * 0.5).toFixed(2));
  let d = `M 0 ${baseY} Q ${cx} ${baseY - amplitude} ${x1} ${baseY}`;
  for (let i = 2; i <= totalHalfPeriods; i += 1) {
    d += ` T ${stepX(i)} ${baseY}`;
  }
  return d;
}

function buildFullWidthAreaPath(
  baseY: number,
  amplitude: number,
  cyclesPerViewport: number
): string {
  return `${buildFullWidthCrestPath(baseY, amplitude, cyclesPerViewport)} L 1600 920 L 0 920 Z`;
}

const BACK_WAVE_AREA = buildFullWidthAreaPath(95, 34, 2);
const BACK_WAVE_CREST = buildFullWidthCrestPath(95, 34, 2);

const MID_WAVE_AREA = buildFullWidthAreaPath(245, 42, 3);
const MID_WAVE_CREST = buildFullWidthCrestPath(245, 42, 3);

const FRONT_WAVE_AREA = buildFullWidthAreaPath(475, 44, 4);
const FRONT_WAVE_CREST = buildFullWidthCrestPath(475, 44, 4);

export function RiverRaftingIntro({ onComplete }: RiverRaftingIntroProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isPresent = useIsPresent();

  const [isDraining, setIsDraining] = useState(false);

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

  const finishIntro = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    restoreScrollLock();
    onCompleteRef.current();
  }, [restoreScrollLock]);

  const handleSkip = useCallback(() => {
    setIsDraining(true);
    finishIntro();
  }, [finishIntro]);

  useEffect(() => {
    prevOverflowRef.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const drainDelay = prefersReducedMotion ? 900 : DRAIN_START_MS;
    const endDelay = prefersReducedMotion ? 1350 : COMPLETE_MS;

    const drainTimer = window.setTimeout(() => {
      setIsDraining(true);
      restoreScrollLock();
    }, drainDelay);

    const completeTimer = window.setTimeout(() => {
      finishIntro();
    }, endDelay);

    return () => {
      window.clearTimeout(drainTimer);
      window.clearTimeout(completeTimer);
      restoreScrollLock();
    };
  }, [finishIntro, prefersReducedMotion, restoreScrollLock]);

  const interactiveBlocked = !isDraining && isPresent;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Bharat Thrill liquid river intro"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`fixed inset-0 z-[9999] h-screen w-screen overflow-hidden overscroll-contain bg-transparent ${
        interactiveBlocked ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle Top-Right Skip Pill */}
      {!isDraining && (
        <button
          type="button"
          onClick={handleSkip}
          className="fixed right-6 top-5 z-50 rounded-full border border-white/15 bg-[rgba(15,24,30,0.85)] px-3.5 py-1.5 text-xs font-semibold text-[#F8FAFC] shadow-lg backdrop-blur-md transition hover:bg-[#202F3A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
        >
          Skip Intro →
        </button>
      )}

      {/* LAYER 1: Back Wave Curtain — Sunlit Coastal Sky-Turquoise (#BAE6FD -> #38BDF8) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[130vh] w-full"
        initial={prefersReducedMotion ? { opacity: 0, y: '-10%' } : { y: '110%' }}
        animate={
          prefersReducedMotion
            ? { opacity: isDraining ? 0 : 0.96, y: '-10%' }
            : { y: isDraining ? '115%' : '-10%' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.45 : isDraining ? 0.72 : 0.68,
          delay: prefersReducedMotion ? 0 : isDraining ? 0.16 : 0,
          ease: isDraining ? [0.55, 0.05, 0.68, 0.53] : [0.22, 1, 0.36, 1],
        }}
      >
        <motion.svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
          className="h-full w-[200%] max-w-none"
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: ['-50%', '0%'] }}
          transition={{ duration: 4.8, ease: 'linear', repeat: Infinity }}
        >
          <defs>
            <linearGradient id="backLiquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="45%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>
          <path d={BACK_WAVE_AREA} fill="url(#backLiquidGrad)" />
          <path
            d={BACK_WAVE_CREST}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.72"
          />
        </motion.svg>
      </motion.div>

      {/* LAYER 2: Mid Wave Curtain — Vibrant Himalayan River Turquoise (#14B8A6) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[130vh] w-full"
        initial={prefersReducedMotion ? { opacity: 0, y: '-10%' } : { y: '110%' }}
        animate={
          prefersReducedMotion
            ? { opacity: isDraining ? 0 : 0.96, y: '-10%' }
            : { y: isDraining ? '115%' : '-10%' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.42 : isDraining ? 0.7 : 0.7,
          delay: prefersReducedMotion ? 0 : isDraining ? 0.08 : 0.08,
          ease: isDraining ? [0.55, 0.05, 0.68, 0.53] : [0.22, 1, 0.36, 1],
        }}
      >
        <motion.svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
          className="h-full w-[200%] max-w-none"
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: ['-50%', '0%'] }}
          transition={{ duration: 3.3, ease: 'linear', repeat: Infinity }}
        >
          <defs>
            <linearGradient id="midLiquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="35%" stopColor="#14B8A6" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          <path d={MID_WAVE_AREA} fill="url(#midLiquidGrad)" />
          <path
            d={MID_WAVE_CREST}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="48 26 22 28"
            opacity="0.8"
          />
        </motion.svg>
      </motion.div>

      {/* BRAND LOCKUP: Centered in Upper-Middle over Flooded Water (No Card or Box) */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[23vh] z-30 flex flex-col items-center px-6 text-center sm:top-[25vh]"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        animate={
          isDraining
            ? { opacity: 0, y: -20 }
            : { opacity: 1, y: 0 }
        }
        transition={{
          duration: isDraining ? 0.35 : 0.45,
          delay: isDraining ? 0 : prefersReducedMotion ? 0.1 : 0.38,
          ease: 'easeOut',
        }}
      >
        <div className="flex items-center gap-3 drop-shadow-[0_4px_14px_rgba(15,23,42,0.28)]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/95 text-[#0F766E] shadow-lg sm:h-12 sm:w-12">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
            Bharat{' '}
            <span className="text-[#CCFBF1]">Thrill</span>
          </span>
        </div>
        <p className="mt-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-white/90 drop-shadow-[0_2px_8px_rgba(15,23,42,0.3)] sm:text-sm">
          Navigating India&apos;s Wildest Thrills
        </p>
      </motion.div>

      {/* PHASE 2 CENTERPIECE: Stylized Full-Width Rafting Boat + Bow Splash */}
      {!prefersReducedMotion && (
        <motion.div
          className="pointer-events-none absolute left-0 top-[38vh] z-[35] h-[170px] w-[275px] sm:top-[37vh] sm:h-[200px] sm:w-[330px]"
          initial={{ x: '-24vw', y: 10 }}
          animate={{ x: '116vw', y: [8, -14, 6, -12, 4, -8] }}
          transition={{
            x: { duration: 1.5, delay: 0.65, ease: [0.22, 0.61, 0.36, 1] },
            y: { duration: 1.5, delay: 0.65, ease: 'easeInOut' },
          }}
        >
          <motion.svg
            viewBox="0 0 320 190"
            className="h-full w-full overflow-visible drop-shadow-[0_12px_18px_rgba(15,23,42,0.28)]"
            aria-hidden="true"
            animate={{ rotate: [-8, 6, -5, 7, -4, -6] }}
            transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '165px 128px' }}
          >
            {/* Dynamic Wake Streaks & Bow White-Water Splash Droplets */}
            <motion.path
              d="M 18 148 Q 52 138 92 145"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              animate={{ opacity: [0.35, 0.95, 0.35], x: [0, -14, 0] }}
              transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M 244 146 Q 278 128 298 134"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
            />
            {RAFT_WAKE_SPRAY.map((drop) => (
              <motion.circle
                key={drop.id}
                cx={drop.cx}
                cy={drop.cy}
                r={drop.r}
                fill="#FFFFFF"
                animate={{
                  opacity: [0, 0.95, 0],
                  x: [0, drop.dx],
                  y: [0, drop.dy, 10],
                  scale: [0.7, 1.25, 0.4],
                }}
                transition={{
                  duration: 0.65,
                  repeat: Infinity,
                  delay: drop.delay,
                  ease: 'easeOut',
                }}
              />
            ))}

            {/* Far Gunwale Rim & Recessed Raft Floor */}
            <path
              d="M 78 122 C 88 104, 240 104, 252 122"
              fill="none"
              stroke="#9F3923"
              strokeWidth="15"
              strokeLinecap="round"
            />
            <ellipse cx="165" cy="126" rx="82" ry="18" fill="#111827" />

            {/* Stern Rafter (Left) */}
            <g>
              <path
                d="M 116 124 L 120 96 C 120 89, 140 89, 141 96 L 144 124 Z"
                fill="#0F766E"
              />
              <rect x="123" y="99" width="14" height="6" rx="2" fill="#F59E0B" />
              <circle cx="131" cy="82" r="9.5" fill="#FDBA74" />
              <path
                d="M 121 82 C 121 69, 141 69, 141 82 Z"
                fill="#F59E0B"
                stroke="#111827"
                strokeWidth="1.8"
              />
              <motion.g
                style={{ transformOrigin: '136px 104px' }}
                animate={{ rotate: [-22, 26, -22], y: [-2, 5, -2] }}
                transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line
                  x1="125"
                  y1="91"
                  x2="158"
                  y2="152"
                  stroke="#111827"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M 150 144 L 164 140 L 170 161 C 167 166, 156 166, 153 161 Z"
                  fill="#F59E0B"
                  stroke="#111827"
                  strokeWidth="1.8"
                />
              </motion.g>
            </g>

            {/* Bow Rafter (Right / Lead) */}
            <g>
              <path
                d="M 176 124 L 180 94 C 180 87, 200 87, 201 94 L 204 124 Z"
                fill="#1E293B"
              />
              <path d="M 181 97 L 200 97 L 199 118 L 182 118 Z" fill="#F59E0B" />
              <circle cx="190" cy="80" r="9.5" fill="#FDBA74" />
              <path
                d="M 180 80 C 180 67, 200 67, 200 80 Z"
                fill="#FFFFFF"
                stroke="#111827"
                strokeWidth="1.8"
              />
              <motion.g
                style={{ transformOrigin: '196px 102px' }}
                animate={{ rotate: [24, -20, 24], y: [5, -2, 5] }}
                transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line
                  x1="186"
                  y1="90"
                  x2="222"
                  y2="150"
                  stroke="#111827"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M 214 143 L 228 139 L 234 160 C 231 165, 220 165, 217 160 Z"
                  fill="#14B8A6"
                  stroke="#111827"
                  strokeWidth="1.8"
                />
              </motion.g>
            </g>

            {/* Terracotta #C84B31 Inflatable Hull & Warm Amber #F59E0B Caps */}
            <path
              d="M 62 126 C 62 111, 80 108, 100 114 C 136 120, 194 120, 232 114 C 252 108, 270 111, 270 126 C 270 147, 240 156, 166 156 C 92 156, 62 147, 62 126 Z"
              fill="#C84B31"
              stroke="#9F3923"
              strokeWidth="2.5"
            />
            <path
              d="M 63 127 C 63 114, 80 111, 98 116 L 95 147 C 74 144, 63 138, 63 127 Z"
              fill="#F59E0B"
            />
            <path
              d="M 269 127 C 269 114, 252 111, 234 116 L 237 147 C 258 144, 269 138, 269 127 Z"
              fill="#F59E0B"
            />
            <path
              d="M 104 122 Q 166 129 228 122"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.75"
            />
            <path
              d="M 90 132 Q 128 142 166 135 Q 204 142 242 132"
              fill="none"
              stroke="#111827"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </motion.svg>
        </motion.div>
      )}

      {/* Drifting Full-Screen Mist & Water Spray Particles */}
      {!prefersReducedMotion && !isDraining && (
        <div className="pointer-events-none absolute inset-0 z-[38] overflow-hidden" aria-hidden="true">
          {FULL_SCREEN_DROPLETS.map((d) => (
            <motion.div
              key={d.id}
              style={{ left: d.x, top: d.y, width: d.size, height: d.size }}
              className="absolute rounded-full bg-white/85 shadow-[0_0_8px_rgba(255,255,255,0.65)]"
              initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
              animate={{
                opacity: [0, 0.9, 0],
                scale: [0.4, 1.15, 0.5],
                x: [0, d.dx],
                y: [0, d.dy, 12],
              }}
              transition={{
                duration: 0.9,
                delay: d.delay,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      {/* LAYER 3: Front Wave Curtain — Deep Pine River Teal (#0F766E) + Crisp White Foam Crest */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-0 z-40 h-[130vh] w-full"
        initial={prefersReducedMotion ? { opacity: 0, y: '-10%' } : { y: '110%' }}
        animate={
          prefersReducedMotion
            ? { opacity: isDraining ? 0 : 0.96, y: '-10%' }
            : { y: isDraining ? '115%' : '-10%' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.38 : isDraining ? 0.68 : 0.7,
          delay: prefersReducedMotion ? 0 : isDraining ? 0 : 0.16,
          ease: isDraining ? [0.55, 0.05, 0.68, 0.53] : [0.22, 1, 0.36, 1],
        }}
      >
        <motion.svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
          className="h-full w-[200%] max-w-none"
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { x: ['-50%', '0%'] }}
          transition={{ duration: 2.25, ease: 'linear', repeat: Infinity }}
        >
          <defs>
            <linearGradient id="frontLiquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0F766E" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#0B4F4A" stopOpacity="0.99" />
            </linearGradient>
          </defs>
          <path d={FRONT_WAVE_AREA} fill="url(#frontLiquidGrad)" />
          <path
            d={FRONT_WAVE_CREST}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="8.5"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d={FRONT_WAVE_CREST}
            fill="none"
            stroke="#CCFBF1"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="36 28 16 32"
            transform="translate(0, 14)"
            opacity="0.65"
          />
        </motion.svg>
      </motion.div>
    </motion.div>
  );
}
