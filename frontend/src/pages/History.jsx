import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, ListChecks, Gauge, Trophy, Target, ArrowRight, ChevronDown, Check } from 'lucide-react';
import api, { errorText } from '../api';
import Navbar from '../components/Navbar';
import Background from '../components/Background';
import { Spinner } from '../components/ui';

const COLORS = {
  easy: { hex: '#A3B8A5', rgb: '163,184,165' },
  medium: { hex: '#8FA8C8', rgb: '143,168,200' },
  hard: { hex: '#A99BE8', rgb: '169,155,232' },
};
const FILTERS = ['all', 'easy', 'medium', 'hard'];
const SORTS = [
  ['newest', 'Newest first'],
  ['oldest', 'Oldest first'],
  ['score', 'Highest score'],
];

// Cosmetic label only, based on the backend percentage
function verdict(p) {
  if (p >= 80) return { text: 'Excellent', color: '#A3B8A5' };
  if (p >= 50) return { text: 'Good', color: '#8FA8C8' };
  return { text: 'Keep practicing', color: '#B89A80' };
}

function SortDropdown({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const current = options.find(([v]) => v === value);

  // close on outside click
  useEffect(() => {
    const onDown = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  function toggle() {
    setActive(Math.max(0, options.findIndex(([v]) => v === value)));
    setOpen(!open);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') return setOpen(false);
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) return toggle(); setActive((i) => (i + 1) % options.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (!open) return toggle(); setActive((i) => (i - 1 + options.length) % options.length); }
    else if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); onChange(options[active][0]); setOpen(false); }
  }

  return (
    <div ref={wrap} className="relative" onKeyDown={onKeyDown}>
      <button type="button" onClick={toggle} aria-haspopup="listbox" aria-expanded={open} aria-label="Sort attempts"
        className={`flex min-w-[10.5rem] items-center justify-between gap-3 rounded-full border bg-[#22283A] px-4 py-1.5 text-sm text-[#E1E4EC] transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8] ${open ? 'border-[#A99BE8]/60' : 'border-[#A99BE8]/25 hover:border-[#A99BE8]/45'}`}>
        <span>{current?.[1]}</span>
        <ChevronDown className={`h-4 w-4 text-[#A99BE8] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <ul role="listbox" aria-label="Sort options"
        className={`absolute right-0 z-30 mt-2 w-full min-w-[11rem] origin-top-right overflow-hidden rounded-2xl border border-[#A99BE8]/25 bg-[#22283A] p-1.5 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.8)] transition duration-200 ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1 scale-95 opacity-0'}`}>
        {options.map(([v, label], i) => {
          const selected = v === value;
          return (
            <li key={v} role="option" aria-selected={selected}
              onClick={() => { onChange(v); setOpen(false); }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${selected ? 'bg-[#A99BE8]/20 text-[#E1E4EC]'
                  : active === i ? 'bg-white/[0.06] text-[#E1E4EC]' : 'text-[#8F97AD]'}`}>
              {label}
              {selected && <Check className="h-4 w-4 text-[#A99BE8]" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function History() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.get('/quiz/history/')
      .then((res) => { setItems(res.data); setTimeout(() => setReady(true), 100); })
      .catch((err) => setError(errorText(err)));
  }, []);

  const count = items?.length || 0;
  const avg = count ? items.reduce((s, a) => s + a.percentage, 0) / count : 0;
  const best = count ? Math.max(...items.map((a) => a.percentage)) : 0;
  const totalQ = count ? items.reduce((s, a) => s + a.total, 0) : 0;
  const accuracy = totalQ ? (items.reduce((s, a) => s + a.score, 0) / totalQ) * 100 : 0;

  const summary = [
    { label: 'Quizzes attempted', value: count, Icon: ListChecks, hex: '#A99BE8' },
    { label: 'Average score', value: `${avg.toFixed(1)}%`, Icon: Gauge, hex: '#8FA8C8' },
    { label: 'Best score', value: `${best}%`, Icon: Trophy, hex: '#C9B36B' },
    { label: 'Overall accuracy', value: `${accuracy.toFixed(1)}%`, Icon: Target, hex: '#A3B8A5' },
  ];

  const shown = (items || [])
    .filter((a) => filter === 'all' || a.difficulty === filter)
    .sort((a, b) => {
      if (sort === 'oldest') return new Date(a.date) - new Date(b.date);
      if (sort === 'score') return b.percentage - a.percentage || new Date(b.date) - new Date(a.date);
      return new Date(b.date) - new Date(a.date);
    });

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
        {/* Header */}
        <header className="fade-up flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#8FA8C8]/15">
            <HistoryIcon className="h-7 w-7 text-[#8FA8C8]" />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your Quiz History</h1>
            <p className="text-[#8F97AD]">Look back at your attempts and track your progress.</p>
          </div>
        </header>

        {error && <div className="rounded-xl bg-red-400/10 p-3 text-red-300">{error}</div>}
        {!items && !error && <Spinner />}

        {/* Empty state */}
        {items && count === 0 && (
          <section className="glass-strong fade-up rounded-3xl p-10 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A99BE8]/15">
              <HistoryIcon className="h-7 w-7 text-[#A99BE8]" />
            </span>
            <p className="mt-4 text-xl font-semibold">No attempts yet</p>
            <p className="mt-1 text-[#8F97AD]">Finish your first quiz and your progress will appear here.</p>
            <button onClick={() => navigate('/quiz/easy')}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-7 py-3 font-semibold text-[#171B2B] transition hover:-translate-y-0.5">
              Start your first quiz <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        )}

        {items && count > 0 && (
          <>
            {/* Performance overview */}
            <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {summary.map(({ label, value, Icon, hex }, i) => (
                <div key={label} className="glass fade-up rounded-2xl p-4 transition duration-300 hover:-translate-y-1"
                  style={{ animationDelay: `${0.1 + i * 0.07}s` }}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${hex}22` }}>
                    <Icon className="h-5 w-5" style={{ color: hex }} />
                  </span>
                  <p className="mt-3 text-2xl font-semibold">{value}</p>
                  <p className="text-sm text-[#8F97AD]">{label}</p>
                </div>
              ))}
            </section>

            {/* Filters + sorting */}
            <div className="fade-up relative z-20 flex flex-wrap items-center justify-between gap-3" style={{ animationDelay: '0.3s' }}>
              <div className="flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`rounded-full border px-4 py-1.5 text-sm capitalize transition ${filter === f
                        ? 'border-[#A99BE8]/50 bg-[#A99BE8]/20 text-[#E1E4EC]'
                        : 'border-white/10 text-[#8F97AD] hover:bg-white/5 hover:text-[#E1E4EC]'}`}>
                    {f}
                  </button>
                ))}
              </div>
              <SortDropdown value={sort} onChange={setSort} options={SORTS} />
            </div>

            {/* Attempts */}
            {shown.length === 0 ? (
              <section className="glass-soft rounded-3xl p-6 text-[#8F97AD]">No {filter} attempts yet.</section>
            ) : (
              <ul className="space-y-3">
                {shown.map((a, i) => {
                  const c = COLORS[a.difficulty] || COLORS.easy;
                  const v = verdict(a.percentage);
                  const d = new Date(a.date);
                  return (
                    <li key={a.id}
                      className="glass-soft fade-up rounded-2xl p-4 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.06]"
                      style={{ animationDelay: `${Math.min(i, 8) * 0.05}s`, borderLeft: `3px solid ${c.hex}` }}>
                      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 sm:grid-cols-[auto_1fr_auto_auto]">
                        <span className="w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
                          style={{ background: `rgba(${c.rgb},0.15)`, color: c.hex }}>
                          {a.difficulty}
                        </span>
                        <div className="order-3 col-span-2 text-sm text-[#8F97AD] sm:order-none sm:col-span-1">
                          {d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                          <span className="ml-2 text-xs">{d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-semibold">{a.score}/{a.total}</span>
                          <span className="ml-2 font-semibold" style={{ color: c.hex }}>{a.percentage}%</span>
                        </div>
                        <span className="order-4 hidden items-center gap-1.5 text-xs font-medium sm:flex" style={{ color: v.color }}>
                          <span className="h-2 w-2 rounded-full" style={{ background: v.color }} />
                          {v.text}
                        </span>
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full transition-all duration-1000"
                          style={{ width: ready ? `${a.percentage}%` : '0%', background: `linear-gradient(90deg, rgba(${c.rgb},0.45), ${c.hex})` }} />
                      </div>
                      <p className="mt-2 text-xs sm:hidden" style={{ color: v.color }}>{v.text}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </main>
    </div>
  );
}