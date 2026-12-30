import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Brain, Target, TrendingUp, User, Lock, Loader2 } from 'lucide-react';
import api from '../api';
import Background from '../components/Background';

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#E1E4EC]">{label}</label>
      <div className={`flex items-center gap-3 rounded-xl border bg-[#171B2B]/60 px-4 transition duration-200 focus-within:border-[#A99BE8]/70 focus-within:ring-2 focus-within:ring-[#A99BE8]/20 ${error ? 'border-red-400/60' : 'border-white/10'}`}>
        <Icon className="h-4 w-4 shrink-0 text-[#8F97AD]" />
        {children}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-300">{error}</p>}
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const registered = useLocation().state?.registered;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    const v = {};
    if (!username.trim()) v.username = 'Please enter your username.';
    if (!password) v.password = 'Please enter your password.';
    setErrors(v);
    setFormError('');
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      const { data } = await api.post('/token/', { username: username.trim(), password });
      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      localStorage.setItem('username', username.trim());
      navigate('/');
    } catch (err) {
      if (err.response?.status === 401) setFormError('Incorrect username or password.');
      else if (!err.response) setFormError('Cannot reach the server. Is Django running?');
      else setFormError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  const points = [
    [Brain, 'Sharpen your knowledge', 'Quizzes across three difficulty levels.'],
    [Target, 'Beat the clock', 'Timed rounds that keep you focused.'],
    [TrendingUp, 'Track your progress', 'History and rankings, always up to date.'],
  ];

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-8 lg:grid-cols-2">

        {/* ===== LEFT: BRANDING (desktop only) ===== */}
        <section className="fade-up relative hidden lg:block">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#A99BE8]/15">
              <Sparkles className="h-5 w-5 text-[#A99BE8]" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">Quiz<span className="text-[#A99BE8]">Verse</span></span>
          </div>

          <h1 className="mt-10 text-5xl font-semibold leading-tight tracking-tight">
            Your next challenge{' '}
            <span className="bg-gradient-to-r from-[#E1E4EC] via-[#A99BE8] to-[#8FA8C8] bg-clip-text text-transparent">starts here.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-[#8F97AD]">
            Learn by testing yourself, push your limits against the clock, and watch your scores improve over time.
          </p>

          {/* abstract visual */}
          {/* <div className="relative mt-10 h-56 max-w-md">
            <span className="absolute left-4 top-2 h-44 w-44 rounded-full border border-[#A99BE8]/25"
              style={{ animation: 'spinSlow 40s linear infinite' }} />
            <span className="absolute left-12 top-10 h-28 w-28 rounded-full border border-dashed border-[#8FA8C8]/30"
              style={{ animation: 'spinSlow 30s linear infinite reverse' }} />
            <span className="absolute left-20 top-[4.5rem] h-14 w-14 rounded-full bg-[#A99BE8]/25 blur-xl" />

            <div className="glass-strong absolute left-48 top-0 flex h-20 w-44 items-center gap-3 rounded-2xl px-4"
              style={{ animation: 'float 7s ease-in-out infinite' }}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A99BE8]/20 text-xl font-semibold text-[#A99BE8]">?</span>
              <div>
                <p className="text-sm font-medium">Question 7 / 10</p>
                <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[70%] rounded-full bg-[#A99BE8]" />
                </div>
              </div>
            </div>

            <div className="glass absolute left-56 top-28 flex items-center gap-2 rounded-full px-4 py-2 text-sm"
              style={{ animation: 'float 6s ease-in-out infinite 1s' }}>
              <span className="h-2 w-2 rounded-full bg-[#A3B8A5]" /> Correct answer
            </div>

            <div className="glass absolute left-24 top-44 flex items-center gap-2 rounded-full px-4 py-2 text-sm text-[#8FA8C8]"
              style={{ animation: 'float 8s ease-in-out infinite 0.5s' }}>
              ⏱ 04:32 left
            </div>
          </div> */}

          <ul className="mt-10 space-y-4">
            {points.map(([Icon, title, text]) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5">
                  <Icon className="h-4 w-4 text-[#8FA8C8]" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-[#8F97AD]">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-10 border-l-2 border-[#A99BE8]/40 pl-4 text-sm italic text-[#8F97AD]">
            Every expert was once a beginner who kept going.
          </p>
        </section>

        {/* ===== RIGHT: FORM ===== */}
        <section className="fade-up mx-auto w-full max-w-md" style={{ animationDelay: '0.15s' }}>
          {/* compact brand for tablet and mobile */}
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[#A99BE8]/15">
              <Sparkles className="h-5 w-5 text-[#A99BE8]" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">Quiz<span className="text-[#A99BE8]">Verse</span></span>
          </div>

          <div className="glass-strong rounded-3xl p-7 sm:p-9">
            <h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-1 text-[#8F97AD]">Sign in to continue your learning journey.</p>

            <div aria-live="polite">
              {registered && !formError && (
                <div role="status" className="mt-5 rounded-xl border border-[#A3B8A5]/30 bg-[#A3B8A5]/10 p-3 text-sm text-[#A3B8A5]">
                  Account created for {registered}. Sign in to continue.
                </div>
              )}
              {formError && (
                <div role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
                  {formError}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <Field id="username" label="Username" icon={User} error={errors.username}>
                <input id="username" type="text" autoComplete="username" autoFocus
                  value={username} onChange={(e) => setUsername(e.target.value)}
                  aria-invalid={!!errors.username} aria-describedby={errors.username ? 'username-error' : undefined}
                  placeholder="Enter your username"
                  className="w-full bg-transparent py-3 text-[#E1E4EC] placeholder-[#8F97AD]/70 outline-none" />
              </Field>

              <Field id="password" label="Password" icon={Lock} error={errors.password}>
                <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined}
                  placeholder="Enter your password"
                  className="w-full bg-transparent py-3 text-[#E1E4EC] placeholder-[#8F97AD]/70 outline-none" />
                <button type="button" onClick={() => setShow(!show)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="rounded-lg p-1 text-[#8F97AD] transition hover:text-[#E1E4EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8]">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>

              <button type="submit" disabled={loading}
                className="shine flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] py-3 font-semibold text-[#171B2B] shadow-[0_10px_30px_-12px_rgba(169,155,232,0.6)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BE8]">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in...</> : 'Sign In'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#8F97AD]">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-[#A99BE8] hover:underline">Sign up</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}