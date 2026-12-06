import React, { useEffect, useRef } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  MapPin,
  Plus,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import { ADVENTURES, Adventure, formatINR } from '../data/adventures';
import { BucketStatus } from '../hooks/useBucketList';

interface HydratedBucketItem {
  adventureId: string;
  status: BucketStatus;
  addedAt: string;
  adventure: Adventure;
}

interface BucketListDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: HydratedBucketItem[];
  completedCount: number;
  totalCatalogCount: number;
  completionPct: number;
  totalBudgetInr: number;
  plannedBudgetInr: number;
  onToggleStatus: (adventureId: string) => void;
  onRemoveItem: (adventureId: string) => void;
  onBookItem: (adventure: Adventure) => void;
  onAddStarter: (adventureId: string) => void;
}

export function BucketListDrawer({
  isOpen,
  onClose,
  items,
  completedCount,
  totalCatalogCount,
  completionPct,
  totalBudgetInr,
  plannedBudgetInr,
  onToggleStatus,
  onRemoveItem,
  onBookItem,
  onAddStarter,
}: BucketListDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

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

  const isClickOutsideSheet = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const sheet = dialog.querySelector('[data-drawer-sheet="true"]');
    if (!sheet) return false;
    const rect = sheet.getBoundingClientRect();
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
      aria-labelledby="bucket-list-title"
      {...({ closedby: 'any' } as Record<string, string>)}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isClickOutsideSheet(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isClickOutsideSheet(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
      className="drawer-dialog fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-transparent p-0 text-[#F8FAFC] open:flex"
    >
      <div
        data-drawer-sheet="true"
        className="flex h-full w-full flex-col border-l border-white/[0.09] bg-[#131E26] shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] bg-[#131E26] px-6 py-5">
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2DD4BF]">
              <Bookmark className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
              Personal Expedition Planner
            </div>
            <h1 id="bucket-list-title" className="font-display text-2xl font-extrabold text-[#F8FAFC]">
              My India Bucket List
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close Bucket List drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.12] bg-[#202F3A] text-[#94A3B8] transition hover:bg-[#273946] hover:text-[#F8FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Completion Progress & Budget Summary */}
        <div className="space-y-4 border-b border-white/[0.08] bg-[#0F181E] px-6 py-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-semibold">
              <span className="text-[#F8FAFC]">
                {completedCount} of {totalCatalogCount} Indian Thrills Unlocked
              </span>
              <span className="font-mono font-bold text-[#2DD4BF]">{completionPct}%</span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#18242C] ring-1 ring-inset ring-white/[0.06]"
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={totalCatalogCount}
              aria-label="Indian Thrills completion progress"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3572EF] to-[#2DD4BF] transition-all duration-500"
                style={{ width: `${Math.max(completionPct, completedCount > 0 ? 8 : 0)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.09] bg-[#18242C] p-3 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Total Trip Budget
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-[#F8FAFC]">
                {formatINR(totalBudgetInr)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.09] bg-[#18242C] p-3 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                Upcoming Planned
              </p>
              <p className="mt-1 font-display text-xl font-extrabold text-[#2DD4BF]">
                {formatINR(plannedBudgetInr)}
              </p>
            </div>
          </div>
        </div>

        {/* Saved Items List */}
        <div className="flex-1 overflow-y-auto bg-[#131E26] px-6 pb-6 pt-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]">
                <Compass className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                Your Bucket List is Ready
              </h2>
              <p className="mt-1 max-w-xs text-sm text-[#94A3B8]">
                Save any Indian adventure card to plan your trip budget and track unlocked thrills.
              </p>
              <button
                type="button"
                onClick={() => onAddStarter(ADVENTURES[0].id)}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#3572EF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2563EB] hover:shadow-md"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Rishikesh 83m Bungee
              </button>
            </div>
          ) : (
            <ul className="space-y-3" role="list">
              {items.map(({ adventure, status }) => {
                const isDone = status === 'completed';
                return (
                  <li
                    key={adventure.id}
                    className={`rounded-2xl border p-4 transition ${
                      isDone
                        ? 'border-[#2DD4BF]/30 bg-[#18242C]'
                        : 'border-white/[0.09] bg-[#18242C] shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-white/[0.1] bg-[#202F3A] px-2 py-0.5 font-mono text-[10px] font-bold text-[#94A3B8]">
                            {adventure.hubCode}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isDone
                                ? 'border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]'
                                : 'border border-white/[0.1] bg-[#202F3A] text-[#94A3B8]'
                            }`}
                          >
                            {isDone ? 'Completed' : 'Planned'}
                          </span>
                        </div>
                        <h2 className="mt-1.5 truncate font-display text-base font-bold text-[#F8FAFC]">
                          {adventure.title}
                        </h2>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#94A3B8]">
                          <MapPin className="h-3 w-3 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
                          <span className="truncate">
                            {adventure.location.includes(adventure.state)
                              ? adventure.location
                              : `${adventure.location}, ${adventure.state}`}
                          </span>
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-display text-base font-extrabold text-[#F8FAFC]">
                          {formatINR(adventure.priceInr)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(adventure.id)}
                          aria-label={`Remove ${adventure.title} from Bucket List`}
                          className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] transition hover:bg-[#202F3A] hover:text-[#F8FAFC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2 border-t border-white/[0.08] pt-3">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(adventure.id)}
                        aria-pressed={isDone}
                        className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
                          isDone
                            ? 'border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF] hover:bg-[#2DD4BF]/20'
                            : 'border-white/[0.12] bg-[#202F3A] text-[#F8FAFC] hover:bg-[#273946]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
                        ) : (
                          <Circle className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                        )}
                        {isDone ? 'Marked Completed' : 'Mark Completed'}
                      </button>

                      <button
                        type="button"
                        onClick={() => onBookItem(adventure)}
                        className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2DD4BF] ${
                          isDone
                            ? 'border border-white/[0.12] bg-[#202F3A] text-[#F8FAFC] hover:bg-[#273946]'
                            : 'bg-[#3572EF] text-white shadow-sm hover:bg-[#2563EB]'
                        }`}
                      >
                        <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                        {isDone ? 'Book Again' : 'Book'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer tip */}
        <div className="border-t border-white/[0.08] bg-[#0F181E] px-6 py-3 text-center text-xs text-[#94A3B8]">
          Saved automatically to this browser · Includes {items.length} adventure
          {items.length === 1 ? '' : 's'}
        </div>
      </div>
    </dialog>
  );
}
