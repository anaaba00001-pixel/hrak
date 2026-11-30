"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { CalendarDays, CheckCircle2, Info, MapPin, Route, ShieldCheck, Users } from "lucide-react";
import { supabase } from "~/lib/supabase";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import TrailMap from "~/components/trails/TrailMap";
import { AuthModal, type AuthMode } from "~/components/auth/AuthModal";

type EventDetail = { id: string; title: string; description: string; starts_at: string; capacity: number; registration_count: number; sport: string; difficulty: string; meeting_point: string; instructions: string; status: string; trails: { id: string; name: string; city: string; latitude: number | null; longitude: number | null } | null };

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [registration, setRegistration] = useState<"booked" | "attended" | "cancelled" | null>(null);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  const [authOpen, setAuthOpen] = useState(false); const [authMode, setAuthMode] = useState<AuthMode>("login");
  const load = useCallback(async (currentUser: User | null) => {
    const result = await supabase.from("events").select("id,title,description,starts_at,capacity,registration_count,sport,difficulty,meeting_point,instructions,status,trails(id,name,city,latitude,longitude)").eq("id", id).single();
    setEvent(result.data as unknown as EventDetail);
    if (currentUser) { const booking = await supabase.from("event_registrations").select("status").eq("event_id", id).eq("user_id", currentUser.id).maybeSingle(); setRegistration((booking.data?.status as typeof registration) ?? null); }
  }, [id]);
  useEffect(() => { supabase.auth.getSession().then(({ data }) => { const next = data.session?.user ?? null; setUser(next); void load(next); }); const { data } = supabase.auth.onAuthStateChange((_e, session) => { setUser(session?.user ?? null); void load(session?.user ?? null); }); return () => data.subscription.unsubscribe(); }, [load]);
  async function toggleBooking() {
    if (!user) { setAuthOpen(true); return; } if (!event || new Date(event.starts_at).getTime() <= Date.now()) { setMessage("انتهى وقت الحجز."); return; }
    setBusy(true); const booked = registration === "booked";
    const result = booked ? await supabase.from("event_registrations").update({ status: "cancelled", cancelled_at: new Date().toISOString() }).eq("event_id", id).eq("user_id", user.id) : await supabase.from("event_registrations").upsert({ event_id: id, user_id: user.id, status: "booked", cancelled_at: null }, { onConflict: "event_id,user_id" });
    setMessage(result.error ? result.error.message : booked ? "تم إلغاء الحجز." : "تم تثبيت حجزك وحفظه في حسابك."); await load(user); setBusy(false);
  }
  if (!event) return <div className="min-h-screen bg-background"><Navbar activePath="/events" /><div className="mx-auto max-w-5xl px-4 py-24"><div className="h-80 animate-pulse rounded-3xl bg-muted" /></div></div>;
  const closed = new Date(event.starts_at).getTime() <= Date.now(); const remaining = Math.max(0, event.capacity - event.registration_count);
  return <div className="min-h-screen bg-background text-foreground"><Navbar activePath="/events" user={user} /><AuthModal isOpen={authOpen} mode={authMode} onClose={() => setAuthOpen(false)} onSwitchMode={setAuthMode} onAuthSuccess={(next) => { setUser(next); setAuthOpen(false); void load(next); }} />
    <main><section className="bg-primary px-4 py-14 text-primary-foreground"><div className="mx-auto max-w-7xl"><p className="font-bold opacity-80">{event.trails?.city} · {event.sport}</p><h1 className="mt-3 max-w-3xl text-4xl font-extrabold sm:text-5xl">{event.title}</h1><p className="mt-5 max-w-2xl text-lg leading-8 opacity-85">{event.description}</p></div></section>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_380px]"><div className="space-y-6"><section className="grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-2"><p className="flex gap-3"><CalendarDays className="h-5 w-5 text-primary" /><span><b className="block">الموعد</b>{new Date(event.starts_at).toLocaleString("ar-SA", { dateStyle: "full", timeStyle: "short" })}</span></p><p className="flex gap-3"><MapPin className="h-5 w-5 text-primary" /><span><b className="block">نقطة التجمع</b>{event.meeting_point || event.trails?.name}</span></p><p className="flex gap-3"><Route className="h-5 w-5 text-primary" /><span><b className="block">الصعوبة</b>{event.difficulty}</span></p><p className="flex gap-3"><Users className="h-5 w-5 text-primary" /><span><b className="block">المقاعد</b>{remaining} متاح من {event.capacity}</span></p></section><section className="rounded-2xl border bg-card p-6"><h2 className="flex items-center gap-2 text-xl font-extrabold"><Info className="h-5 w-5 text-primary" />إرشادات المشاركة</h2><p className="mt-4 leading-8 text-muted-foreground">{event.instructions || "سيشارك المنظّم التعليمات قبل موعد الفعالية."}</p></section><div className="overflow-hidden rounded-2xl border"><TrailMap latitude={event.trails?.latitude ?? null} longitude={event.trails?.longitude ?? null} name={event.trails?.name ?? event.title} /></div></div>
        <aside><div className="sticky top-20 rounded-2xl border bg-card p-6 shadow-lg"><ShieldCheck className="h-8 w-8 text-primary" /><h2 className="mt-4 text-2xl font-extrabold">احجز مكانك</h2><p className="mt-2 text-muted-foreground">يظل الحجز محفوظاً في حسابك بعد تحديث الصفحة.</p>{message && <p className="mt-4 rounded-xl bg-muted p-3 text-sm">{message}</p>}{registration === "attended" ? <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 font-bold text-emerald-700"><CheckCircle2 className="h-5 w-5" />تم تأكيد حضورك</div> : <button onClick={() => void toggleBooking()} disabled={busy || closed || (remaining === 0 && registration !== "booked")} className={`mt-6 w-full rounded-xl px-5 py-3 font-bold disabled:opacity-50 ${registration === "booked" ? "border border-rose-300 text-rose-600" : "bg-primary text-primary-foreground"}`}>{busy ? "جارٍ الحفظ..." : closed ? "أُغلق الحجز" : registration === "booked" ? "إلغاء الحجز" : remaining === 0 ? "اكتمل العدد" : "احجز مقعدك"}</button>}</div></aside>
      </div></main><Footer /></div>;
}
