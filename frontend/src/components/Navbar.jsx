import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, User, Moon, Sun, LogOut, X, Loader2 } from 'lucide-react';
import api from '../api';
import { getTheme, setTheme } from '../theme';

export default function Navbar() {
  const navigate = useNavigate();
  const me = localStorage.getItem('username') || '';
  const [open, setOpen] = useState(false);
  const [theme, setThemeState] = useState(getTheme);
  const [profile, setProfile] = useState(false);
  const [history, setHistory] = useState(null); // null = loading, 'error' = failed
  const wrap = useRef(null);
  const btn = useRef(null);

  // close menu on outside click or Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  // close profile modal on Esc
  useEffect(() => {
    if (!profile) return;
    const onKey = (e) => { if (e.key === 'Escape') setProfile(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [profile]);

  function close() { setOpen(false); }

  function toggleTheme() {
    const t = theme === 'dark' ? 'light' : 'dark';
    setTheme(t);
    setThemeState(t);
  }

  function openProfile() {
    close();
    setProfile(true);
    setHistory(null);
    api.get('/quiz/history/').then((r) => setHistory(r.data)).catch(() => setHistory('error'));
  }

  function logout() {
    ['access', 'refresh', 'username'].forEach((k) => localStorage.removeItem(k));
    navigate('/login');
  }

  const link = ({ isActive }) =>
    `rounded-full px-4 py-1.5 text-sm transition ${
      isActive ? 'bg-[#A99BE8]/15 text-[#E1E4EC]' : 'text-[#8F97AD] hover:bg-white/5 hover:text-[#E1E4EC]'
    }`;

  const list = Array.isArray(history) ? history : [];
  const avg = list.length ? list.reduce((s, a) => s + a.percentage, 0) / list.length : 0;
  const best = list.length ? Math.max(...list.map((a) => a.percentage)) : 0;
  const item = 'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#E1E4EC] transition-colors hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none';

  return (
    <nav className="relative z-40 mx-auto mt-3 w-[calc(100%-2rem)] max-w-6xl">
      <div className="glass flex flex-wrap items-center justify-between gap-2 rounded-full px-5 py-2.5">
        <span className="text-xl font-semibold tracking-tight text-[#E1E4EC]">
          Quiz<span className="text-[#A99BE8]">Verse</span>
        </span>

        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={link}>Dashboard</NavLink>
          <NavLink to="/history" className={link}>History</NavLink>
          <NavLink to="/leaderboard" className={link}>Leaderboard</NavLink>
        </div>

        {/* ===== PROFILE ===== */}
        <div ref={wrap} className="relative">
          <button ref={btn} type="button" onClick={() => setOpen(!open)}
            aria-haspopup="menu" aria-expanded={open} aria-label="Open profile menu"
            className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition duration-200 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8] ${
              open ? 'border-[#A99BE8]/50' : 'border-white/10'}`}>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#A99BE8]/25 text-sm font-semibold uppercase text-[#E1E4EC]">
              {me[0] || '?'}
            </span>
            <span className="hidden max-w-[8rem] truncate text-[#E1E4EC] sm:block">{me}</span>
            <ChevronDown className={`h-4 w-4 text-[#A99BE8] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          </button>

                    <div role="menu" aria-label="Profile menu"
            className={`absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-2xl border border-white/10 bg-[#22283A] p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] transition duration-200 ${
              open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1 scale-95 opacity-0'}`}>

            {/* header */}
            <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A99BE8]/25 text-base font-semibold uppercase text-[#E1E4EC]">
                {me[0] || '?'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#E1E4EC]">{me}</p>
                <p className="text-xs text-[#8F97AD]">QuizVerse player</p>
              </div>
            </div>

            <div className="mt-2 space-y-0.5">
              <button role="menuitem" onClick={openProfile} className={item}>
                <User className="h-4 w-4 text-[#A99BE8]" /> My Profile
              </button>

              {/* theme row */}
              <div className="flex items-center justify-between rounded-xl px-3 py-2">
                <span className="flex items-center gap-3 text-sm text-[#E1E4EC]">
                  {theme === 'dark'
                    ? <Moon className="h-4 w-4 text-[#A99BE8]" />
                    : <Sun className="h-4 w-4 text-[#A99BE8]" />}
                  {theme === 'dark' ? 'Dark mode' : 'Light mode'}
                </span>
                <button type="button" role="switch" aria-checked={theme === 'light'}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={toggleTheme}
                  className="relative flex h-7 w-14 items-center justify-between rounded-full border border-white/10 bg-white/5 px-1.5 transition hover:border-[#A99BE8]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8]">
                  <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full border border-[#A99BE8]/50 bg-[#A99BE8]/40 transition-transform duration-300 ${
                    theme === 'light' ? 'translate-x-7' : 'translate-x-0'}`} />
                  <Moon className={`relative z-10 h-3 w-3 transition-colors ${theme === 'dark' ? 'text-[#E1E4EC]' : 'text-[#8F97AD]'}`} />
                  <Sun className={`relative z-10 h-3 w-3 transition-colors ${theme === 'light' ? 'text-[#E1E4EC]' : 'text-[#8F97AD]'}`} />
                </button>
              </div>
            </div>

            <div className="my-2 h-px bg-white/10" />
            <button role="menuitem" onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-red-300 transition-colors hover:bg-red-400/10 focus-visible:bg-red-400/10 focus-visible:outline-none">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* ===== PROFILE MODAL (portal: escapes the navbar's blur layer) ===== */}
      {profile && createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0d1020]/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setProfile(false); }}
          role="dialog" aria-modal="true" aria-labelledby="profile-title">
          <div className="glass-strong fade-up w-full max-w-sm rounded-3xl p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#A99BE8]/25 text-xl font-semibold uppercase text-[#E1E4EC]">
                  {me[0] || '?'}
                </span>
                <div>
                  <h3 id="profile-title" className="text-xl font-semibold text-[#E1E4EC]">{me}</h3>
                  <p className="text-sm text-[#8F97AD]">QuizVerse player</p>
                </div>
              </div>
              <button onClick={() => setProfile(false)} aria-label="Close profile"
                className="rounded-full p-1.5 text-[#8F97AD] transition hover:bg-white/5 hover:text-[#E1E4EC]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              {history === null && <div className="flex justify-center py-4"><Loader2 className="h-6 w-6 animate-spin text-[#A99BE8]" /></div>}
              {history === 'error' && <p className="text-sm text-red-300">Could not load your stats.</p>}
              {Array.isArray(history) && (
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[['Quizzes', list.length], ['Average', `${avg.toFixed(1)}%`], ['Best', `${best}%`]].map(([l, v]) => (
                    <div key={l} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                      <p className="text-lg font-semibold text-[#E1E4EC]">{v}</p>
                      <p className="text-xs text-[#8F97AD]">{l}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </nav>
  );
}