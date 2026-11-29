'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { personalInfo, pullQuote } from '@/data/personal';
import { projects, type Project } from '@/data/projects';
import { experiences } from '@/data/experience';
import { degrees } from '@/data/education';

const repo = (url: string) => url.split('/').pop() ?? '';

// Short names a visitor can type: open portal
const featured: [string, string][] = [
  ['portal', 'PlacementPortalApp'],
  ['clinic', 'Healthcare-Appointment-Follow-up-Manager'],
  ['mcq', 'SmartMCQsolver'],
  ['finsight', 'Langchain-Workshop'],
  ['inventory', 'Inventory-app'],
  ['toxic', 'MLtextclassificationpipeline'],
  ['forecast', 'Cerebal-ross-store-sales-problem'],
];
const bySlug = new Map(featured.map(([slug, name]) => [slug, projects.find((p) => repo(p.github) === name)!]));

const buttons = ['about', 'projects', 'race', 'kill redis', 'bugs', 'skills', 'experience', 'resume', 'contact'];
const commands = [...buttons, 'open', 'help', 'clear'];

// From the "Engineering stories" in the Placement Portal README.
const bugs: [string, string, string][] = [
  ['Stale student list', 'Approving a drive deleted one cache key, but the data was stored under another.', 'Versioned cache namespaces, with regression tests.'],
  ['A cache that never hit', "The key used Python's hash(), which differs between processes.", 'Switched to SHA-256.'],
  ['Jobs pending forever', 'The app checked that Redis was up, not that a worker was running.', 'A job is queued only if a worker answers a ping; otherwise it runs inline.'],
  ['Permanent lock-out', 'The rate limiter counted and set expiry in two calls. A crash between them left no expiry.', 'Made both one atomic transaction.'],
];

type Run = (cmd: string) => void;
type Entry = { id: number; cmd: string; out: React.ReactNode };

const dim = 'text-mute';
const link = 'underline decoration-accent underline-offset-4 hover:text-accent';

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
    </a>
  );
}

function ProjectView({ p }: { p: Project }) {
  return (
    <div className="space-y-3">
      <p className="font-semibold text-accent">{p.title}</p>
      <p>{p.plain ? `${p.plain.problem} ${p.plain.built}` : p.description}</p>
      {p.metrics && (
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {p.metrics.map((m) => (
            <li key={m.label}>
              <span className="text-2xl font-semibold">{m.value}</span> <span className={dim}>{m.label}</span>
            </li>
          ))}
        </ul>
      )}
      {p.flow && <p className={dim}>{p.flow.join('  ->  ')}</p>}
      <ul className="space-y-1">
        {(p.highlights ?? []).slice(0, 3).map((h) => (
          <li key={h}>- {h}</li>
        ))}
      </ul>
      <p className={dim}>{p.tech.join(' / ')}</p>
      <p className="flex gap-4">
        <Ext href={p.github}>source code</Ext>
        {p.live && <Ext href={p.live}>live demo</Ext>}
      </p>
    </div>
  );
}

// Same behaviour as the fallback in the Placement Portal, as an illustration.
function Demo({ startDown }: { startDown: boolean }) {
  const [down, setDown] = useState(startDown);
  return (
    <div className="space-y-2">
      <p>Illustration of the fallback in my Placement Portal.</p>
      <button type="button" onClick={() => setDown(!down)} aria-pressed={down} className="rounded border border-accent px-3 py-1 text-accent hover:bg-accent hover:text-paper">
        {down ? 'restore redis' : 'kill redis'}
      </button>
      <pre className="overflow-x-auto leading-relaxed">
        {down
          ? 'redis        DOWN\ncache        in-process   (fallback)\njobs         run inline   (fallback)\nrequest      served'
          : 'redis        up\ncache        redis\njobs         queued\nrequest      served'}
      </pre>
    </div>
  );
}

// Two requests for one slot. A simulation of why the check and the write must be one step.
function Race() {
  const [mode, setMode] = useState<'naive' | 'safe' | null>(null);
  const button = 'rounded border border-accent px-3 py-1 text-accent hover:bg-accent hover:text-paper';
  const log = {
    naive: `user A  reads slot: free
user B  reads slot: free
user A  writes booking   ok
user B  writes booking   ok
result  2 bookings for 1 slot   BUG`,
    safe: `user A  take slot only if still free   ok
user B  take slot only if still free   refused
result  1 booking for 1 slot`,
  };
  return (
    <div className="space-y-2">
      <p>Two people book the last appointment at the same moment. Simulation.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} aria-pressed={mode === 'naive'} onClick={() => setMode('naive')}>check, then book</button>
        <button type="button" className={button} aria-pressed={mode === 'safe'} onClick={() => setMode('safe')}>compare-and-set</button>
      </div>
      {mode && <pre className="overflow-x-auto leading-relaxed" aria-live="polite">{log[mode]}</pre>}
      <p className={dim}>
        The second approach is what my <Ext href="https://github.com/Jainparth22/Healthcare-Appointment-Follow-up-Manager">clinic booking system</Ext> uses.
      </p>
    </div>
  );
}

function output(raw: string, run: Run): React.ReactNode {
  const [name, arg] = raw.trim().toLowerCase().split(/\s+/);

  if (name === 'help')
    return (
      <p>
        Commands: {commands.join(', ')}. <span className={dim}>Try: open portal</span>
      </p>
    );

  if (name === 'about' || name === 'whoami')
    return (
      <div className="space-y-2">
        <p className="text-lg">{pullQuote}</p>
        <p className={dim}>I build services that stay correct under concurrency and keep running when dependencies fail, and ML systems whose results I can defend.</p>
      </div>
    );

  if (name === 'projects' || name === 'ls')
    return (
      <div>
        <ul>
          {featured.map(([slug]) => {
            const p = bySlug.get(slug)!;
            return (
              <li key={slug}>
                <button type="button" onClick={() => run(`open ${slug}`)} className="grid w-full gap-x-4 py-1 text-left hover:text-accent sm:grid-cols-[7rem_1fr]">
                  <span className="text-accent">{slug}</span>
                  <span>{p.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={`mt-2 ${dim}`}>
          Click a name to open it. Everything else: <Ext href={`${personalInfo.github}?tab=repositories`}>GitHub</Ext>
        </p>
      </div>
    );

  if (name === 'open') {
    const p = bySlug.get(arg ?? '');
    return p ? <ProjectView p={p} /> : <p>No project called &quot;{arg ?? ''}&quot;. Type projects to see the names.</p>;
  }

  if (name === 'demo' || (name === 'kill' && arg === 'redis')) return <Demo startDown={name === 'kill'} />;

  if (name === 'race') return <Race />;

  if (name === 'bugs')
    return (
      <div className="space-y-4">
        <p>Bugs I found and fixed in my Placement Portal.</p>
        <ul className="space-y-4">
          {bugs.map(([title, cause, fix]) => (
            <li key={title}>
              <p className="font-semibold text-accent">{title}</p>
              <p>cause: {cause}</p>
              <p>fix: {fix}</p>
            </li>
          ))}
        </ul>
        <p><Ext href="https://github.com/Jainparth22/PlacementPortalApp#readme">Full list in the README</Ext></p>
      </div>
    );

  if (name === 'skills')
    return (
      <pre className="whitespace-pre-wrap leading-relaxed">
        {'languages   Python, C++, SQL, TypeScript, JavaScript\nbackend     FastAPI, Flask, PostgreSQL, Redis, Celery, Docker\nml          PyTorch, scikit-learn, LightGBM, Hugging Face\nai / rag    LangGraph, LangChain, FAISS, BM25, reranking'}
      </pre>
    );

  if (name === 'experience' || name === 'education')
    return (
      <ul className="space-y-3">
        <li>
          <p>{experiences[0].role}</p>
          <p className={dim}>{experiences[0].company} / {experiences[0].period}</p>
        </li>
        {degrees.map((d) => (
          <li key={d.institution}>
            <p>{d.degree}</p>
            <p className={dim}>{d.institution} / {d.period}</p>
          </li>
        ))}
        <li className={dim}>950+ day GeeksforGeeks streak / 200+ LeetCode problems</li>
      </ul>
    );

  if (name === 'resume')
    return (
      <p>
        <a href={personalInfo.resume} download className={link}>Download resume (PDF)</a>
      </p>
    );

  if (name === 'contact')
    return (
      <ul className="space-y-1">
        <li><a href={`mailto:${personalInfo.email}`} className={link}>{personalInfo.email}</a></li>
        <li><Ext href={personalInfo.linkedin}>LinkedIn</Ext></li>
        <li><Ext href={personalInfo.github}>GitHub</Ext></li>
      </ul>
    );

  return <p>Command not found: {name}. Type help.</p>;
}

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState('');
  const nextId = useRef(0);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const last = useRef<HTMLDivElement>(null);

  const run: Run = (cmd) => {
    const text = cmd.trim();
    if (!text) return;
    history.current.push(text);
    cursor.current = history.current.length;
    if (text.toLowerCase() === 'clear') {
      setEntries([]);
      return;
    }
    nextId.current += 1;
    const entry = { id: nextId.current, cmd: text, out: output(text, run) };
    setEntries((all) => [...all, entry]);
  };

  // Bring the newest answer into view, from its first line.
  useEffect(() => {
    if (entries.length) last.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [entries.length]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)));
      setValue(history.current[cursor.current] ?? '');
    }
    if (e.key === 'Tab' && value) {
      const hit = commands.find((c) => c.startsWith(value.toLowerCase()));
      if (hit) {
        e.preventDefault();
        setValue(hit);
      }
    }
  };

  return (
    <div className="mx-auto min-h-screen max-w-4xl px-4 pb-40 pt-6 font-mono text-sm">
      <header className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-b border-rule pb-4">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          Parth Jain<span className="text-accent">.</span>
        </h1>
        <Link href="/classic" className={link}>Plain page view</Link>
      </header>

      <p className={dim}>$ whoami</p>
      <p className="mt-1">Backend and ML engineer / VIT Bhopal + IIT Madras</p>
      <div className="mt-4">{output('about', run)}</div>
      <p className="mt-6">Click a command below, or type one and press Enter.</p>

      <div aria-live="polite">
        {entries.map((e, i) => (
          <div key={e.id} ref={i === entries.length - 1 ? last : undefined} className="mt-8 scroll-mt-4">
            <p className="mb-2">
              <span className="text-accent">$</span> {e.cmd}
            </p>
            {e.out}
          </div>
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-rule bg-paper">
        <div className="mx-auto max-w-4xl px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {buttons.map((b) => (
              <button key={b} type="button" onClick={() => run(b)} className="rounded border border-rule bg-sheet px-3 py-1.5 hover:border-accent hover:text-accent">
                {b}
              </button>
            ))}
          </div>
          <form
            className="mt-3 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              run(value);
              setValue('');
            }}
          >
            <span className="text-accent">$</span>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={onKey}
              aria-label="Type a command"
              placeholder="help"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full bg-transparent py-1 text-base outline-none focus-visible:border-b focus-visible:border-accent"
            />
          </form>
        </div>
      </div>
    </div>
  );
}
