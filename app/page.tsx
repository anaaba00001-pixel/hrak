"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { MapPin, Route, CalendarDays } from "lucide-react";
import { isSupabaseConfigured, supabase } from "~/lib/supabase";
import { TRAIL_SELECT, toTrail, type TrailRow } from "~/lib/trails";
import type { Trail } from "~/constants/trail-detail";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import TrailMap from "~/components/trails/TrailMap";
import TrailDetailModal from "~/components/trails/TrailDetailModal";
import { AuthModal, type AuthMode } from "~/components/auth/AuthModal";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [trail, setTrail] = useState<Trail | null>(null);
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) { setError("أضف بيانات Supabase في ملف .env.local لعرض المسار."); return; }
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    supabase.from("trails").select(TRAIL_SELECT).eq("status", "published").order("created_at").limit(1).single()
      .then(({ data, error: queryError }) => {
        if (queryError) setError(queryError.message);
        else setTrail(toTrail(data as TrailRow));
      });
    return () => auth.subscription.unsubscribe();
  }, []);

  function openAuth(mode: AuthMode = "signup") { setAuthMode(mode); setAuthOpen(true); }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar user={user} onSignUpClick={() => openAuth()} />
      <AuthModal isOpen={authOpen} mode={authMode} onClose={() => setAuthOpen(false)} onSwitchMode={setAuthMode}
        onAuthSuccess={(nextUser) => { setUser(nextUser); setAuthOpen(false); }} />
      {selectedTrail && <TrailDetailModal trail={selectedTrail} user={user} onClose={() => setSelectedTrail(null)} onAuthRequired={() => openAuth("login")} />}

      <section className="bg-primary px-4 py-16 text-primary-foreground">
        <div className="mx-auto max-w-5xl">
          <p className="mb-3 text-sm font-semibold opacity-85">حَرَاك — مجتمع الرياضة والمغامرة</p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">اكتشف مسارك، احجز فعاليتك، واصنع أثرًا.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 opacity-90">مسارات محلية موثّقة وفعاليات مجتمعية ونقاط تكافئ استمراريتك.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/trails" className="rounded-xl bg-background px-5 py-3 text-sm font-bold text-primary">استكشف المسارات</Link>
            <Link href="/events" className="rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white">احجز فعالية</Link>
          </div>
        </div>
      </section>

      <main className="flex-1 px-4 py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="text-sm font-semibold text-primary">مسار محلي موثّق</p><h2 className="text-2xl font-bold">مسار هذا الأسبوع</h2></div>
            <Link href="/trails" className="text-sm font-semibold text-primary">عرض الدليل الكامل</Link>
          </div>
          {error ? <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-rose-700">{error}</div> : !trail ? (
            <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">جارٍ تحميل المسار...</div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <button onClick={() => setSelectedTrail(trail)} className="rounded-2xl border border-border bg-card p-6 text-start shadow-sm hover:shadow-md">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Route /></div>
                <h3 className="text-2xl font-bold">{trail.name}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{trail.location}</p>
                <p className="mt-5 leading-7 text-muted-foreground">{trail.description}</p>
                <div className="mt-6 grid grid-cols-3 gap-2 text-center text-sm">
                  <span className="rounded-lg bg-muted p-2"><b className="block">{trail.distance}</b>المسافة</span>
                  <span className="rounded-lg bg-muted p-2"><b className="block">{trail.duration}</b>المدة</span>
                  <span className="rounded-lg bg-muted p-2"><b className="block">{trail.difficulty}</b>الصعوبة</span>
                </div>
              </button>
              <TrailMap latitude={trail.latitude} longitude={trail.longitude} name={trail.name} />
            </div>
          )}
          <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:flex sm:items-center sm:justify-between">
            <div><p className="flex items-center gap-2 font-bold"><CalendarDays className="text-primary" />فعالية مرتبطة بهذا المسار</p><p className="mt-1 text-sm text-muted-foreground">احجز بحسابك وسيظل الحجز محفوظًا بعد تحديث الصفحة.</p></div>
            <Link href="/events" className="mt-4 inline-block rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground sm:mt-0">عرض الفعالية</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
