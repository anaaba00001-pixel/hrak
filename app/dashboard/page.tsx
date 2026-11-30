"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { Clock3, Footprints, Route, TrendingUp } from "lucide-react";
import { supabase } from "~/lib/supabase";
import { ProtectedRoute } from "~/components/auth/ProtectedRoute";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import DashboardHero from "~/components/dashboard/DashboardHero";
import StatsGrid from "~/components/dashboard/StatsGrid";
import WeeklyGoals from "~/components/dashboard/WeeklyGoals";
import BadgesCard from "~/components/dashboard/BadgesCard";
import NextAdventureCTA from "~/components/dashboard/NextAdventureCTA";
import CustomTrailModal from "~/components/dashboard/CustomTrailModal";
import StatsDetailModal from "~/components/dashboard/StatsDetailModal";
import LeaderboardModal from "~/components/dashboard/LeaderboardModal";
import type { DashboardStat } from "~/constants/dashboard";

type Activity = { id: string; sport: "walking" | "running" | "cycling"; duration_seconds: number; distance_km: number; elevation_gain_m: number; created_at: string; trails: { name: string; city: string } | null };
type Booking = { id: string; status: "booked" | "attended" | "cancelled" | "no_show"; events: { id: string; title: string; starts_at: string } | null };

function ActivityDashboard({ user, onStatClick }: { user: User; onStatClick: (stat: DashboardStat) => void }) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [points, setPoints] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      supabase.from("activities").select("id, sport, duration_seconds, distance_km, elevation_gain_m, created_at, trails(name, city)").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("event_registrations").select("id,status,events(id,title,starts_at)").eq("user_id", user.id).neq("status", "cancelled").order("booked_at", { ascending: false }),
      supabase.from("points_ledger").select("amount").eq("user_id", user.id),
    ]).then(([activityResult, bookingResult, pointsResult]) => {
      if (!cancelled) { setActivities((activityResult.data ?? []) as unknown as Activity[]); setBookings((bookingResult.data ?? []) as unknown as Booking[]); setPoints((pointsResult.data ?? []).reduce((sum, row) => sum + Number(row.amount), 0)); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [user.id]);

  const stats = useMemo<DashboardStat[]>(() => {
    const distance = activities.reduce((sum, item) => sum + Number(item.distance_km), 0);
    const elevation = activities.reduce((sum, item) => sum + Number(item.elevation_gain_m), 0);
    const minutes = Math.round(activities.reduce((sum, item) => sum + item.duration_seconds, 0) / 60);
    const base = { color: "text-primary", bg: "bg-primary/10", border: "border-primary/20" };
    return [
      { ...base, icon: Route, label: "الأنشطة المسجلة", value: activities.length, suffix: "", sub: "من حسابك الفعلي" },
      { ...base, icon: Footprints, label: "المسافة", value: Number(distance.toFixed(1)), suffix: " كم", sub: "إجمالي المسافة" },
      { ...base, icon: TrendingUp, label: "الارتفاع المكتسب", value: elevation, suffix: " م", sub: "إجمالي الصعود" },
      { ...base, icon: Clock3, label: "وقت النشاط", value: minutes, suffix: " د", sub: "إجمالي المدة" },
    ];
  }, [activities]);

  const sportLabel = { walking: "مشي", running: "جري", cycling: "دراجات" };
  return <>
    <StatsGrid stats={stats} onStatClick={onStatClick} />
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm"><div className="mb-5 flex items-end justify-between"><div><p className="text-sm font-bold text-primary">رحلتك مع حَرَاك</p><h2 className="mt-1 text-2xl font-extrabold">حجوزاتي وحضوري</h2></div><div className="rounded-xl bg-primary/10 px-4 py-2 text-center text-primary"><b className="block text-xl">{points}</b><span className="text-sm">نقطة</span></div></div>{loading ? <div className="h-20 animate-pulse rounded-xl bg-muted" /> : !bookings.length ? <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">لا توجد حجوزات بعد.</p> : <div className="space-y-3">{bookings.map((booking) => <a key={booking.id} href={`/events/${booking.events?.id}`} className="flex items-center justify-between rounded-xl border p-4"><div><p className="font-bold">{booking.events?.title}</p><p className="mt-1 text-sm text-muted-foreground">{booking.events && new Date(booking.events.starts_at).toLocaleString("ar-SA", { dateStyle: "medium", timeStyle: "short" })}</p></div><span className={`rounded-full px-3 py-1 text-sm font-bold ${booking.status === "attended" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>{booking.status === "attended" ? "حضور مؤكد" : "محجوز"}</span></a>)}</div>}</section>
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-sm font-bold text-primary">سجلّك الفعلي</p><h2 className="mt-1 text-2xl font-extrabold">الأنشطة الأخيرة</h2></div><Link href="/log-activity" className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">تسجيل نشاط</Link></div>
      {loading ? <div className="h-24 animate-pulse rounded-xl bg-muted" /> : !activities.length ? <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">لم تسجل أي نشاط بعد.</p> : <div className="space-y-3">{activities.slice(0, 8).map((activity) => <div key={activity.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"><div><p className="font-bold">{activity.trails?.name ?? "نشاط حر"}</p><p className="mt-1 text-sm text-muted-foreground">{sportLabel[activity.sport]} · {activity.trails?.city ?? "بدون مسار"}</p></div><div className="text-left text-sm"><p className="font-bold">{Number(activity.distance_km).toFixed(2)} كم</p><p className="text-muted-foreground">{Math.round(activity.duration_seconds / 60)} دقيقة</p></div></div>)}</div>}
    </section>
  </>;
}

export default function Dashboard() {
  const [customTrailOpen, setCustomTrailOpen] = useState(false);
  const [selectedStat, setSelectedStat] = useState<DashboardStat | null>(null);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  return (
    <ProtectedRoute>
      {(user) => (
        <div className="min-h-screen flex flex-col bg-background text-foreground font-sans">
          <CustomTrailModal
            isOpen={customTrailOpen}
            onClose={() => setCustomTrailOpen(false)}
          />
          <StatsDetailModal
            stat={selectedStat}
            onClose={() => setSelectedStat(null)}
          />
          <LeaderboardModal
            isOpen={leaderboardOpen}
            onClose={() => setLeaderboardOpen(false)}
          />
          <Navbar activePath="/dashboard" user={user} />

          <main className="flex-1">
            <DashboardHero user={user} onCustomTrail={() => setCustomTrailOpen(true)} onLeaderboard={() => setLeaderboardOpen(true)} />

            <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col gap-10">
              <ActivityDashboard user={user} onStatClick={(stat) => setSelectedStat(stat)} />

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <aside className="lg:col-span-5 flex flex-col gap-6">
                  <WeeklyGoals />
                  <NextAdventureCTA />
                </aside>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      )}
    </ProtectedRoute>
  );
}
