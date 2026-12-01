"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bike, CalendarDays, Footprints, MapPin, Mountain, PersonStanding } from "lucide-react";
import { supabase } from "~/lib/supabase";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";

type Sport = "all" | "walking" | "running" | "cycling" | "hiking";
type EventRow = { id: string; title: string; description: string; starts_at: string; capacity: number; registration_count: number; sport: Exclude<Sport, "all">; difficulty: string; trails: { name: string; city: string } | null };
const sports: { value: Sport; label: string; icon: typeof Footprints }[] = [
  { value: "all", label: "الكل", icon: PersonStanding }, { value: "walking", label: "المشي", icon: Footprints },
  { value: "running", label: "الجري", icon: PersonStanding }, { value: "cycling", label: "الدراجات", icon: Bike },
  { value: "hiking", label: "المشي الجبلي", icon: Mountain },
];

export default function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [sport, setSport] = useState<Sport>("all");
  const [loading, setLoading] = useState(true);
  useEffect(() => { supabase.from("events").select("id,title,description,starts_at,capacity,registration_count,sport,difficulty,trails(name,city)").eq("status", "published").gte("starts_at", new Date().toISOString()).order("starts_at").then(({ data }) => { setEvents((data ?? []) as unknown as EventRow[]); setLoading(false); }); }, []);
  const visible = useMemo(() => sport === "all" ? events : events.filter((event) => event.sport === sport), [events, sport]);
  return <div className="min-h-screen bg-background text-foreground"><Navbar activePath="/events" /><main>
    <section className="bg-primary px-4 py-14 text-primary-foreground"><div className="mx-auto max-w-7xl"><p className="font-bold opacity-80">فعاليات حَرَاك</p><h1 className="mt-2 text-4xl font-extrabold">اختر رياضتك وابدأ من فعالية</h1><p className="mt-3 max-w-2xl opacity-85">كل فعالية مرتبطة بمسار موثّق، وحجزك وحضورك وإنجازك محفوظة في حسابك.</p></div></section>
    <div className="mx-auto max-w-7xl px-4 py-10"><div className="mb-8 flex flex-wrap gap-2">{sports.map(({ value, label, icon: Icon }) => <button key={value} onClick={() => setSport(value)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-bold ${sport === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}><Icon className="h-4 w-4" />{label}</button>)}</div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-extrabold">الفعاليات القادمة</h2><div className="flex gap-4"><Link href={`/events/trails${sport !== "all" ? `?category=${sport}` : ""}`} className="font-bold text-primary">دليل المسارات</Link><Link href="/organizer" className="font-bold text-primary">لوحة المنظّم</Link></div></div>
      {loading ? <div className="grid gap-5 md:grid-cols-2"><div className="h-64 animate-pulse rounded-2xl bg-muted" /><div className="h-64 animate-pulse rounded-2xl bg-muted" /></div> : !visible.length ? <p className="rounded-2xl border p-10 text-center text-muted-foreground">لا توجد فعاليات قادمة لهذه الرياضة حالياً.</p> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{visible.map((event) => <Link href={`/events/${event.id}`} key={event.id} className="card-lift rounded-2xl border border-border bg-card p-6 shadow-sm"><span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">{sports.find((item) => item.value === event.sport)?.label}</span><h2 className="mt-5 text-xl font-extrabold">{event.title}</h2><p className="mt-2 line-clamp-2 text-muted-foreground">{event.description}</p><div className="mt-6 space-y-2 border-t pt-4 text-sm"><p className="flex gap-2"><CalendarDays className="h-4 w-4 text-primary" />{new Date(event.starts_at).toLocaleString("ar-SA", { dateStyle: "medium", timeStyle: "short" })}</p><p className="flex gap-2"><MapPin className="h-4 w-4 text-primary" />{event.trails?.city} · {event.trails?.name}</p><p>{Math.max(0, event.capacity - event.registration_count)} مقعد متاح · {event.difficulty}</p></div></Link>)}</div>}
    </div>
  </main><Footer /></div>;
}
