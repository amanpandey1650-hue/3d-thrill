import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { Adventure, formatINR } from '../data/adventures';
import { getGuestToken, supabase } from '../lib/supabase';
import { SafeAdventureImage } from './SafeAdventureImage';

interface BookingModalProps {
  adventure: Adventure | null;
  onClose: () => void;
  onMarkUnlocked: (adventureId: string) => void;
}

const GOPRO_PACKAGE_INR = 1200;
const GST_RATE = 0.18;

function getTomorrowIsoDate(): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  return dt.toISOString().split('T')[0];
}

function BoardingPassQrSvg({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const grid = 9;
    const matrix: boolean[] = [];
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const topLeft = r < 3 && c < 3;
        const topRight = r < 3 && c >= grid - 3;
        const bottomLeft = r >= grid - 3 && c < 3;
        if (topLeft || topRight || bottomLeft) {
          const inner =
            (r === 1 && c === 1) ||
            (r === 1 && c === grid - 2) ||
            (r === grid - 2 && c === 1);
          const edge =
            r === 0 ||
            r === 2 ||
            r === grid - 3 ||
            r === grid - 1 ||
            c === 0 ||
            c === 2 ||
            c === grid - 3 ||
            c === grid - 1;
          matrix.push(inner || edge);
        } else {
          hash ^= r * 31 + c * 17;
          hash = Math.imul(hash, 16777619);
          matrix.push(((hash >>> 0) & 1) === 1);
        }
      }
    }
    return matrix;
  }, [seed]);

  return (
    <svg
      role="img"
      aria-label={`Verification QR code for booking ${seed}`}
      viewBox="0 0 90 90"
      className="h-20 w-20 rounded-xl border border-[#E7E2D8] bg-white p-1.5 shadow-sm"
    >
      {cells.map((filled, idx) => {
        if (!filled) return null;
        const r = Math.floor(idx / 9);
        const c = idx % 9;
        return <rect key={idx} x={c * 10} y={r * 10} width="9" height="9" fill="#111827" rx="1" />;
      })}
    </svg>
  );
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  waiverAccepted?: string;
}

export function BookingModal({ adventure, onClose, onMarkUnlocked }: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const waiverInputRef = useRef<HTMLInputElement>(null);

  const formId = useId();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [date, setDate] = useState<string>(getTomorrowIsoDate);
  const [adventurers, setAdventurers] = useState<number>(2);
  const [includeGoPro, setIncludeGoPro] = useState<boolean>(true);
  const [experienceLevel, setExperienceLevel] = useState<string>('First-Time Thrill Seeker');

  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [waiverAccepted, setWaiverAccepted] = useState<boolean>(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [bookingId, setBookingId] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [cloudSaveState, setCloudSaveState] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (adventure) {
      setStep(1);
      setDate(getTomorrowIsoDate());
      setAdventurers(2);
      setIncludeGoPro(true);
      setErrors({});
      setCopied(false);
      setBookingId('');
      setCloudSaveState('idle');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [adventure]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  useEffect(() => {
    if (step > 1 && stepHeadingRef.current) {
      stepHeadingRef.current.focus();
    }
  }, [step]);

  const baseTotal = adventure ? adventure.priceInr * adventurers : 0;
  const goproTotal = includeGoPro ? GOPRO_PACKAGE_INR : 0;
  const subtotal = baseTotal + goproTotal;
  const gstAmount = Math.round(subtotal * GST_RATE);
  const grandTotal = subtotal + gstAmount;

  const validateField = (field: keyof FormErrors, val?: string | boolean): string | undefined => {
    if (field === 'fullName') {
      const text = String(val ?? fullName).trim();
      if (text.length < 2) return 'Please enter your full name (at least 2 characters).';
      return undefined;
    }
    if (field === 'email') {
      const text = String(val ?? email).trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        return 'Please enter a valid email address for your digital pass.';
      }
      return undefined;
    }
    if (field === 'phone') {
      const digits = String(val ?? phone).replace(/\D/g, '');
      if (digits.length < 10) {
        return 'Please enter at least 10 digits for SMS/WhatsApp trek alerts.';
      }
      return undefined;
    }
    if (field === 'waiverAccepted') {
      const checked = typeof val === 'boolean' ? val : waiverAccepted;
      if (!checked) return 'Please confirm safety eligibility before generating your pass.';
      return undefined;
    }
    return undefined;
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adventure) return;

    const nextErrors: FormErrors = {
      fullName: validateField('fullName'),
      email: validateField('email'),
      phone: validateField('phone'),
      waiverAccepted: validateField('waiverAccepted'),
    };
    setErrors(nextErrors);

    if (nextErrors.fullName) {
      nameInputRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailInputRef.current?.focus();
      return;
    }
    if (nextErrors.phone) {
      phoneInputRef.current?.focus();
      return;
    }
    if (nextErrors.waiverAccepted) {
      waiverInputRef.current?.focus();
      return;
    }

    const randDigits = Math.floor(1000 + Math.random() * 9000);
    const nextBookingId = `BT3D-${adventure.hubCode}-${randDigits}`;
    setBookingId(nextBookingId);
    setStep(3);

    if (!supabase) {
      setCloudSaveState('local');
      return;
    }

    setCloudSaveState('saving');
    void supabase
      .from('thrill_bookings')
      .insert({
        booking_code: nextBookingId,
        guest_token: getGuestToken(),
        adventure_id: adventure.id,
        adventure_title: adventure.title,
        hub_code: adventure.hubCode,
        booking_date: date,
        adventurers,
        include_gopro: includeGoPro,
        experience_level: experienceLevel,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        grand_total_inr: grandTotal,
      })
      .then(({ error }) => {
        setCloudSaveState(error ? 'local' : 'saved');
      });
  };

  const handleCopyBookingId = async () => {
    if (!bookingId) return;
    try {
      await navigator.clipboard.writeText(bookingId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const isClickOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-modal-title"
      {...({ closedby: step === 2 ? 'closerequest' : 'any' } as Record<string, string>)}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isClickOutsideDialog(e);
      }}
      onPointerUp={(e) => {
        if (step !== 2 && pressedOutsideRef.current && isClickOutsideDialog(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className="modal-dialog m-auto max-h-[92dvh] w-[min(94vw,680px)] overflow-y-auto rounded-3xl border border-[#E7E2D8] bg-white p-0 text-[#111827] shadow-2xl"
    >
      {adventure && (
        <div className="p-6 sm:p-7">
          {/* Header with Subtle Photo Thumbnail */}
          <div className="flex items-start justify-between gap-4 border-b border-[#E7E2D8] pb-4">
            <div className="flex items-center gap-3.5">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E7E2D8] bg-slate-100">
                <SafeAdventureImage
                  src={adventure.imageUrl}
                  alt={adventure.imageAlt}
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                  {adventure.location}, {adventure.state}
                </p>
                <h1
                  id="booking-modal-title"
                  className="mt-0.5 font-display text-xl font-extrabold text-[#111827] sm:text-2xl"
                >
                  {adventure.title}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E2DDD3] bg-[#FAF8F4] text-[#475569] transition hover:bg-slate-100 hover:text-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Stepper Indicator */}
          <nav aria-label="Booking progress" className="my-5">
            <ol className="grid grid-cols-3 gap-2 text-xs font-semibold">
              {[
                { num: 1, label: '1. Configure Thrill' },
                { num: 2, label: '2. Adventurer Info' },
                { num: 3, label: '3. Boarding Pass' },
              ].map((s) => {
                const active = step === s.num;
                const done = step > s.num;
                return (
                  <li
                    key={s.num}
                    aria-current={active ? 'step' : undefined}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-center ${
                      active
                        ? 'border-[#111827] bg-[#111827] text-white'
                        : done
                          ? 'border-[#CBE7E2] bg-[#EDF7F5] text-[#0F766E]'
                          : 'border-[#E7E2D8] bg-[#FAF8F4] text-[#64748B]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${formId}-date`}
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#111827]"
                  >
                    <Calendar className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                    Expedition Date
                  </label>
                  <input
                    id={`${formId}-date`}
                    type="date"
                    min={getTomorrowIsoDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    autoFocus
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                  />
                </div>

                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#111827]">
                    <Users className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                    Adventurers
                  </span>
                  <div className="flex min-h-[48px] items-center justify-between rounded-lg border border-slate-300 bg-white px-3">
                    <button
                      type="button"
                      onClick={() => setAdventurers((n) => Math.max(1, n - 1))}
                      aria-label="Decrease number of adventurers"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E2D8] bg-[#FAF8F4] text-[#111827] transition hover:bg-slate-100 disabled:opacity-40"
                      disabled={adventurers <= 1}
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span
                      className="font-display text-lg font-bold text-[#111827]"
                      aria-live="polite"
                    >
                      {adventurers} {adventurers === 1 ? 'Person' : 'People'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdventurers((n) => Math.min(8, n + 1))}
                      aria-label="Increase number of adventurers"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7E2D8] bg-[#FAF8F4] text-[#111827] transition hover:bg-slate-100 disabled:opacity-40"
                      disabled={adventurers >= 8}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* GoPro 4K Video Package Toggle */}
              <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#CBE7E2] bg-[#EDF7F5] text-[#0F766E]">
                      <Camera className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <label
                        htmlFor={`${formId}-gopro`}
                        className="cursor-pointer font-display text-base font-bold text-[#111827]"
                      >
                        Add GoPro Hero 13 4K Action Video Package
                      </label>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        Chest + wrist-mounted 4K60 footage & instant highlight reel delivered via
                        cloud link.
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="font-display text-sm font-bold text-[#0F766E]">
                      +{formatINR(GOPRO_PACKAGE_INR)}
                    </span>
                    <input
                      id={`${formId}-gopro`}
                      type="checkbox"
                      checked={includeGoPro}
                      onChange={(e) => setIncludeGoPro(e.target.checked)}
                      className="h-5 w-5 cursor-pointer rounded accent-[#0F766E]"
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic INR Fare Breakdown */}
              <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] p-4">
                <h2 className="mb-3 font-display text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Live Fare Breakdown (INR)
                </h2>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-[#475569]">
                    <dt>
                      Base Thrill ({formatINR(adventure.priceInr)} × {adventurers})
                    </dt>
                    <dd className="font-semibold text-[#111827]">{formatINR(baseTotal)}</dd>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <dt>GoPro 4K Action Video Package</dt>
                    <dd className="font-semibold text-[#111827]">
                      {includeGoPro ? formatINR(goproTotal) : 'Not added'}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <dt>GST & Adventure Safety Cess (18%)</dt>
                    <dd className="font-semibold text-[#111827]">{formatINR(gstAmount)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#E7E2D8] pt-2.5 text-base font-extrabold text-[#111827]">
                    <dt>Total Payable</dt>
                    <dd className="font-display text-xl text-[#0F766E]">{formatINR(grandTotal)}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[48px] rounded-lg bg-[#111827] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
                >
                  Continue to Adventurer Details
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleConfirmBooking} noValidate className="space-y-4">
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-display text-lg font-bold text-[#111827] outline-none"
              >
                Lead Adventurer Details
              </h2>

              <div>
                <label
                  htmlFor={`${formId}-fullname`}
                  className="mb-1.5 block text-sm font-semibold text-[#111827]"
                >
                  Full Name <span aria-hidden="true" className="text-[#B45309]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id={`${formId}-fullname`}
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  aria-invalid={errors.fullName ? 'true' : undefined}
                  aria-describedby={errors.fullName ? `${formId}-fullname-err` : undefined}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) {
                      setErrors((prev) => ({
                        ...prev,
                        fullName: validateField('fullName', e.target.value),
                      }));
                    }
                  }}
                  onBlur={() =>
                    setErrors((prev) => ({ ...prev, fullName: validateField('fullName') }))
                  }
                  placeholder="Aarav Sharma"
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#111827] placeholder:text-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                />
                {errors.fullName && (
                  <p
                    id={`${formId}-fullname-err`}
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#B45309]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${formId}-email`}
                    className="mb-1.5 block text-sm font-semibold text-[#111827]"
                  >
                    Email Address <span aria-hidden="true" className="text-[#B45309]">*</span>
                  </label>
                  <input
                    ref={emailInputRef}
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={email}
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? `${formId}-email-err` : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        setErrors((prev) => ({
                          ...prev,
                          email: validateField('email', e.target.value),
                        }));
                      }
                    }}
                    onBlur={() =>
                      setErrors((prev) => ({ ...prev, email: validateField('email') }))
                    }
                    placeholder="aarav@example.in"
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#111827] placeholder:text-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                  />
                  {errors.email && (
                    <p
                      id={`${formId}-email-err`}
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#B45309]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-phone`}
                    className="mb-1.5 block text-sm font-semibold text-[#111827]"
                  >
                    Mobile Number <span aria-hidden="true" className="text-[#B45309]">*</span>
                  </label>
                  <input
                    ref={phoneInputRef}
                    id={`${formId}-phone`}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    aria-invalid={errors.phone ? 'true' : undefined}
                    aria-describedby={
                      errors.phone ? `${formId}-phone-err` : `${formId}-phone-hint`
                    }
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) {
                        setErrors((prev) => ({
                          ...prev,
                          phone: validateField('phone', e.target.value),
                        }));
                      }
                    }}
                    onBlur={() =>
                      setErrors((prev) => ({ ...prev, phone: validateField('phone') }))
                    }
                    placeholder="+91 98765 43210"
                    className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#111827] placeholder:text-slate-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                  />
                  <p id={`${formId}-phone-hint`} className="mt-1 text-[11px] text-[#64748B]">
                    Used for reporting pin & weather dispatch alerts.
                  </p>
                  {errors.phone && (
                    <p
                      id={`${formId}-phone-err`}
                      role="alert"
                      className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#B45309]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${formId}-exp`}
                  className="mb-1.5 block text-sm font-semibold text-[#111827]"
                >
                  Experience Level
                </label>
                <select
                  id={`${formId}-exp`}
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="min-h-[48px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-[#111827] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0F766E]"
                >
                  <option value="First-Time Thrill Seeker">First-Time Thrill Seeker</option>
                  <option value="Recreational Adventurer">Recreational Adventurer</option>
                  <option value="Seasoned Expedition Pro">Seasoned Expedition Pro</option>
                </select>
              </div>

              <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF8F4] p-3.5">
                <div className="flex items-start gap-3">
                  <input
                    ref={waiverInputRef}
                    id={`${formId}-waiver`}
                    type="checkbox"
                    checked={waiverAccepted}
                    aria-invalid={errors.waiverAccepted ? 'true' : undefined}
                    onChange={(e) => {
                      setWaiverAccepted(e.target.checked);
                      setErrors((prev) => ({
                        ...prev,
                        waiverAccepted: validateField('waiverAccepted', e.target.checked),
                      }));
                    }}
                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-[#0F766E]"
                  />
                  <label htmlFor={`${formId}-waiver`} className="cursor-pointer text-xs text-[#475569]">
                    I confirm all {adventurers} adventurer{adventurers === 1 ? '' : 's'} meet the
                    activity safety & weight guidelines ({adventure.safetyNotes[1] ?? 'standard medical fitness'}).
                  </label>
                </div>
                {errors.waiverAccepted && (
                  <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.waiverAccepted}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D8] pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[48px] rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#111827] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
                >
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  Generate Boarding Pass · {formatINR(grandTotal)}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Stylized Editorial Digital Boarding Pass */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CBE7E2] bg-[#EDF7F5] px-4 py-3 text-sm font-medium text-[#0F766E]">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0F766E]" aria-hidden="true" />
                  <span>
                    Thrill Confirmed! Your Digital Boarding Pass is ready for dispatch check-in.
                  </span>
                </div>
                {cloudSaveState === 'saved' && (
                  <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]">
                    Saved to Cloud
                  </span>
                )}
                {cloudSaveState === 'saving' && (
                  <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    Syncing...
                  </span>
                )}
              </div>

              {/* Boarding Pass Ticket */}
              <div className="relative overflow-hidden rounded-3xl border border-[#E7E2D8] bg-white shadow-[0_14px_40px_rgb(15,23,42,0.09)]">
                <div className="flex items-center justify-between bg-[#111827] px-5 py-3 text-white">
                  <div className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                    Bharat Thrill · Thrill Pass
                  </div>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                    {bookingId}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Origin
                        </span>
                        <span className="font-display text-3xl font-black text-[#111827]">IND</span>
                      </div>
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-[#111827]" />
                        <span className="h-[2px] w-10 bg-slate-300" />
                        <span className="h-2 w-2 rounded-full bg-[#0F766E]" />
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                          Drop Zone
                        </span>
                        <span className="font-display text-3xl font-black text-[#0F766E]">
                          {adventure.hubCode}
                        </span>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Total Paid (Incl. 18% GST)
                      </span>
                      <span className="font-display text-2xl font-extrabold text-[#111827]">
                        {formatINR(grandTotal)}
                      </span>
                    </div>
                  </div>

                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="mt-4 font-display text-xl font-bold text-[#111827] outline-none"
                  >
                    {adventure.title}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                    <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                    {adventure.location}, {adventure.state}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-[#E7E2D8] bg-[#FAF8F4] p-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-[#64748B]">Lead Explorer</dt>
                      <dd className="mt-0.5 truncate font-semibold text-[#111827]">{fullName}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Date</dt>
                      <dd className="mt-0.5 font-semibold text-[#111827]">{date}</dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Party Size</dt>
                      <dd className="mt-0.5 font-semibold text-[#111827]">
                        {adventurers} {adventurers === 1 ? 'Explorer' : 'Explorers'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Add-ons</dt>
                      <dd className="mt-0.5 font-semibold text-[#0F766E]">
                        {includeGoPro ? 'GoPro 4K Included' : 'Standard Pass'}
                      </dd>
                    </div>
                  </dl>

                  <div className="relative my-5 border-t border-dashed border-slate-300" />

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#111827]">
                        Experience Tier: <span className="text-[#0F766E]">{experienceLevel}</span>
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Report 30 mins prior at {adventure.location} dispatch kiosk with Govt ID.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyBookingId}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] hover:bg-slate-50"
                        >
                          {copied ? (
                            <Check className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                          )}
                          {copied ? 'Copied ID!' : 'Copy Pass ID'}
                        </button>
                        <span role="status" className="sr-only">
                          {copied ? `Booking ID ${bookingId} copied to clipboard` : ''}
                        </span>
                      </div>
                    </div>

                    <BoardingPassQrSvg seed={bookingId || adventure.id} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onMarkUnlocked(adventure.id);
                    onClose();
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#CBE7E2] bg-[#EDF7F5] px-5 py-2.5 text-sm font-bold text-[#0F766E] transition hover:bg-[#DCEEEB]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                  Save & Mark Unlocked in Bucket List
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[48px] rounded-lg bg-[#111827] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
