"use client";

import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-bold text-white"
          >
            Menu
          </button>

          <p className="text-sm font-extrabold text-slate-900">RHB</p>
        </header>

        {children}
      </div>
    </div>
  );
}