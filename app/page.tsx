"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { Bike, CalendarDays, Tent as Campfire, MapPin, Mountain, Search, Star, Trees, Users, Waves } from "lucide-react";
import { isSupabaseConfigured, supabase } from "~/lib/supabase";
import { TRAIL_SELECT, toTrail, type TrailRow } from "~/lib/trails";
import type { Trail } from "~/constants/trail-detail";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import TrailDetailModal from "~/components/trails/TrailDetailModal";
import { AuthModal, type AuthMode } from "~/components/auth/AuthModal";

type EventPreview = { id: string; title: string; starts_at: string; capacity: number; registration_count: number; trails: { city: string } | null };
const categories = [
  { label: "الجبال", value: "mountain", icon: Mountain, tone: "bg-emerald-950 text-white" },
  { label: "الصحراء", value: "desert", icon: Trees, tone: "bg-[#b7653d] text-white" },
  { label: "البحر", value: "sea", icon: Waves, tone: "bg-sky-800 text-white" },
  { label: "التخييم", value: "camping", icon: Campfire, tone: "bg-amber-700 text-white" },
  { label: "الدراجات", value: "cycling", icon: Bike, tone: "bg-lime-800 text-white" },
];

function TrailSkeleton() { return <div className="overflow-hidden rounded-2xl border border-border bg-card"><div className="h-44 animate-pulse bg-muted" /><div className="space-y-3 p-5"><div className="h-5 w-2/3 animate-pulse rounded bg-muted" /><div className="h-4 w-1/2 animate-pulse rounded bg-muted" /><div className="h-12 animate-pulse rounded-xl bg-muted" /></div></div>; }

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [trails, setTrails] = useState<Trail[]>([]);
  const [events, setEvents] = useState<EventPreview[]>([]);
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("signup");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isSupabaseConfigured) { setError(true); setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: auth } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    Promise.all([
      supabase.from("trails").select(TRAIL_SELECT).eq("status", "published").order("featured", { ascending: false }).order("rating", { ascending: false }).limit(6),
      supabase.from("events").select("id, title, starts_at, capacity, registration_count, trails(city)").eq("status", "published").gte("starts_at", new Date().toISOString()).order("starts_at").limit(3),
    ]).then(([trailResult, eventResult]) => {
      if (trailResult.error || eventResult.error) setError(true);
      else { setTrails(((trailResult.data ?? []) as TrailRow[]).map(toTrail)); setEvents((eventResult.data ?? []) as unknown as EventPreview[]); }
      setLoading(false);
    });
    return () => auth.subscription.unsubscribe();
  }, []);

  const cityCount = useMemo(() => new Set(trails.map((trail) => trail.location)).size, [trails]);
  function search() { router.push(query.trim() ? `/events/trails?q=${encodeURIComponent(query.trim())}` : "/events/trails"); }
  function openAuth(mode: AuthMode = "signup") { setAuthMode(mode); setAuthOpen(true); }

  return <div className="min-h-screen bg-background text-foreground">
    <Navbar activePath="/" user={user} onSignUpClick={() => openAuth()} />
    <AuthModal isOpen={authOpen} mode={authMode} onClose={() => setAuthOpen(false)} onSwitchMode={setAuthMode} onAuthSuccess={(next) => { setUser(next); setAuthOpen(false); }} />
    {selectedTrail && <TrailDetailModal trail={selectedTrail} user={user} onClose={() => setSelectedTrail(null)} onAuthRequired={() => openAuth("login")} />}

    <section className="relative min-h-[620px] overflow-hidden bg-[#17362d] text-white">
      <Image src="https://acc-revamp.visitsaudi.com/content/dam/wvs/stories/alula-oasis-landscape.jpg" alt="واحة العلا وتكويناتها الصخرية في المملكة العربية السعودية" fill priority quality={78} sizes="100vw" className="animate-slow-zoom object-cover" />
      <div className="absolute inset-0 bg-gradient-to-l from-[#102a23]/95 via-[#102a23]/75 to-black/25" />
      <div className="relative mx-auto flex min-h-[620px] max-w-7xl items-center px-4 py-20">
        <div className="max-w-3xl animate-reveal">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur">من البحر إلى الجبل — مغامرتك تبدأ هنا</span>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.15] sm:text-7xl">اكتشف السعودية<br /><span className="text-[#e8b879]">بخطواتك.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-white/80">مسارات موثّقة، فعاليات محلية، ومجتمع يشاركك شغف الحركة والمغامرة.</p>
          <div className="mt-9 flex max-w-2xl rounded-2xl bg-white p-2 shadow-2xl shadow-black/25">
            <Search className="mx-3 h-5 w-5 self-center text-slate-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === "Enter" && search()} placeholder="ابحث عن مسار، مدينة، أو مغامرة..." className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base text-slate-900 outline-none" />
            <button onClick={search} className="rounded-xl bg-[#27614d] px-6 py-3 font-bold text-white transition hover:bg-[#1d4c3c]">اكتشف</button>
          </div>
        </div>
        <div className="animate-float-soft absolute bottom-8 left-8 hidden rounded-2xl border border-white/15 bg-black/25 p-4 backdrop-blur-md lg:block"><p className="text-xs text-white/65">وجهة الغلاف</p><p className="font-bold">واحة العلا، المملكة العربية السعودية</p></div>
      </div>
    </section>

    <section className="relative z-10 mx-auto -mt-10 max-w-7xl px-4">
      <div className="grid grid-cols-2 gap-3 rounded-3xl border border-border bg-card p-4 shadow-xl shadow-emerald-950/10 sm:grid-cols-5">
        {categories.map(({ label, value, icon: Icon, tone }, index) => <Link key={label} href={`/events/trails?category=${value}`} className="group flex items-center gap-3 rounded-2xl p-3 transition hover:bg-muted" style={{ animationDelay: `${index * 70}ms` }}><span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone} transition group-hover:scale-110`}><Icon className="h-5 w-5" /></span><span className="font-bold">{label}</span></Link>)}
      </div>
    </section>

    <main>
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-bold text-primary">مختارة لك</p><h2 className="mt-2 text-3xl font-extrabold">مسارات تستحق التجربة</h2></div><Link href="/events/trails" className="font-bold text-primary">كل المسارات</Link></div>
        {error ? <div className="rounded-3xl border border-border bg-card p-10 text-center"><Mountain className="mx-auto h-10 w-10 text-primary" /><h3 className="mt-4 text-xl font-bold">نجهّز لك المسارات</h3><p className="mt-2 text-muted-foreground">تعذر تحميل المحتوى الآن. حاول مرة أخرى بعد قليل.</p></div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{loading ? Array.from({ length: 6 }).map((_, i) => <TrailSkeleton key={i} />) : trails.map((trail) => <button key={trail.id} onClick={() => setSelectedTrail(trail)} className="card-lift group overflow-hidden rounded-2xl border border-border bg-card text-start shadow-sm">
          <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#315d4c] to-[#c6784e]">{trail.imageUrl ? <img src={trail.imageUrl} alt={trail.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center"><Mountain className="h-14 w-14 text-white/55" /></div>}<span className="absolute end-3 top-3 rounded-full bg-black/45 px-3 py-1 text-xs font-bold text-white backdrop-blur">{trail.difficulty}</span></div>
          <div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="text-xl font-bold">{trail.name}</h3><p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4 text-primary" />{trail.location}</p></div><span className="flex items-center gap-1 text-sm font-bold"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{trail.rating}</span></div><div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-xl bg-muted/70 p-3 text-center text-sm"><span><b className="block">{trail.distance}</b>المسافة</span><span><b className="block">{trail.duration}</b>المدة</span><span><b className="block">{trail.elevation}</b>الصعود</span></div></div>
        </button>)}</div>}
      </section>

      <section className="bg-[#17362d] py-16 text-white"><div className="mx-auto max-w-7xl px-4"><div className="mb-8 flex items-end justify-between"><div><p className="text-sm font-bold text-[#e8b879]">تحرّك مع الآخرين</p><h2 className="mt-2 text-3xl font-extrabold">فعاليات قادمة</h2></div><Link href="/events" className="font-bold text-[#e8b879]">عرض الفعاليات</Link></div><div className="grid gap-5 lg:grid-cols-3">{events.map((event, index) => <Link key={event.id} href={`/events/${event.id}`} className="card-lift rounded-2xl border border-white/10 bg-white/8 p-6 backdrop-blur" style={{ animationDelay: `${index * 100}ms` }}><CalendarDays className="h-7 w-7 text-[#e8b879]" /><h3 className="mt-5 text-xl font-bold">{event.title}</h3><p className="mt-2 flex items-center gap-2 text-sm text-white/60"><MapPin className="h-4 w-4" />{event.trails?.city}</p><div className="mt-5 flex justify-between border-t border-white/10 pt-4 text-sm"><span>{new Date(event.starts_at).toLocaleDateString("ar-SA", { month: "long", day: "numeric" })}</span><span>{Math.max(0, event.capacity - event.registration_count)} مقعد متاح</span></div></Link>)}{!loading && !events.length && <p className="text-white/60">ستظهر الفعاليات الجديدة هنا قريبًا.</p>}</div></div></section>

      <section className="mx-auto max-w-7xl px-4 py-20"><div className="grid overflow-hidden rounded-3xl bg-[#ead8b8] text-[#17362d] lg:grid-cols-[1fr_.8fr]"><div className="p-8 sm:p-12"><p className="font-bold text-[#a85332]">مجتمع حَرَاك</p><h2 className="mt-3 text-4xl font-extrabold">كل مغامرة تصبح أجمل مع مجتمع يشاركك الشغف.</h2><p className="mt-4 max-w-xl leading-8 opacity-75">سجّل أنشطتك، احجز الفعاليات، وأكمل التحديات لتحصل على نقاطك.</p><button onClick={() => openAuth()} className="mt-7 rounded-xl bg-[#17362d] px-6 py-3 font-bold text-white">انضم إلى حَرَاك</button></div><div className="grid grid-cols-3 border-t border-black/10 p-8 lg:border-s lg:border-t-0"><div className="self-center text-center"><b className="block text-4xl">{trails.length}+</b><span className="text-sm opacity-65">مسارات</span></div><div className="self-center text-center"><b className="block text-4xl">{events.length}+</b><span className="text-sm opacity-65">فعاليات</span></div><div className="self-center text-center"><b className="block text-4xl">{cityCount}+</b><span className="text-sm opacity-65">مدن</span></div></div></div></section>
    </main><Footer />
  </div>;
}
