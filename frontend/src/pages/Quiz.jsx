import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, LogOut, ChevronLeft, ChevronRight, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import api, { errorText } from '../api';
import Background from '../components/Background';

const COLORS = {
  easy: { hex: '#A3B8A5', rgb: '163,184,165' },
  medium: { hex: '#8FA8C8', rgb: '143,168,200' },
  hard: { hex: '#A99BE8', rgb: '169,155,232' },
};

function Dialog({ open, title, children, confirmText, cancelText = 'Cancel', onConfirm, onCancel, danger, busy }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1020]/80 p-4 backdrop-blur-sm"
      role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <div className="glass-strong fade-up w-full max-w-sm rounded-3xl p-6">
        <h3 id="dlg-title" className="text-xl font-semibold">{title}</h3>
        <div className="mt-2 text-[#8F97AD]">{children}</div>
        <div className="mt-6 flex justify-end gap-3">
          <button ref={cancelRef} onClick={onCancel} disabled={busy}
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-[#E1E4EC] transition hover:bg-white/5 disabled:opacity-50">
            {cancelText}
          </button>
          <button onClick={onConfirm} disabled={busy}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition disabled:opacity-60 ${
              danger ? 'bg-[#B89A80] text-[#171B2B] hover:bg-[#C6A88E]' : 'bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] text-[#171B2B] hover:-translate-y-0.5'}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Quiz() {
  const { difficulty } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({}); // { questionId: 'a' }
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [dialog, setDialog] = useState(null); // 'submit' | 'exit' | null
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const endTime = useRef(0);
  const started = useRef(false); // stops dev-mode double start
  const sent = useRef(false);    // stops duplicate submit
  const answersRef = useRef({});
  const quizRef = useRef(null);

  answersRef.current = answers;
  quizRef.current = quiz;

  // Start quiz once
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    api.get(`/quiz/start/?difficulty=${difficulty}`)
      .then(({ data }) => {
        endTime.current = Date.now() + data.duration_seconds * 1000;
        setSecondsLeft(data.duration_seconds);
        setQuiz(data);
      })
      .catch((err) => setLoadError(errorText(err)));
  }, [difficulty]);

  // Countdown: computed from end time, so it never resets when navigating
  useEffect(() => {
    if (!quiz) return;
    const id = setInterval(() => {
      setSecondsLeft(Math.max(0, Math.round((endTime.current - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [quiz]);

  // Auto-submit at zero
  useEffect(() => {
    if (secondsLeft === 0) submit();
    // eslint-disable-next-line
  }, [secondsLeft]);

  // Warn before closing or refreshing the tab mid-quiz
  useEffect(() => {
    if (!quiz || submitting) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [quiz, submitting]);

  async function submit() {
    if (sent.current || !quizRef.current) return;
    sent.current = true; // blocks duplicates, and blocks further answer changes
    setDialog(null);
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post('/quiz/submit/', {
        attempt_id: quizRef.current.attempt_id,
        answers: answersRef.current,
      });
      navigate('/result', { state: data, replace: true });
    } catch (err) {
      setError(errorText(err));
      setSubmitting(false);
      // If the attempt is already closed there is nothing to retry; otherwise allow another try
      if (err.response?.status !== 400) sent.current = false;
    }
  }

  function choose(letter) {
    if (sent.current) return;
    setAnswers((a) => ({ ...a, [quiz.questions[index].id]: letter }));
  }

  // Keyboard: 1-4 or A-D to choose, arrows to move
  useEffect(() => {
    if (!quiz || dialog) return;
    const onKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (['a', 'b', 'c', 'd'].includes(k)) choose(k);
      else if (['1', '2', '3', '4'].includes(k)) choose('abcd'[Number(k) - 1]);
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(i + 1, quiz.questions.length - 1));
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line
  }, [quiz, dialog, index]);

  // ---------- states ----------
  if (loadError) {
    return (
      <div className="relative isolate flex min-h-screen items-center justify-center p-4">
        <Background />
        <div className="glass-strong w-full max-w-md rounded-3xl p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-[#B89A80]" />
          <p className="mt-4 text-lg font-semibold">Could not start the quiz</p>
          <p className="mt-1 text-[#8F97AD]">{loadError}</p>
          <button onClick={() => navigate('/')}
            className="mt-6 rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-6 py-2.5 font-semibold text-[#171B2B]">
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }
  if (!quiz || submitting) {
    return (
      <div className="relative isolate flex min-h-screen flex-col items-center justify-center gap-3">
        <Background />
        <Loader2 className="h-9 w-9 animate-spin text-[#A99BE8]" />
        <p className="text-[#8F97AD]">{submitting ? 'Submitting your answers...' : 'Preparing your quiz...'}</p>
      </div>
    );
  }

  const c = COLORS[quiz.difficulty] || COLORS.easy;
  const q = quiz.questions[index];
  const total = quiz.questions.length;
  const answered = Object.keys(answers).length;
  const unanswered = total - answered;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const low = secondsLeft <= 60;
  const options = [['a', q.option_a], ['b', q.option_b], ['c', q.option_c], ['d', q.option_d]];

  return (
    <div className="relative isolate min-h-screen">
      <Background />
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {/* ===== HEADER ===== */}
        <header className="glass fade-up rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
                style={{ background: `rgba(${c.rgb},0.15)`, color: c.hex }}>{quiz.difficulty}</span>
              <span className="text-[#8F97AD]">Question <span className="font-semibold text-[#E1E4EC]">{index + 1}</span> of {total}</span>
            </div>
            <div className="flex items-center gap-3">
              <span role="timer" aria-label={`Time left ${mm}:${ss}`}
                className={`flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-lg transition-colors ${
                  low ? 'border-[#B89A80]/50 bg-[#B89A80]/10 text-[#D3B59C]' : 'border-white/10 text-[#E1E4EC]'}`}>
                <Clock className="h-4 w-4" /> {mm}:{ss}
              </span>
              <button onClick={() => setDialog('exit')}
                className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-1.5 text-sm text-[#8F97AD] transition hover:border-white/25 hover:text-[#E1E4EC]">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Exit Quiz</span>
              </button>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"
            role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} aria-label="Questions answered">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(answered / total) * 100}%`, background: `linear-gradient(90deg, rgba(${c.rgb},0.5), ${c.hex})` }} />
          </div>
          <p className="mt-2 text-xs text-[#8F97AD]">{answered} answered · {unanswered} remaining</p>
        </header>

        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          {/* ===== QUESTION ===== */}
          <section className="space-y-4">
            <div key={q.id} className="glass-strong fade-up rounded-3xl p-6 sm:p-8">
              <p className="text-sm font-medium uppercase tracking-widest" style={{ color: c.hex }}>Question {index + 1}</p>
              <h2 className="mt-3 text-xl font-semibold leading-relaxed sm:text-2xl">{q.text}</h2>

              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                {options.map(([letter, text]) => {
                  const selected = answers[q.id] === letter;
                  return (
                    <button key={letter} role="radio" aria-checked={selected} onClick={() => choose(letter)}
                      className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8] ${
                        selected
                          ? 'border-[#A99BE8]/60 bg-[#A99BE8]/15 shadow-[0_8px_24px_-14px_rgba(169,155,232,0.6)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'}`}>
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold uppercase transition ${
                        selected ? 'bg-[#A99BE8] text-[#171B2B]' : 'bg-white/10 text-[#8F97AD] group-hover:text-[#E1E4EC]'}`}>
                        {letter}
                      </span>
                      <span className="flex-1">{text}</span>
                      {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#A99BE8]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button onClick={() => setIndex(index - 1)} disabled={index === 0}
                className="flex items-center gap-1 rounded-full border border-white/10 px-5 py-2.5 text-sm transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              {index < total - 1 ? (
                <button onClick={() => setIndex(index + 1)}
                  className="flex items-center gap-1 rounded-full border border-[#A99BE8]/40 bg-[#A99BE8]/15 px-5 py-2.5 text-sm font-medium transition hover:bg-[#A99BE8]/25">
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button onClick={() => setDialog('submit')}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] px-6 py-2.5 text-sm font-semibold text-[#171B2B] transition hover:-translate-y-0.5">
                  <Send className="h-4 w-4" /> Submit Quiz
                </button>
              )}
            </div>
          </section>

          {/* ===== PALETTE ===== */}
          <aside className="glass-soft fade-up h-fit rounded-3xl p-5" style={{ animationDelay: '0.1s' }}>
            <h3 className="font-semibold">Question palette</h3>
            <div className="mt-4 grid grid-cols-5 gap-2 lg:grid-cols-5">
              {quiz.questions.map((qq, i) => {
                const isActive = i === index;
                const isDone = answers[qq.id] !== undefined;
                return (
                  <button key={qq.id} onClick={() => setIndex(i)}
                    aria-label={`Question ${i + 1}, ${isDone ? 'answered' : 'unanswered'}${isActive ? ', current' : ''}`}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex h-10 items-center justify-center rounded-xl border text-sm font-semibold transition duration-200 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A99BE8] ${
                      isActive ? 'border-[#A99BE8] bg-[#A99BE8] text-[#171B2B]'
                      : isDone ? 'border-[#A99BE8]/40 bg-[#A99BE8]/15 text-[#E1E4EC]'
                      : 'border-white/10 text-[#8F97AD] hover:bg-white/5'}`}>
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-[#8F97AD]">
              <p className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-[#A99BE8]" /> Current</p>
              <p className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-[#A99BE8]/40 bg-[#A99BE8]/15" /> Answered</p>
              <p className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-white/20" /> Unanswered</p>
            </div>
            <p className="mt-4 text-sm">
              <span className="font-semibold" style={{ color: unanswered ? '#D3B59C' : '#A3B8A5' }}>{unanswered}</span>
              <span className="text-[#8F97AD]"> unanswered</span>
            </p>
            <button onClick={() => setDialog('submit')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A99BE8] to-[#8FA8C8] py-2.5 text-sm font-semibold text-[#171B2B] transition hover:-translate-y-0.5">
              <Send className="h-4 w-4" /> Submit Quiz
            </button>
          </aside>
        </div>
      </main>

      <Dialog open={dialog === 'submit'} title="Submit quiz?" confirmText="Submit"
        cancelText="Keep going" onConfirm={submit} onCancel={() => setDialog(null)}>
        <p>You have answered <span className="font-semibold text-[#E1E4EC]">{answered}</span> of {total} questions.</p>
        {unanswered > 0 && <p className="mt-1 text-[#D3B59C]">{unanswered} unanswered will be marked as skipped.</p>}
      </Dialog>

      <Dialog open={dialog === 'exit'} title="Exit quiz?" danger confirmText="Exit quiz"
        cancelText="Stay" onConfirm={() => { sent.current = true; navigate('/', { replace: true }); }}
        onCancel={() => setDialog(null)}>
        <p>Your progress will be lost and this attempt will not be saved.</p>
      </Dialog>
    </div>
  );
}