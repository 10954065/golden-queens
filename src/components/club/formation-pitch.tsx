"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import * as m from "motion/react-m";
import { cn } from "cn";
import {
  FORMATION_PHASES,
  FORMATION_ROLES,
  FORMATION_SLOTS,
  type FormationSlot,
  type PhaseKey,
} from "@/features/club/formation";

const SPRING = { type: "spring", stiffness: 110, damping: 19, mass: 0.9 } as const;
const DEFAULT_SLOT = FORMATION_SLOTS.find((slot) => slot.id === "dm") ?? (FORMATION_SLOTS[0] as FormationSlot);

/** Vertical pitch markings in metres (68 × 104), Golden Queens attacking upwards. */
function PitchMarkings() {
  return (
    <svg viewBox="0 0 68 104" aria-hidden="true" className="absolute inset-0 size-full">
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="0" y={i * 13} width="68" height="6.5" fill="rgb(255 255 255 / 0.025)" />
      ))}
      <g fill="none" stroke="rgb(255 255 255 / 0.28)" strokeWidth="0.35">
        <rect x="2" y="2" width="64" height="100" />
        <line x1="2" y1="52" x2="66" y2="52" />
        <circle cx="34" cy="52" r="9.15" />
        <rect x="13.84" y="2" width="40.32" height="16.5" />
        <rect x="24.84" y="2" width="18.32" height="5.5" />
        <rect x="13.84" y="85.5" width="40.32" height="16.5" />
        <rect x="24.84" y="96.5" width="18.32" height="5.5" />
        <path d="M26.7 18.5a9.15 9.15 0 0 0 14.6 0" />
        <path d="M26.7 85.5a9.15 9.15 0 0 1 14.6 0" />
      </g>
      <g fill="rgb(255 255 255 / 0.35)">
        <circle cx="34" cy="52" r="0.5" />
        <circle cx="34" cy="13" r="0.45" />
        <circle cx="34" cy="91" r="0.45" />
      </g>
    </svg>
  );
}

/**
 * Interactive explainer of the planned 4-3-3. Phase tabs move the shape;
 * every position is a button that reveals its role. Fully keyboard operable,
 * and motion is skipped for users who prefer reduced motion.
 */
export function FormationPitch({ className }: { className?: string }) {
  const id = useId();
  const [phase, setPhase] = useState<PhaseKey>("build");
  const [selectedId, setSelectedId] = useState(DEFAULT_SLOT.id);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activePhase = FORMATION_PHASES.find((p) => p.key === phase) ?? FORMATION_PHASES[0];
  const selected = FORMATION_SLOTS.find((slot) => slot.id === selectedId) ?? DEFAULT_SLOT;
  const role = FORMATION_ROLES[selected.role];

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = FORMATION_PHASES.length - 1;
    const keyToIndex: Record<string, number> = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const nextIndex = keyToIndex[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    const next = FORMATION_PHASES[nextIndex];
    if (!next) return;
    setPhase(next.key);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className={cn("grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center", className)}>
      <div className="relative mx-auto aspect-[68/104] w-full max-w-[27rem] overflow-hidden rounded-[6px] border border-white/15 bg-pitch-800 shadow-[0_50px_100px_-50px_rgb(0_0_0/0.8)]">
        <PitchMarkings />
        <p className="eyebrow absolute top-[3.5%] left-1/2 -translate-x-1/2 text-[0.6rem] text-white/40">Attack ↑</p>
        <ul aria-label={`Positions in the ${activePhase?.label.toLowerCase()} phase`} className="absolute inset-0">
          {FORMATION_SLOTS.map((slot) => {
            const [x, y] = slot.positions[phase];
            const isSelected = slot.id === selected.id;
            const sharesRole = !isSelected && slot.role === selected.role;
            return (
              <m.li
                key={slot.id}
                className="pointer-events-none absolute inset-0"
                initial={false}
                animate={{ x: `${x}%`, y: `${y}%` }}
                transition={SPRING}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${slot.short}, ${slot.name}`}
                  onClick={() => setSelectedId(slot.id)}
                  className={cn(
                    "pointer-events-auto absolute top-0 left-0 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-display text-[0.68rem] font-bold tracking-wide",
                    "transition-[background-color,color,border-color,box-shadow] duration-300 md:size-12",
                    isSelected && "border-gold-200 bg-gold-400 text-navy-950 shadow-[0_0_0_6px_rgb(251_197_22/0.2)]",
                    sharesRole && "border-gold-300/80 bg-navy-900/90 text-gold-200",
                    !isSelected && !sharesRole && "border-white/40 bg-navy-950/85 text-ivory-50 hover:border-gold-300",
                  )}
                >
                  {slot.short}
                </button>
              </m.li>
            );
          })}
        </ul>
      </div>

      <div>
        <div
          role="tablist"
          aria-label="Phase of play"
          className="inline-flex gap-1 rounded-[4px] border border-white/15 bg-white/[0.03] p-1"
        >
          {FORMATION_PHASES.map((p, index) => {
            const isActive = p.key === phase;
            return (
              <button
                key={p.key}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${p.key}`}
                aria-selected={isActive}
                aria-controls={`${id}-panel`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setPhase(p.key)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  "h-10 rounded-[3px] px-5 font-display text-xs font-semibold tracking-[0.16em] uppercase transition-colors duration-300",
                  isActive ? "bg-gold-400 text-navy-950" : "text-ivory-50/75 hover:bg-white/8 hover:text-ivory-50",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${phase}`}
          tabIndex={0}
          className="mt-8 min-h-44"
        >
          <p className="eyebrow text-[0.65rem] text-gold-300">Principle</p>
          <p className="mt-3 font-display text-display-sm font-extrabold uppercase">{activePhase?.principle}</p>
          <p className="mt-4 max-w-lg leading-relaxed text-navy-100">{activePhase?.description}</p>
        </div>

        <div aria-live="polite" aria-atomic="true" className="mt-8 rounded-[4px] border border-white/12 bg-white/[0.04] p-6">
          <p className="eyebrow text-[0.62rem] text-navy-200">Selected position</p>
          <p className="mt-2 font-display text-xl font-bold">{selected.name}</p>
          {/* The role line adds information only for paired positions (e.g. "Left back" → "Full-back"). */}
          {role.title.toLowerCase() !== selected.name.toLowerCase() ? (
            <p className="mt-1 font-display text-xs font-semibold tracking-[0.14em] text-gold-300 uppercase">
              {role.title}
            </p>
          ) : null}
          <p className="mt-3 text-sm leading-relaxed text-navy-100">{role.summary}</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-navy-300">
          Select a position on the pitch to explore its role. An illustration of the club&apos;s planned playing
          model, not a record of matches played.
        </p>
      </div>
    </div>
  );
}
