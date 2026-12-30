import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorText } from '../api';
import Navbar from '../components/Navbar';
import { Spinner } from '../components/ui';

const LEVELS = [
  { key: 'easy', title: 'Easy', minutes: 15, desc: 'Warm up with the basics.', hex: '#A3B8A5', rgb: '163,184,165' },
  { key: 'medium', title: 'Medium', minutes: 10, desc: 'A balanced challenge.', hex: '#8FA8C8', rgb: '143,168,200' },
  { key: 'hard', title: 'Hard', minutes: 5, desc: 'Tough questions, tight clock.', hex: '#A99BE8', rgb: '169,155,232' },
];
const delay = (s) => ({ animationDelay: `${s}s` });

function Counter({ value, suffix = '', decimals = 0 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min((t - start) / 1000, 1);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{n.toFixed(decimals)}{suffix}</>;
}

function Ring({ pct, ready, id, from, to, children }) {
  const r = 38, c = 2 * Math.PI * r;
  return (
    <div className="relative h-24 w-24">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} /><stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(225,228,236,0.08)" strokeWidth="7" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={`url(#${id})`} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={ready ? c * (1 - Math.min(pct, 100) / 100) : c}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-lg font-semibold">{children}</div>
    </div>
  );
}

function MagneticButton({ children, onClick, className = '' }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.22}px)`;
  };
  return (
    <button ref={ref} onClick={onClick} onMouseMove={move} onMouseLeave={() => (ref.current.style.transform = '')}
      className={`shine rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-8 py-3.5 font-semibold text-[#171B2B] shadow-[0_10px_30px_-10px_rgba(169,155,232,0.55),inset_0_1px_0_rgba(255,255,255,0.4)] transition duration-150 hover:shadow-[0_14px_36px_-10px_rgba(143,168,200,0.6),inset_0_1px_0_rgba(255,255,255,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BE8] ${className}`}>
      {children}
    </button>
  );
}

// Abstract artwork, one per difficulty
function Art({ k, rgb }) {
  const box = 'pointer-events-none absolute -right-8 -top-8 h-44 w-44';
  if (k === 'easy') return (
    <div className={box}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="absolute rounded-full border"
          style={{ inset: i * 24, borderStyle: i === 1 ? 'dashed' : 'solid', borderColor: `rgba(${rgb},${0.45 - i * 0.12})`,
            animation: `spinSlow ${14 + i * 6}s linear infinite ${i === 1 ? 'reverse' : ''}` }} />
      ))}
      <span className="absolute inset-[62px] rounded-full" style={{ background: `rgba(${rgb},0.35)`, filter: 'blur(14px)' }} />
    </div>
  );
  if (k === 'medium') return (
    <div className={box}>
      <span className="absolute inset-6 rounded-2xl border" style={{ borderColor: `rgba(${rgb},0.45)`, animation: 'spinSlow 22s linear infinite' }} />
      <span className="absolute inset-10 rounded-xl border" style={{ borderColor: `rgba(${rgb},0.3)`, animation: 'spinSlow 16s linear infinite reverse' }} />
      <span className="absolute inset-[58px] rotate-45 rounded-md"
        style={{ background: `linear-gradient(135deg, rgba(${rgb},0.65), rgba(${rgb},0.08))`, boxShadow: `0 0 22px rgba(${rgb},0.35)` }} />
    </div>
  );
  return (
    <div className={box}>
      <span className="absolute inset-4 rounded-full opacity-50"
        style={{ background: `conic-gradient(from 0deg, transparent, rgba(${rgb},0.6), transparent 60%)`, filter: 'blur(6px)', animation: 'spinSlow 8s linear infinite' }} />
      <span className="absolute inset-[44px]"
        style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', background: `linear-gradient(160deg, rgba(${rgb},0.85), rgba(${rgb},0.08))`,
          filter: `drop-shadow(0 0 10px rgba(${rgb},0.45))`, animation: 'float 6s ease-in-out infinite' }} />
    </div>
  );
}

function TiltCard({ level, onClick, delayS }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', `${(0.5 - py) * 10}deg`);
    el.style.setProperty('--ry', `${(px - 0.5) * 12}deg`);
    el.style.setProperty('--gx', `${px * 100}%`);
    el.style.setProperty('--gy', `${py * 100}%`);
  };
  const reset = () => {
    ref.current.style.removeProperty('--rx');
    ref.current.style.removeProperty('--ry');
  };
  const { rgb, hex } = level;
  return (
    <div className="tilt-wrap fade-up" style={delay(delayS)}>
      <button ref={ref} onClick={onClick} onMouseMove={move} onMouseLeave={reset} className="tilt overflow-hidden"
        style={{
          '--rgb': rgb,
          background: `linear-gradient(145deg, rgba(${rgb},0.16), rgba(34,40,58,0.55) 50%, rgba(${rgb},0.05))`,
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          border: `1px solid rgba(${rgb},0.22)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 20px 50px -28px rgba(0,0,0,0.8)`,
        }}>
        <span className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full blur-3xl"
          style={{ background: `rgba(${rgb},0.18)` }} />
        <Art k={level.key} rgb={rgb} />
        <div className="relative z-10 p-6 pt-16">
          <h3 className="text-3xl font-semibold" style={{ color: hex }}>{level.title}</h3>
          <p className="mt-1 text-[#8F97AD]">{level.desc}</p>
          <div className="mt-5 flex items-center gap-2 text-sm text-[#E1E4EC]">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">10 questions</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">⏱ {level.minutes} min</span>
          </div>
          <p className="mt-5 font-semibold" style={{ color: hex }}>Start →</p>
        </div>
      </button>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [history, setHistory] = useState(null);
  const [top, setTop] = useState([]);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const rootRef = useRef(null);
  const levelsRef = useRef(null);
  const heroRef = useRef(null);
  const me = localStorage.getItem('username');

  const stars = useMemo(() => Array.from({ length: 36 }, () => ({
    left: Math.random() * 100, top: Math.random() * 100,
    size: 1 + Math.random() * 2, delay: Math.random() * 5,
  })), []);

  useEffect(() => {
    Promise.all([api.get('/quiz/history/'), api.get('/leaderboard/')])
      .then(([h, l]) => {
        setHistory(h.data);
        setTop(l.data.slice(0, 3));
        setTimeout(() => setReady(true), 100);
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  function onMove(e) {
    const s = rootRef.current.style;
    s.setProperty('--mx', `${e.clientX}px`);
    s.setProperty('--my', `${e.clientY}px`);
  }
  function onHeroMove(e) {
    const r = heroRef.current.getBoundingClientRect();
    heroRef.current.style.setProperty('--hx', `${e.clientX - r.left}px`);
    heroRef.current.style.setProperty('--hy', `${e.clientY - r.top}px`);
  }

  const count = history?.length || 0;
  const avg = count ? history.reduce((s, a) => s + a.percentage, 0) / count : 0;
  const best = count ? Math.max(...history.map((a) => a.percentage)) : 0;
  const totalQ = count ? history.reduce((s, a) => s + a.total, 0) : 0;
  const accuracy = totalQ ? (history.reduce((s, a) => s + a.score, 0) / totalQ) * 100 : 0;

  const stats = [
    { label: 'Quizzes attempted', value: count, suffix: '', pct: Math.min(count * 10, 100), from: '#A99BE8', to: '#8FA8C8', hint: 'Goal: 10' },
    { label: 'Average score', value: avg, suffix: '%', pct: avg, from: '#8FA8C8', to: '#A3B8A5' },
    { label: 'Best score', value: best, suffix: '%', pct: best, from: '#A3B8A5', to: '#8FA8C8' },
    { label: 'Accuracy', value: accuracy, suffix: '%', pct: accuracy, from: '#A99BE8', to: '#A3B8A5' },
  ];

  const daily = LEVELS[new Date().getDate() % 3];
  const dailyBest = history?.filter((a) => a.difficulty === daily.key).reduce((m, a) => Math.max(m, a.percentage), 0) || 0;
  const levelOf = (k) => LEVELS.find((l) => l.key === k) || LEVELS[0];
  const medals = ['#C9B36B', '#A9B0BF', '#B89A80'];

  return (
    <div ref={rootRef} onMouseMove={onMove} className="relative isolate min-h-screen bg-[#171B2B]">
      {/* ===== BACKGROUND LAYERS ===== */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(165deg,#141827 0%,#1B2033 45%,#131625 100%)' }} />
        <div className="drift-1 absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#A99BE8]/20 blur-[110px]" />
        <div className="drift-2 absolute -right-40 top-1/4 h-[30rem] w-[30rem] rounded-full bg-[#8FA8C8]/15 blur-[110px]" />
        <div className="drift-3 absolute -bottom-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-[#A3B8A5]/10 blur-[120px]" />
        <div className="bg-grid absolute inset-0" />
        {stars.map((s, i) => (
          <span key={i} className="star" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />
        ))}
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(420px circle at var(--mx,60%) var(--my,20%), rgba(169,155,232,0.11), transparent 60%)' }} />
      </div>

      <Navbar />
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {error && <div className="rounded-xl bg-red-400/10 p-3 text-red-300">{error}</div>}

        {/* ===== HERO ===== */}
        <section ref={heroRef} onMouseMove={onHeroMove}
          className="hero-bg fade-up relative overflow-hidden rounded-[2rem] border border-white/10 p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_30px_80px_-30px_rgba(0,0,0,0.9)] md:p-12">
          <div className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(320px circle at var(--hx,70%) var(--hy,30%), rgba(143,168,200,0.20), transparent 60%)' }} />
          <div className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E1E4EC] shadow-[0_0_14px_4px_rgba(169,155,232,0.55)]"
            style={{ left: 'var(--hx,70%)', top: 'var(--hy,30%)' }} />
          {stars.slice(0, 22).map((s, i) => (
            <span key={i} className="star pointer-events-none"
              style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />
          ))}
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs uppercase tracking-widest text-[#8FA8C8]">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#A3B8A5]" /> QuizVerse
            </span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
              Welcome back,{' '}
              <span className="bg-gradient-to-r from-[#E1E4EC] via-[#A99BE8] to-[#8FA8C8] bg-clip-text text-transparent">{me}</span>
            </h1>
            <p className="mt-3 max-w-lg text-lg text-[#B4BACB]">
              Every question you answer makes you sharper. Ready to beat your best score today?
            </p>
            <MagneticButton className="mt-6"
              onClick={() => levelsRef.current.scrollIntoView({ behavior: 'smooth' })}>
              Start Quiz →
            </MagneticButton>
          </div>
        </section>

        {/* ===== DIFFICULTY ===== */}
        <section ref={levelsRef} className="grid gap-5 md:grid-cols-3">
          {LEVELS.map((l, i) => (
            <TiltCard key={l.key} level={l} delayS={0.1 + i * 0.1} onClick={() => navigate(`/quiz/${l.key}`)} />
          ))}
        </section>

        {!history && !error ? <Spinner /> : history && (
          <>
            {/* ===== STATS ===== */}
            <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {stats.map((s, i) => (
                <div key={s.label} className="glass fade-up flex flex-col items-center rounded-3xl p-5 text-center" style={delay(0.2 + i * 0.08)}>
                  <Ring id={`ring${i}`} pct={s.pct} ready={ready} from={s.from} to={s.to}>
                    <Counter value={s.value} suffix={s.suffix} />
                  </Ring>
                  <p className="mt-3 text-sm text-[#E1E4EC]">{s.label}</p>
                  {s.hint && <p className="text-xs text-[#8F97AD]">{s.hint}</p>}
                </div>
              ))}
            </section>

            <div className="grid gap-5 md:grid-cols-2">
              {/* ===== RECENT ACTIVITY ===== */}
              <section className="glass-soft fade-up rounded-3xl p-6" style={delay(0.3)}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Recent activity</h3>
                  <button className="text-sm text-[#8FA8C8] hover:text-[#E1E4EC] hover:underline" onClick={() => navigate('/history')}>View all</button>
                </div>
                {count === 0 ? <p className="text-[#8F97AD]">No quizzes yet. Start one above!</p> : (
                  <ul className="space-y-2">
                    {history.slice(0, 5).map((a) => {
                      const l = levelOf(a.difficulty);
                      return (
                        <li key={a.id} className="flex items-center justify-between rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-2.5 transition hover:bg-white/[0.06]">
                          <span className="flex items-center gap-3">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.hex, boxShadow: `0 0 8px rgba(${l.rgb},0.6)` }} />
                            <span className="capitalize">{a.difficulty}</span>
                            <span className="text-xs text-[#8F97AD]">{new Date(a.date).toLocaleDateString()}</span>
                          </span>
                          <span>{a.score}/{a.total} · <span className="text-[#8FA8C8]">{a.percentage}%</span></span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* ===== LEADERBOARD PREVIEW ===== */}
              <section className="glass-soft fade-up rounded-3xl p-6" style={delay(0.4)}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Top performers</h3>
                  <button className="text-sm text-[#8FA8C8] hover:text-[#E1E4EC] hover:underline" onClick={() => navigate('/leaderboard')}>Full board</button>
                </div>
                {top.length === 0 ? <p className="text-[#8F97AD]">No results yet.</p> : (
                  <ul className="space-y-2">
                    {top.map((r) => (
                      <li key={r.rank} className="flex items-center justify-between rounded-2xl border bg-gradient-to-r to-transparent px-4 py-3 transition hover:translate-x-1"
                        style={{ borderColor: `${medals[r.rank - 1]}55`, backgroundImage: `linear-gradient(90deg, ${medals[r.rank - 1]}26, transparent)` }}>
                        <span className="flex items-center gap-3">
                          <span className="w-5 text-center text-lg font-semibold" style={{ color: medals[r.rank - 1] }}>{r.rank}</span>
                          <span className="font-medium">{r.username}</span>
                          {r.username === me && <span className="text-xs text-[#A99BE8]">(you)</span>}
                        </span>
                        <span className="font-semibold text-[#8FA8C8]">{r.best_percentage}%</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* ===== DAILY CHALLENGE ===== */}
            <section className="glass-strong fade-up relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-3xl p-7 md:flex-row md:items-center"
              style={{ ...delay(0.5), borderColor: `rgba(${daily.rgb},0.35)` }}>
              <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-50"
                style={{ background: `conic-gradient(from 0deg, transparent, rgba(${daily.rgb},0.5), transparent 60%)`, filter: 'blur(22px)', animation: 'spinSlow 12s linear infinite' }} />
              <div className="relative">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8F97AD]">Daily challenge</p>
                <h3 className="mt-1 text-2xl font-semibold" style={{ color: daily.hex }}>Today: {daily.title} quiz</h3>
                <p className="mt-1 text-[#B4BACB]">
                  {dailyBest ? `Your best on ${daily.title}: ${dailyBest}%. Can you beat it?` : `You haven't tried ${daily.title} yet. Set your first score!`}
                </p>
              </div>
              <MagneticButton className="relative" onClick={() => navigate(`/quiz/${daily.key}`)}>Start Challenge</MagneticButton>
            </section>
          </>
        )}
      </main>
    </div>
  );
}