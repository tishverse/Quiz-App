import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, User, Lock, ShieldCheck, Loader2, Check, Rocket, Trophy, Clock } from 'lucide-react';
import api from '../api';
import Background from '../components/Background';

function Field({ id, label, icon: Icon, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#E1E4EC]">{label}</label>
      <div className={`flex items-center gap-3 rounded-xl border bg-[#171B2B]/60 px-4 transition duration-200 focus-within:border-[#A99BE8]/70 focus-within:ring-2 focus-within:ring-[#A99BE8]/20 ${
        error ? 'border-red-400/60' : 'border-white/10'}`}>
        <Icon className="h-4 w-4 shrink-0 text-[#8F97AD]" />
        {children}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-red-300">{error}</p>}
    </div>
  );
}

function Toggle({ shown, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={shown ? 'Hide password' : 'Show password'}
      className="rounded-lg p-1 text-[#8F97AD] transition hover:text-[#E1E4EC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8]">
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );
}

const inputCls = 'w-full bg-transparent py-3 text-[#E1E4EC] placeholder-[#8F97AD]/70 outline-none';

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show1, setShow1] = useState(false);
  const [show2, setShow2] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const rules = [
    ['At least 6 characters', password.length >= 6],
    ['Passwords match', password.length > 0 && password === confirm],
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    const v = {};
    const u = username.trim();
    if (!u) v.username = 'Please choose a username.';
    else if (u.length < 3) v.username = 'Username must be at least 3 characters.';
    else if (!/^[\w.@+-]+$/.test(u)) v.username = 'Use only letters, numbers and . @ + - _';
    if (!password) v.password = 'Please enter a password.';
    else if (password.length < 6) v.password = 'Password must be at least 6 characters.';
    if (!confirm) v.confirm = 'Please confirm your password.';
    else if (confirm !== password) v.confirm = 'Passwords do not match.';
    setErrors(v);
    setFormError('');
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      await api.post('/register/', { username: u, password });
      navigate('/login', { state: { registered: u } });
    } catch (err) {
      const d = err.response?.data;
      if (!err.response) setFormError('Cannot reach the server. Is Django running?');
      else if (d?.username || d?.password) {
        // Show backend field errors under the right field
        setErrors({
          username: d.username ? [].concat(d.username).join(' ') : undefined,
          password: d.password ? [].concat(d.password).join(' ') : undefined,
        });
      } else setFormError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  const perks = [
    [Rocket, 'Start in seconds', 'Pick a difficulty and begin right away.'],
    [Clock, 'Timed challenges', 'Easy, Medium and Hard rounds.'],
    [Trophy, 'Climb the ranks', 'Your best score earns a leaderboard spot.'],
  ];

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-8 lg:grid-cols-2">

        {/* ===== LEFT: BRANDING (desktop only) ===== */}
        <section className="fade-up hidden lg:block">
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
            Create your free account and start turning practice into progress, one quiz at a time.
          </p>

          {/* journey visual: three connected steps */}
          <div className="relative mt-10 max-w-md">
            <span className="absolute left-[1.4rem] top-6 h-[calc(100%-3rem)] w-px bg-gradient-to-b from-[#A3B8A5]/50 via-[#8FA8C8]/50 to-[#A99BE8]/50" />
            {[
              ['Create account', 'You are here', '#A3B8A5', 'rgba(163,184,165,0.15)', 0],
              ['Take your first quiz', 'Easy, Medium or Hard', '#8FA8C8', 'rgba(143,168,200,0.15)', 1],
              ['See your results', 'Scores, review and rank', '#A99BE8', 'rgba(169,155,232,0.15)', 2],
            ].map(([title, sub, hex, bg, i]) => (
              <div key={title} className="glass relative mb-4 flex items-center gap-4 rounded-2xl p-4"
                style={{ marginLeft: i * 28, animation: `float ${6 + i}s ease-in-out infinite ${i * 0.6}s` }}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold"
                  style={{ background: bg, color: hex }}>{i + 1}</span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-[#8F97AD]">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-8 space-y-4">
            {perks.map(([Icon, title, text]) => (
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

          <p className="mt-8 border-l-2 border-[#A99BE8]/40 pl-4 text-sm italic text-[#8F97AD]">
            The best time to start was yesterday. The next best is now.
          </p>
        </section>

        {/* ===== RIGHT: FORM ===== */}
        <section className="fade-up mx-auto w-full max-w-md" style={{ animationDelay: '0.15s' }}>
          <div className="mb-6 flex items-center justify-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-[#A99BE8]/15">
              <Sparkles className="h-5 w-5 text-[#A99BE8]" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">Quiz<span className="text-[#A99BE8]">Verse</span></span>
          </div>

          <div className="glass-strong rounded-3xl p-7 sm:p-9">
            <h2 className="text-3xl font-semibold tracking-tight">Create your account</h2>
            <p className="mt-1 text-[#8F97AD]">Join QuizVerse and start your learning journey.</p>

            <div aria-live="polite">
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
                  placeholder="Choose a username" className={inputCls} />
              </Field>

              <Field id="password" label="Password" icon={Lock} error={errors.password}>
                <input id="password" type={show1 ? 'text' : 'password'} autoComplete="new-password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password} aria-describedby={errors.password ? 'password-error' : undefined}
                  placeholder="At least 6 characters" className={inputCls} />
                <Toggle shown={show1} onClick={() => setShow1(!show1)} />
              </Field>

              <Field id="confirm" label="Confirm password" icon={ShieldCheck} error={errors.confirm}>
                <input id="confirm" type={show2 ? 'text' : 'password'} autoComplete="new-password"
                  value={confirm} onChange={(e) => setConfirm(e.target.value)}
                  aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? 'confirm-error' : undefined}
                  placeholder="Re-enter your password" className={inputCls} />
                <Toggle shown={show2} onClick={() => setShow2(!show2)} />
              </Field>

              <ul className="space-y-1.5 text-sm">
                {rules.map(([text, ok]) => (
                  <li key={text} className={`flex items-center gap-2 transition-colors ${ok ? 'text-[#A3B8A5]' : 'text-[#8F97AD]'}`}>
                    <span className={`flex h-4 w-4 items-center justify-center rounded-full border ${ok ? 'border-[#A3B8A5] bg-[#A3B8A5]/20' : 'border-white/20'}`}>
                      {ok && <Check className="h-3 w-3" />}
                    </span>
                    {text}
                  </li>
                ))}
              </ul>

              <button type="submit" disabled={loading}
                className="shine flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] py-3 font-semibold text-[#171B2B] shadow-[0_10px_30px_-12px_rgba(169,155,232,0.6)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A99BE8]">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account...</> : 'Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#8F97AD]">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-[#A99BE8] hover:underline">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}