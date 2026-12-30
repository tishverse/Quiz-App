export function Button({ variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-accent text-white shadow-[0_0_20px_rgba(139,92,246,0.45)] hover:shadow-[0_0_30px_rgba(139,92,246,0.7)]',
    ghost: 'border border-white/10 text-ink hover:bg-white/5',
    danger: 'bg-red-500/90 text-white hover:bg-red-500',
  };
  return (
    <button
      className={`rounded-xl px-5 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}

export function Card({ className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-card/70 p-6 backdrop-blur-md ${className}`}
      {...props}
    />
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-xl border border-white/10 bg-bg2 px-4 py-2.5 text-ink placeholder-muted outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30 ${className}`}
      {...props}
    />
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center p-10">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-neon" />
    </div>
  );
}

export function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <Card className="w-full max-w-sm">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-2 text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button onClick={onConfirm}>Confirm</Button>
        </div>
      </Card>
    </div>
  );
}