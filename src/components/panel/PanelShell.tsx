"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { endCurrentSession } from "@/lib/sessions";
import { LuLogOut, LuMenu, LuX } from "react-icons/lu";
import { auth } from "@/lib/firebase";
import { useOwner } from "@/components/auth/AuthProvider";
import { mainNav, settingsNav } from "./nav";

const itemBase = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors";

export default function PanelShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const owner = useOwner();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const link = (item: typeof settingsNav) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setOpen(false)}
      aria-current={isActive(item.href) ? "page" : undefined}
      className={`${itemBase} ${isActive(item.href) ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"}`}
    >
      <item.icon className="h-4 w-4 shrink-0" aria-hidden />
      {item.label}
    </Link>
  );

  async function logout() {
    await endCurrentSession();
    await signOut(auth);
    router.replace("/iniciar");
  }

  return (
    <div className="panel-ui min-h-screen bg-panel text-gray-900">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Abrir menú" className="-ml-1 rounded-lg p-2 text-ink hover:bg-gray-100">
          <LuMenu className="h-5 w-5" />
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logotipo.png" alt="Flystock Catálogos" className="h-7 w-auto" />
      </header>

      {open && <div className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-56 flex-col bg-ink transition-transform duration-200 ease-out lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-4 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logotipo_blanco.png" alt="Flystock Catálogos" className="h-7 w-auto" />
          <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden">
            <LuX className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Principal" className="flex-1 space-y-0.5 overflow-y-auto px-2.5 pt-2">
          {mainNav.map(link)}
        </nav>

        <div className="space-y-0.5 border-t border-white/10 px-2.5 py-3">
          {link(settingsNav)}
          <button onClick={logout} className={`${itemBase} w-full cursor-pointer text-white/70 hover:bg-white/8 hover:text-white`}>
            <LuLogOut className="h-4 w-4 shrink-0" aria-hidden />
            Cerrar sesión
          </button>
          <p className="truncate px-3 pt-3 text-xs text-white/50" title={owner.email}>{owner.email}</p>
        </div>
      </aside>

      <div className="lg:pl-56">{children}</div>
    </div>
  );
}
