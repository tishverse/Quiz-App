import { useEffect, useState } from 'react';
import { Trophy, Crown, Medal, Award } from 'lucide-react';
import api, { errorText } from '../api';
import Navbar from '../components/Navbar';
import Background from '../components/Background';
import { Spinner } from '../components/ui';

const TONE = {
  1: { hex: '#C9B36B', rgb: '201,179,107', Icon: Crown, label: '1st', pedestal: 'h-28' },
  2: { hex: '#A9B0BF', rgb: '169,176,191', Icon: Medal, label: '2nd', pedestal: 'h-20' },
  3: { hex: '#B89A80', rgb: '184,154,128', Icon: Award, label: '3rd', pedestal: 'h-14' },
};

function Avatar({ name, size = 'h-10 w-10', hex = '#A99BE8' }) {
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full text-sm font-semibold uppercase text-[#E1E4EC]`}
      style={{ background: `${hex}33`, border: `1px solid ${hex}66` }}>
      {name?.[0]}
    </span>
  );
}

function PodiumCard({ player, me, delayS }) {
  const t = TONE[player.rank];
  const first = player.rank === 1;
  return (
    <div className="fade-up flex min-w-0 flex-1 flex-col items-center" style={{ animationDelay: `${delayS}s` }}>
      <div className={`glass-strong w-full rounded-3xl px-2 text-center transition duration-300 hover:-translate-y-1 sm:px-4 ${first ? 'py-6' : 'py-4'}`}
        style={{ borderColor: `rgba(${t.rgb},0.4)`, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 24px 50px -28px rgba(${t.rgb},0.45)` }}>
        <t.Icon className={`mx-auto ${first ? 'h-7 w-7' : 'h-5 w-5'}`} style={{ color: t.hex }} />
        <div className="mt-3 flex justify-center">
          <Avatar name={player.username} hex={t.hex} size={first ? 'h-16 w-16 text-xl' : 'h-12 w-12'} />
        </div>
        <p className="mt-3 truncate font-semibold">{player.username}</p>
        {player.username === me && <p className="text-xs text-[#A99BE8]">(you)</p>}
        <p className={`mt-1 font-semibold ${first ? 'text-2xl' : 'text-lg'}`} style={{ color: t.hex }}>
          {player.best_percentage}%
        </p>
        <p className="text-xs text-[#8F97AD]">best score</p>
      </div>
      <div className={`mt-2 flex w-[88%] items-start justify-center rounded-t-2xl pt-2 text-lg font-semibold ${t.pedestal}`}
        style={{ background: `linear-gradient(180deg, rgba(${t.rgb},0.28), rgba(${t.rgb},0.04))`, color: t.hex, borderTop: `1px solid rgba(${t.rgb},0.4)` }}>
        {t.label}
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);
  const me = localStorage.getItem('username');

  useEffect(() => {
    api.get('/leaderboard/')
      .then((res) => { setRows(res.data); setTimeout(() => setReady(true), 100); })
      .catch((err) => setError(errorText(err)));
  }, []);

  const top = rows ? rows.slice(0, 3) : [];
  const rest = rows ? rows.slice(3) : [];
  // podium order: 2nd, 1st, 3rd
  const podium = [top[1], top[0], top[2]].filter(Boolean);

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <Navbar />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        {/* Header */}
        <header className="fade-up flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#A99BE8]/15">
            <Trophy className="h-7 w-7 text-[#A99BE8]" />
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Leaderboard</h1>
            <p className="text-[#8F97AD]">See how you rank among other players.</p>
          </div>
        </header>

        {error && <div className="rounded-xl bg-red-400/10 p-3 text-red-300">{error}</div>}
        {!rows && !error && <Spinner />}

        {rows && rows.length === 0 && (
          <section className="glass-strong fade-up rounded-3xl p-10 text-center">
            <Trophy className="mx-auto h-10 w-10 text-[#8F97AD]" />
            <p className="mt-3 text-xl font-semibold">No rankings yet</p>
            <p className="mt-1 text-[#8F97AD]">Complete a quiz to claim the first spot.</p>
          </section>
        )}

        {/* Podium */}
        {podium.length > 0 && (
          <section className="flex items-end gap-2 sm:gap-4">
            {podium.map((p, i) => (
              <PodiumCard key={p.rank} player={p} me={me} delayS={0.1 + i * 0.1} />
            ))}
          </section>
        )}

        {/* Remaining rankings */}
        {rest.length > 0 && (
          <section className="glass-soft fade-up rounded-3xl p-4 sm:p-6" style={{ animationDelay: '0.4s' }}>
            <h2 className="mb-4 px-2 text-lg font-semibold">Rankings</h2>
            <ul className="space-y-2">
              {rest.map((r) => {
                const mine = r.username === me;
                return (
                  <li key={r.rank}
                    className={`rounded-2xl border px-3 py-3 transition duration-200 hover:translate-x-1 hover:bg-white/[0.06] sm:px-4 ${
                      mine ? 'border-[#A99BE8]/50 bg-[#A99BE8]/10' : 'border-white/5 bg-white/[0.03]'}`}>
                    <div className="flex items-center gap-3">
                      <span className="w-7 text-center font-semibold text-[#8F97AD]">{r.rank}</span>
                      <Avatar name={r.username} hex={mine ? '#A99BE8' : '#8FA8C8'} />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {r.username}{mine && <span className="ml-2 text-xs text-[#A99BE8]">(you)</span>}
                      </span>
                      <span className="font-semibold text-[#8FA8C8]">{r.best_percentage}%</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full transition-all duration-1000"
                        style={{ width: ready ? `${r.best_percentage}%` : '0%', background: mine ? '#A99BE8' : '#8FA8C8' }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {rows && rows.length > 0 && rest.length === 0 && (
          <p className="text-center text-sm text-[#8F97AD]">More players will appear here as they complete quizzes.</p>
        )}
      </main>
    </div>
  );
}