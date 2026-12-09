"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useTranslations } from "next-intl";
import LanguageThemeSwitchers from "@/components/LanguageThemeSwitchers";
import BrandLogo from "@/components/BrandLogo";

export default function PortalLogin() {
  const router = useRouter();
  const tPortal = useTranslations("portal");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    const data = new FormData(e.currentTarget);
    const res = await fetch("/api/portal/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), password: data.get("password") }) });
    const body = await res.json();
    if (!res.ok) { setError(body.error); setLoading(false); return; }
    router.replace("/portal"); router.refresh();
  }
  return <div className="min-h-screen bg-[#f8f8f5] dark:bg-black flex items-center justify-center p-4 relative"><div className="absolute top-4 end-4"><LanguageThemeSwitchers compact /></div><div className="w-full max-w-md bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 p-7 md:p-9"><Link href="/" className="flex justify-center mb-8"><BrandLogo width={180} height={60} className="h-14 w-auto object-contain" /></Link><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b38b45]">{tPortal("title")}</p><h1 className="text-2xl font-bold mt-2">{tPortal("welcomeBack")}</h1></div>{error && <div className="mb-4 border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">{error}</div>}<form onSubmit={submit} className="space-y-4"><label className="block text-sm font-semibold">{tPortal("email")}<input name="email" type="email" required className="mt-2 w-full border border-zinc-300 px-4 py-3 outline-none focus:border-[#b38b45]" /></label><label className="block text-sm font-semibold">{tPortal("password")}<div className="relative mt-2"><input name="password" type={show ? "text" : "password"} required className="w-full border border-zinc-300 px-4 py-3 pr-12 outline-none focus:border-[#b38b45]" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 cursor-pointer">{show ? <FaEyeSlash /> : <FaEye />}</button></div></label><button disabled={loading} className="w-full bg-[#18181b] dark:bg-[#c5a059] text-white dark:text-black py-3 font-bold hover:bg-[#c5a059] disabled:opacity-60 cursor-pointer">{loading ? tPortal("signingIn") : tPortal("signIn")}</button></form><p className="text-center text-sm text-zinc-600 mt-6">{tPortal("newCustomer")} <Link href="/portal/signup" className="font-bold text-[#9f7d3b]">{tPortal("createAccount")}</Link></p></div></div>;
}
