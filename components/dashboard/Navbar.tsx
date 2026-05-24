"use client";

type NavbarProps = {
  onMenuClick: () => void;
};

export default function Navbar({ onMenuClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex h-20 items-center justify-between px-5 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            ☰
          </button>

          <div>
            <h2 className="text-xl font-black text-slate-900">
              Recovery Dashboard
            </h2>
            <p className="text-sm text-slate-500">
              Monitor recovery progress, support, and awareness activities.
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <button className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">
            🔔 Notifications
          </button>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-600 font-black text-white">
              D
            </div>

            <div>
              <p className="text-sm font-black text-slate-900">
                David Rwaje
              </p>
              <p className="text-xs text-slate-500">Student / Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}