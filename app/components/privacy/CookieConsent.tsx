"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setVisible(localStorage.getItem("hrak-cookie-consent") === null); }, []);
  function choose(value: "necessary" | "analytics") {
    localStorage.setItem("hrak-cookie-consent", value);
    window.dispatchEvent(new CustomEvent("hrak-consent", { detail: value }));
    setVisible(false);
  }
  if (!visible) return null;
  return <div className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-2xl border border-border bg-card p-5 shadow-2xl" role="dialog" aria-label="خيارات ملفات الارتباط"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-extrabold">خصوصيتك مهمة لنا</p><p className="mt-1 text-sm leading-6 text-muted-foreground">نستخدم ملفات ضرورية لتسجيل الدخول، ولا نشغّل التحليلات الاختيارية إلا بموافقتك. <Link href="/privacy" className="font-bold text-primary underline">سياسة الخصوصية</Link></p></div><div className="flex shrink-0 gap-2"><button onClick={() => choose("necessary")} className="rounded-xl border px-4 py-2 text-sm font-bold">الضرورية فقط</button><button onClick={() => choose("analytics")} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">السماح بالتحليلات</button></div></div></div>;
}
