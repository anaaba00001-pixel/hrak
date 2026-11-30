"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { CalendarDays, CheckCircle2, MapPin, Route, Users } from "lucide-react";
import { isSupabaseConfigured, supabase } from "~/lib/supabase";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import TrailMap from "~/components/trails/TrailMap";
import { AuthModal, type AuthMode } from "~/components/auth/AuthModal";

type EventRow = {
  id: string; trail_id: string; title: string; description: string; starts_at: string;
  capacity: number; registration_count: number; status: "published" | "cancelled" | "completed";
  trails: { name: string; city: string; latitude: number | null; longitude: number | null } | null;
};

export default function EventsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [registered, setRegistered] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");

  const load = useCallback(async (currentUser: User | null) => {
    if (!isSupabaseConfigured) { setMessage("أضف إعدادات Supabase في .env.local."); return; }
    const { data, error } = await supabase.from("events")
      .select("id, trail_id, title, description, starts_at, capacity, registration_count, status, trails(name, city, latitude, longitude)")
      .eq("status", "published").gte("starts_at", new Date().toISOString()).order("starts_at");
    if (error) { setMessage(error.message); return; }
    setEvents((data ?? []) as unknown as EventRow[]);
    if (!currentUser) { setRegistered(new Set()); return; }
    const registrations = await supabase.from("event_registrations").select("event_id").eq("user_id", currentUser.id).eq("status", "booked");
    if (registrations.error) setMessage(registrations.error.message);
    else setRegistered(new Set((registrations.data ?? []).map((item) => item.event_id as string)));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) { void load(null); return; }
    supabase.auth.getSession().then(({ data }) => { const next = data.session?.user ?? null; setUser(next); void load(next); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { const next = session?.user ?? null; setUser(next); void load(next); });
    return () => data.subscription.unsubscribe();
  }, [load]);

  async function toggleRegistration(event: EventRow) {
    if (!user) { setAuthMode("login"); setAuthOpen(true); return; }
    if (new Date(event.starts_at).getTime() <= Date.now()) {
      setMessage("انتهى وقت الحجز لهذه الفعالية.");
      return;
    }
    setBusy(event.id); setMessage(null);
    const isRegistered = registered.has(event.id);
    const result = isRegistered
      ? await supabase.from("event_registrations").update({ status: "cancelled", cancelled_at: new Date().toISOString() }).eq("event_id", event.id).eq("user_id", user.id)
      : await supabase.from("event_registrations").upsert({ event_id: event.id, user_id: user.id, status: "booked", cancelled_at: null }, { onConflict: "event_id,user_id" });
    if (result.error) setMessage(result.error.message);
    else { setMessage(isRegistered ? "تم إلغاء الحجز." : "تم تثبيت حجزك وسيبقى محفوظًا في حسابك."); await load(user); }
    setBusy(null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar activePath="/events" user={user} onSignUpClick={() => { setAuthMode("signup"); setAuthOpen(true); }} />
      <AuthModal isOpen={authOpen} mode={authMode} onClose={() => setAuthOpen(false)} onSwitchMode={setAuthMode}
        onAuthSuccess={(next) => { setUser(next); setAuthOpen(false); void load(next); }} />
      <main className="flex-1">
        <section className="border-b border-border bg-primary px-4 py-14 text-primary-foreground">
          <div className="mx-auto max-w-5xl"><p className="mb-2 text-sm font-bold opacity-80">فعاليات حَرَاك</p><h1 className="text-4xl font-extrabold">تحرّك مع مجتمعك</h1><p className="mt-3 max-w-xl opacity-90">فعالية محلية مرتبطة بمسار موثّق، وحجز محفوظ بحسابك.</p>{user && <Link href="/events/manage" className="mt-5 inline-block rounded-xl border border-white/30 px-4 py-2 text-sm font-bold">لوحة المنظّم وتأكيد الحضور</Link>}</div>
        </section>
        <div className="mx-auto max-w-5xl px-4 py-10">
          {message && <div role="status" className="mb-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">{message}</div>}
          {events.length === 0 && !message ? <div className="py-16 text-center text-muted-foreground">جارٍ تحميل الفعاليات...</div> : (
            <div className="space-y-8">
              {events.map((event) => {
                const booked = registered.has(event.id);
                const remaining = Math.max(0, event.capacity - event.registration_count);
                const bookingClosed = new Date(event.starts_at).getTime() <= Date.now();
                return (
                  <article key={event.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="grid lg:grid-cols-2">
                      <div className="p-6 sm:p-8">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary"><Route className="h-3.5 w-3.5" />{event.trails?.name}</div>
                        <h2 className="text-2xl font-extrabold">{event.title}</h2>
                        <p className="mt-3 leading-7 text-muted-foreground">{event.description}</p>
                        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                          <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />{new Date(event.starts_at).toLocaleString("ar-SA", { dateStyle: "long", timeStyle: "short" })}</p>
                          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{event.trails?.city}</p>
                          <p className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" />متبقي {remaining} من {event.capacity}</p>
                        </div>
                        <button disabled={busy === event.id || bookingClosed || (!booked && remaining === 0)} onClick={() => void toggleRegistration(event)}
                          className={`mt-7 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-50 ${booked ? "border border-rose-300 text-rose-600" : "bg-primary text-primary-foreground"}`}>
                          {booked && <CheckCircle2 className="h-4 w-4" />}{busy === event.id ? "جارٍ الحفظ..." : bookingClosed ? "أُغلق الحجز" : booked ? "إلغاء الحجز" : remaining === 0 ? "اكتمل العدد" : "احجز مقعدك"}
                        </button>
                      </div>
                      <TrailMap latitude={event.trails?.latitude ?? null} longitude={event.trails?.longitude ?? null} name={event.trails?.name ?? event.title} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
