import { useMemo } from 'react';

export default function Background() {
  const stars = useMemo(() => Array.from({ length: 30 }, () => ({
    left: Math.random() * 100, top: Math.random() * 100,
    size: 1 + Math.random() * 2, delay: Math.random() * 5,
  })), []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#171B2B]" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: 'linear-gradient(165deg,#141827 0%,#1B2033 45%,#131625 100%)' }} />
      <div className="drift-1 absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#A99BE8]/20 blur-[110px]" />
      <div className="drift-2 absolute -right-40 top-1/4 h-[30rem] w-[30rem] rounded-full bg-[#8FA8C8]/15 blur-[110px]" />
      <div className="drift-3 absolute -bottom-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-[#A3B8A5]/10 blur-[120px]" />
      <div className="bg-grid absolute inset-0" />
      {stars.map((s, i) => (
        <span key={i} className="star" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }} />
      ))}
    </div>
  );
}