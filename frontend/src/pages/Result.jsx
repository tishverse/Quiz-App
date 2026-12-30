import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw, LayoutDashboard, History as HistoryIcon, ChevronDown, Sparkles, CheckCircle2, XCircle, MinusCircle, Trophy, FileQuestion } from 'lucide-react';
import Navbar from '../components/Navbar';
import Background from '../components/Background';

const KEY = 'quizverse:last-result';
const COLORS = {
  easy: { hex: '#A3B8A5', rgb: '163,184,165' },
  medium: { hex: '#8FA8C8', rgb: '143,168,200' },
  hard: { hex: '#A99BE8', rgb: '169,155,232' },
};
const SAGE = '#A3B8A5', BRONZE = '#B89A80', GREY = '#8F97AD';

function Counter({ value, decimals = 0, suffix = '' }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min((t - start) / 1200, 1);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n.toFixed(decimals)}{suffix}</>;
}

function message(p) {
  if (p >= 80) return ['Outstanding work!', 'You really know your stuff. Keep that momentum going.'];
  if (p >= 50) return ['Nice effort!', 'Solid result. A little more practice and you will beat it.'];
  return ['Keep practicing!', 'Every attempt teaches you something. Review the answers below and try again.'];
}

export default function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  const me = localStorage.getItem('username');
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');

  // Use fresh result from the quiz page, otherwise the last saved one for THIS user
  const [r] = useState(() => {
    if (location.state) {
      try { sessionStorage.setItem(KEY, JSON.stringify({ user: me, data: location.state })); } catch { /* ignore */ }
      return location.state;
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      if (saved?.user === me) return saved.data;
    } catch { /* ignore */ }
    return null;
  });

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 150);
    return () => clearTimeout(t);
  }, []);

  if (!r) {
    return (
      <div className="relative isolate min-h-screen">
        <Background />
        <Navbar />
        <main className="mx-auto max-w-md px-4 py-16">
          <div className="glass-strong fade-up rounded-3xl p-8 text-center">
            <FileQuestion className="mx-auto h-10 w-10 text-[#8F97AD]" />
            <p className="mt-4 text-xl font-semibold">No result to show</p>
            <p className="mt-1 text-[#8F97AD]">Finish a quiz and your result will appear here. Past attempts are in your history.</p>
            <div className="mt-6 flex justify-center gap-3">
              <button onClick={() => navigate('/')}
                className="rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-6 py-2.5 font-semibold text-[#171B2B]">Dashboard</button>
              <button onClick={() => navigate('/history')}
                className="rounded-full border border-white/10 px-6 py-2.5 text-[#E1E4EC] transition hover:bg-white/5">History</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const c = COLORS[r.difficulty] || COLORS.easy;
  const review = r.review || [];
  const [headline, sub] = message(r.percentage);
  const celebrate = r.percentage >= 80;
  const R = 70, C = 2 * Math.PI * R;
  const pct = (n) => (r.total ? (n / r.total) * 100 : 0);

  const stats = [
    ['Total questions', r.total, GREY, FileQuestion],
    ['Correct', r.correct, SAGE, CheckCircle2],
    ['Incorrect', r.incorrect, BRONZE, XCircle],
    ['Unanswered', r.unanswered, GREY, MinusCircle],
    ['Final percentage', `${r.percentage}%`, c.hex, Trophy],
    ['Score', `${r.score}/${r.total}`, c.hex, Sparkles],
  ];
  const segments = [
    ['Correct', r.correct, SAGE],
    ['Incorrect', r.incorrect, BRONZE],
    ['Unanswered', r.unanswered, '#4A5168'],
  ];

  const status = (q) => (!q.your_answer ? 'unanswered' : q.your_answer === q.correct_answer ? 'correct' : 'incorrect');
  const shown = review.filter((q) => filter === 'all' || status(q) === filter);
  const badge = {
    correct: ['Correct', SAGE],
    incorrect: ['Incorrect', BRONZE],
    unanswered: ['Unanswered', GREY],
  };

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <Navbar />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">

        {/* ===== HERO ===== */}
        <section className="glass-strong fade-up relative overflow-hidden rounded-[2rem] p-8 text-center md:p-10">
          <span className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
            style={{ background: `rgba(${c.rgb},0.14)` }} />
          <p className="relative text-xs font-medium uppercase tracking-[0.25em]" style={{ color: c.hex }}>
            {r.difficulty} quiz complete
          </p>
          <h1 className="relative mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{headline}</h1>
          <p className="relative mx-auto mt-2 max-w-md text-[#8F97AD]">{sub}</p>

          <div className="relative mx-auto mt-8 h-48 w-48">
            {celebrate && [
              ['-left-6 top-4', 0], ['-right-6 top-10', 0.8], ['left-2 -bottom-2', 1.4], ['-right-2 bottom-4', 2],
            ].map(([pos, d], i) => (
              <Sparkles key={i} className={`absolute h-5 w-5 ${pos}`}
                style={{ color: c.hex, opacity: 0.7, animation: `float ${4 + i}s ease-in-out infinite ${d}s` }} />
            ))}
            <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label={`Score ${r.percentage} percent`}>
              <circle cx="80" cy="80" r={R} fill="none" stroke="rgba(225,228,236,0.08)" strokeWidth="10" />
              <circle cx="80" cy="80" r={R} fill="none" stroke={c.hex} strokeWidth="10" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={ready ? C * (1 - Math.min(r.percentage, 100) / 100) : C}
                style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-4xl font-semibold"><Counter value={r.percentage} decimals={r.percentage % 1 ? 1 : 0} suffix="%" /></p>
              <p className="text-sm text-[#8F97AD]">{r.score} / {r.total} correct</p>
            </div>
          </div>
        </section>

        {/* ===== OVERVIEW ===== */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {stats.map(([label, value, hex, Icon], i) => (
            <div key={label} className="glass fade-up rounded-2xl p-4 transition duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: `${hex}22` }}>
                <Icon className="h-5 w-5" style={{ color: hex }} />
              </span>
              <p className="mt-3 text-2xl font-semibold">{value}</p>
              <p className="text-sm text-[#8F97AD]">{label}</p>
            </div>
          ))}
        </section>

        {/* ===== BREAKDOWN ===== */}
        <section className="glass-soft fade-up rounded-3xl p-6" style={{ animationDelay: '0.3s' }}>
          <h2 className="text-lg font-semibold">Performance breakdown</h2>
          <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/10" role="img"
            aria-label={`${r.correct} correct, ${r.incorrect} incorrect, ${r.unanswered} unanswered`}>
            {segments.map(([label, n, hex]) => (
              <div key={label} className="h-full transition-all duration-1000"
                style={{ width: ready ? `${pct(n)}%` : '0%', background: hex }} />
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {segments.map(([label, n, hex]) => (
              <div key={label} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-4 py-2.5">
                <span className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: hex }} /> {label}
                </span>
                <span className="text-sm text-[#8F97AD]"><span className="font-semibold text-[#E1E4EC]">{n}</span> · {pct(n).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </section>

        {/* ===== ACTIONS ===== */}
        <section className="fade-up flex flex-wrap justify-center gap-3" style={{ animationDelay: '0.35s' }}>
          <button onClick={() => navigate(`/quiz/${r.difficulty}`)}
            className="shine flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-6 py-3 font-semibold text-[#171B2B] shadow-[0_10px_30px_-12px_rgba(169,155,232,0.6)] transition hover:-translate-y-0.5">
            <RotateCcw className="h-4 w-4" /> Retake Quiz
          </button>
          <button onClick={() => navigate('/')}
            className="flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 text-[#E1E4EC] transition hover:bg-white/5">
            <LayoutDashboard className="h-4 w-4" /> Back to Dashboard
          </button>
          <button onClick={() => navigate('/history')}
            className="flex items-center gap-2 rounded-full border border-white/10 px-6 py-3 text-[#E1E4EC] transition hover:bg-white/5">
            <HistoryIcon className="h-4 w-4" /> View Quiz History
          </button>
        </section>

        {/* ===== REVIEW ===== */}
        {review.length > 0 && (
          <section className="glass-soft fade-up rounded-3xl p-4 sm:p-6" style={{ animationDelay: '0.4s' }}>
            <button onClick={() => setOpen(!open)} aria-expanded={open}
              className="flex w-full items-center justify-between gap-3 text-left">
              <span>
                <span className="block text-lg font-semibold">Answer review</span>
                <span className="text-sm text-[#8F97AD]">{open ? 'Hide' : 'Show'} your answers and the correct ones</span>
              </span>
              <ChevronDown className={`h-5 w-5 shrink-0 text-[#8F97AD] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {['all', 'correct', 'incorrect', 'unanswered'].map((f) => (
                    <button key={f} onClick={() => setFilter(f)}
                      className={`rounded-full border px-4 py-1.5 text-sm capitalize transition ${
                        filter === f ? 'border-[#A99BE8]/50 bg-[#A99BE8]/20 text-[#E1E4EC]'
                          : 'border-white/10 text-[#8F97AD] hover:bg-white/5 hover:text-[#E1E4EC]'}`}>
                      {f}
                    </button>
                  ))}
                </div>

                {shown.length === 0 && <p className="text-[#8F97AD]">No {filter} questions.</p>}

                {shown.map((q) => {
                  const s = status(q);
                  const [label, hex] = badge[s];
                  const number = review.indexOf(q) + 1;
                  return (
                    <article key={q.id} className="fade-up rounded-2xl border border-white/5 bg-white/[0.03] p-4 sm:p-5"
                      style={{ borderLeft: `3px solid ${hex}` }}>
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium"><span className="mr-2 text-[#8F97AD]">{number}.</span>{q.text}</p>
                        <span className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                          style={{ background: `${hex}22`, color: hex }}>{label}</span>
                      </div>
                      <div className="mt-3 space-y-2">
                        {Object.entries(q.options).map(([letter, text]) => {
                          const isCorrect = letter === q.correct_answer;
                          const isWrongPick = letter === q.your_answer && !isCorrect;
                          return (
                            <div key={letter}
                              className="flex items-center gap-3 rounded-xl border px-3 py-2 text-sm"
                              style={{
                                borderColor: isCorrect ? `${SAGE}66` : isWrongPick ? `${BRONZE}66` : 'rgba(255,255,255,0.06)',
                                background: isCorrect ? `${SAGE}14` : isWrongPick ? `${BRONZE}14` : 'transparent',
                                color: isCorrect ? SAGE : isWrongPick ? BRONZE : GREY,
                              }}>
                              <span className="w-5 font-bold uppercase">{letter}</span>
                              <span className="flex-1">{text}</span>
                              {isCorrect && <span className="text-xs font-medium">Correct answer</span>}
                              {isWrongPick && <span className="text-xs font-medium">Your answer</span>}
                            </div>
                          );
                        })}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}