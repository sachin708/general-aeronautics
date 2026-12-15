import Icon from "@/components/ui/Icon";

// Split screen used by the login and register pages.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500">
            <Icon name="plane" className="h-6 w-6" />
          </div>
          <span className="text-lg font-bold">General Aeronautics</span>
        </div>

        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">
            Every part, <br /> exactly where it should be.
          </h2>
          <p className="mt-4 max-w-md text-blue-100/70">
            Track stock, fulfil orders and get warned before a shelf runs empty, all in one place.
          </p>
        </div>

        <p className="relative text-sm text-blue-100/50">Inventory &amp; Order Management</p>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mb-8 mt-2 text-slate-500">{subtitle}</p>
          {children}
          <p className="mt-8 text-center text-sm text-slate-500">{footer}</p>
        </div>
      </div>
    </div>
  );
}
