"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

/*
|--------------------------------------------------------------------------
| Login path
|--------------------------------------------------------------------------
| Your login page seems to be app/page.tsx, so "/" is correct.
| If your login page is app/login/page.tsx, change this to "/login".
*/
const LOGIN_PATH = "/";

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "🏠",
  },
  {
    title: "Community Support",
    href: "/dashboard/community",
    icon: "👥",
  },
  {
    title: "Mood Logs",
    href: "/dashboard/mood-logs",
    icon: "📝",
  },
  {
    title: "Create Material",
    href: "/dashboard/create-material",
    icon: "📚",
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: "📊",
  },
];

function getToken() {
  if (typeof window === "undefined") return "";

  return (
    localStorage.getItem("rhb_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("auth_token") ||
    localStorage.getItem("access_token") ||
    ""
  );
}

function clearAuthStorage() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("rhb_token");
  localStorage.removeItem("rhb_user");

  localStorage.removeItem("token");
  localStorage.removeItem("auth_token");
  localStorage.removeItem("access_token");

  localStorage.removeItem("user");
  localStorage.removeItem("auth_user");
  localStorage.removeItem("user_data");
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    try {
      setLoggingOut(true);

      const token = getToken();

      if (token) {
        await fetch(`${API_BASE_URL}/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }).catch(() => null);
      }

      clearAuthStorage();
      onClose();

      router.replace(LOGIN_PATH);
      router.refresh();
    } catch (error) {
      clearAuthStorage();
      onClose();

      router.replace(LOGIN_PATH);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      ) : null}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 transform flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-600 text-xl font-black text-white">
              R
            </div>

            <div>
              <h1 className="text-xl font-black text-slate-900">RHB</h1>
              <p className="text-xs font-semibold text-slate-500">
                Recovery Help Base
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-4 py-5">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            Main Menu
          </p>

          <div className="space-y-2">
            {menuItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                    isActive
                      ? "bg-cyan-600 text-white shadow-lg shadow-cyan-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom card */}
        <div className="shrink-0 border-t border-slate-200 p-4">
          <div className="rounded-3xl bg-slate-900 p-4 text-white">
            <p className="text-sm font-bold">Need support?</p>

            <p className="mt-1 text-xs leading-5 text-slate-300">
              Reach out to a counselor or community support group anytime.
            </p>

            <button
              type="button"
              className="mt-4 w-full rounded-2xl bg-cyan-500 px-4 py-2 text-sm font-bold text-white hover:bg-cyan-400"
            >
              Get Help
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-3 w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}