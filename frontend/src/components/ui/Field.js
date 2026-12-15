const inputClasses =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition " +
  "placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10";

// Label + control + error message. Pass the control as children.
export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

export function Input({ label, error, hint, className = "", ...props }) {
  return (
    <Field label={label} error={error} hint={hint}>
      <input className={`${inputClasses} ${error ? "border-rose-400" : "border-slate-200"} ${className}`} {...props} />
    </Field>
  );
}

export function Select({ label, error, children, className = "", ...props }) {
  return (
    <Field label={label} error={error}>
      <select className={`${inputClasses} ${error ? "border-rose-400" : "border-slate-200"} ${className}`} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function Textarea({ label, error, ...props }) {
  return (
    <Field label={label} error={error}>
      <textarea rows={3} className={`${inputClasses} ${error ? "border-rose-400" : "border-slate-200"}`} {...props} />
    </Field>
  );
}
