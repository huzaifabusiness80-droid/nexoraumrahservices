"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import {
  FaHome, FaSuitcaseRolling, FaFileInvoiceDollar, FaRoute,
  FaUser, FaHeadset, FaBars, FaTimes, FaSignOutAlt, FaEnvelopeOpenText
} from "react-icons/fa";
import LanguageThemeSwitchers from "@/components/LanguageThemeSwitchers";
import BrandLogo from "@/components/BrandLogo";
import { useTranslations } from "next-intl";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-white" />}><PortalLayoutContent>{children}</PortalLayoutContent></Suspense>;
}

function PortalLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const isAuthPage = pathname === "/portal/login" || pathname === "/portal/signup";
  const tPortal = useTranslations("portal");

  useEffect(() => {
    if (!isAuthPage) {
      fetch("/api/portal/me").then((res) => {
        if (!res.ok) { router.replace("/portal/login"); return null; }
        return res.json();
      }).then((data) => { if (data?.user) setUser(data.user); }).catch(() => router.replace("/portal/login"));
    }
  }, [pathname, isAuthPage, router]);

  if (isAuthPage) return <>{children}</>;

  const links = [
    [tPortal("dashboard"), "/portal", FaHome],
    [tPortal("myBookings"), "/portal/bookings", FaSuitcaseRolling],
    [tPortal("myInvoices"), "/portal/invoices", FaFileInvoiceDollar],
    [tPortal("tripDetails"), "/portal/trip-details", FaRoute],
    [tPortal("myInquiries"), "/portal/inquiries", FaEnvelopeOpenText],
    [tPortal("myProfile"), "/portal/profile", FaUser],
    [tPortal("support"), "/portal/support", FaHeadset],
  ] as const;

  const logout = async () => {
    await fetch("/api/portal/logout", { method: "POST" });
    router.replace("/portal/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#f8f8f5] dark:bg-black text-zinc-900 dark:text-zinc-100 flex">
      <aside className="hidden lg:flex w-64 shrink-0 h-screen sticky top-0 flex-col bg-white dark:bg-black border-e border-zinc-200 dark:border-zinc-800">
        <div className="h-[88px] px-6 flex items-center border-b border-zinc-200 dark:border-zinc-800">
          <Link href="/"><BrandLogo width={150} height={52} className="h-10 w-auto object-contain" priority /></Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(([label, href, Icon]) => {
            const active = href === "/portal" ? pathname === "/portal" : pathname.startsWith(href);
            return <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold transition-colors ${active ? "bg-[#c5a059] text-white" : "text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white"}`}><Icon className="text-base" /><span>{label}</span></Link>;
          })}
        </nav>
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
          <LanguageThemeSwitchers compact fullWidth dropdownUp />
          <div>
            <p className="font-semibold text-sm truncate">{user?.name || "Client"}</p>
            <p className="text-xs text-zinc-500 truncate mb-2">{user?.email || ""}</p>
            <button onClick={logout} className="flex items-center gap-2 text-sm font-semibold text-red-600 cursor-pointer"><FaSignOutAlt /> {tPortal("logout")}</button>
          </div>
        </div>
      </aside>
      <div className="lg:hidden fixed top-0 inset-x-0 h-16 z-40 bg-white dark:bg-black border-b border-zinc-200 dark:border-zinc-800 px-4 flex items-center justify-between gap-2">
        <Link href="/portal"><BrandLogo width={120} height={42} className="h-8 w-auto object-contain" /></Link>
        <div className="flex items-center gap-2">
          <LanguageThemeSwitchers compact />
          <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu" className="p-2 text-zinc-700 dark:text-zinc-200 cursor-pointer">{mobileOpen ? <FaTimes /> : <FaBars />}</button>
        </div>
      </div>
      {mobileOpen && <div className="lg:hidden fixed inset-0 z-30 bg-black/40 pt-16" onClick={() => setMobileOpen(false)}><nav className="w-72 h-full bg-white dark:bg-black p-4 space-y-1 overflow-y-auto" onClick={(e) => e.stopPropagation()}>{links.map(([label, href, Icon]) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900"><Icon />{label}</Link>)}<button onClick={logout} className="flex items-center gap-3 px-3 py-3 text-sm font-semibold text-red-600 cursor-pointer"><FaSignOutAlt />{tPortal("logout")}</button></nav></div>}
      <main className="flex-1 min-w-0 pt-16 lg:pt-0"><div className="mx-auto w-full max-w-[1180px] p-4 md:p-8">{children}</div></main>
    </div>
  );
}
