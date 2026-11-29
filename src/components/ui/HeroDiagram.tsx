'use client';

import { useState } from 'react';

// An illustration of the fallback in my Placement Portal: take Redis down and the
// same request is still served, with an in-process cache and the job run inline.
export default function HeroDiagram() {
  const [down, setDown] = useState(false);
  const label = 'fill-ink font-mono';
  const sub = 'fill-mute font-mono';
  const box = 'fill-sheet stroke-ink';
  const off = 'fill-paper stroke-rule';
  const on = 'fill-sheet stroke-accent';

  return (
    <figure className="w-full rounded-md border border-rule bg-sheet/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-mono text-xs uppercase tracking-widest text-mute">Try it: break my system</p>
        <button
          type="button"
          onClick={() => setDown(!down)}
          aria-pressed={down}
          className="shrink-0 rounded-md border border-accent px-3 py-1.5 font-mono text-xs text-accent hover:bg-accent hover:text-paper transition-colors"
        >
          {down ? 'Restore Redis' : 'Kill Redis'}
        </button>
      </div>

      <svg viewBox="0 0 480 250" className="w-full h-auto" role="img" aria-label={down ? 'Redis is down. The API uses its own in-process cache and runs the job inline.' : 'The API uses Redis for the cache and the job queue.'}>
        <g className="stroke-accent flow-line" fill="none" strokeWidth="1.5">
          <path d="M100 125 H140" />
          {down ? (
            <>
              <path d="M200 147 V200 H300" />
              <path d="M230 147 V170 H300" />
            </>
          ) : (
            <>
              <path d="M250 125 H275 V47 H300" />
              <path d="M250 125 H300" />
            </>
          )}
        </g>

        <rect x="10" y="103" width="90" height="44" rx="4" className={box} />
        <text x="55" y="130" textAnchor="middle" fontSize="13" className={label}>Client</text>

        <rect x="140" y="103" width="110" height="44" rx="4" strokeWidth="1.8" className={box} />
        <text x="195" y="130" textAnchor="middle" fontSize="13" className={label}>API</text>

        <rect x="300" y="25" width="170" height="44" rx="4" className={down ? off : box} />
        <text x="385" y="52" textAnchor="middle" fontSize="13" className={down ? sub : label}>Redis cache</text>
        <rect x="300" y="103" width="170" height="44" rx="4" className={down ? off : box} />
        <text x="385" y="130" textAnchor="middle" fontSize="13" className={down ? sub : label}>Redis job queue</text>

        <rect x="300" y="155" width="170" height="30" rx="4" className={down ? on : off} />
        <text x="385" y="175" textAnchor="middle" fontSize="12" className={down ? label : sub}>run job inline</text>
        <rect x="300" y="190" width="170" height="30" rx="4" className={down ? on : off} />
        <text x="385" y="210" textAnchor="middle" fontSize="12" className={down ? label : sub}>in-process cache</text>
      </svg>

      <p aria-live="polite" className="mt-2 font-mono text-xs leading-relaxed">
        <span className="text-accent">request served</span>
        <span className="text-mute">
          {down ? ' / cache: in-process / job: inline. Degraded, not down.' : ' / cache: Redis / job: queued.'}
        </span>
      </p>
      <figcaption className="mt-2 text-xs text-mute">
        Illustration of the fallback built into my{' '}
        <a href="https://github.com/Jainparth22/PlacementPortalApp" target="_blank" rel="noopener noreferrer" className="underline hover:text-accent">
          Placement Portal
        </a>
        .
      </figcaption>
    </figure>
  );
}
