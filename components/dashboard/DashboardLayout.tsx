"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <main className="min-h-screen bg-slate-100">
      {/* Fixed sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* 
        lg:pl-72 keeps content away from fixed sidebar.
        w-72 sidebar = pl-72 content spacing.
      */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        <section className="flex-1 px-5 py-6 lg:px-8">{children}</section>

        <Footer />
      </div>
    </main>
  );
}