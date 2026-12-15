// Thin wrappers so every table in the app looks the same.
export function Table({ children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className = "" }) {
  return (
    <th className={`bg-slate-50/70 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = "" }) {
  return <td className={`border-t border-slate-100 px-5 py-3.5 text-slate-700 ${className}`}>{children}</td>;
}
