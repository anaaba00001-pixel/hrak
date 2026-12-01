"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { CheckCircle2, Trophy, WalletCards } from "lucide-react";
import { supabase } from "~/lib/supabase";
import { ProtectedRoute } from "~/components/auth/ProtectedRoute";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import Link from "next/link";

type Challenge = { id: string; title: string; description: string; goal: number; points: number; starts_at: string; ends_at: string };

function ChallengePage({ user }: { user: User }) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [points, setPoints] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [challengeResult, entryResult, pointsResult] = await Promise.all([
        supabase.from("challenges").select("id, title, description, goal, points, starts_at, ends_at").eq("published", true).order("starts_at", { ascending: false }),
        supabase.from("challenge_entries").select("challenge_id, progress").eq("user_id", user.id),
        supabase.from("points_ledger").select("amount").eq("user_id", user.id),
      ]);
      const issue = challengeResult.error ?? entryResult.error ?? pointsResult.error;
      if (issue) { setError(issue.message); return; }
      setChallenges((challengeResult.data ?? []) as Challenge[]);
      setProgress(Object.fromEntries((entryResult.data ?? []).map((item) => [item.challenge_id, Number(item.progress)])));
      setPoints((pointsResult.data ?? []).reduce((sum, item) => sum + Number(item.amount), 0));
    }
    void load();
  }, [user.id]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar activePath="/challenges" user={user} />
      <main className="flex-1">
        <section className="bg-primary px-4 py-12 text-primary-foreground"><div className="mx-auto max-w-5xl"><p className="text-sm font-bold opacity-80">تحديات حَرَاك</p><h1 className="mt-2 text-4xl font-extrabold">حوّل حضورك إلى إنجاز</h1><p className="mt-3 opacity-90">يُحتسب التقدم بعد تأكيد المنظّم للحضور، وتُمنح النقاط مرة واحدة فقط.</p></div></section>
        <div className="mx-auto max-w-5xl px-4 py-10">
          <div className="mb-6 flex gap-3"><Link href="/challenges/rewards" className="rounded-xl border px-4 py-2 font-bold">المكافآت</Link><Link href="/challenges/leaderboard" className="rounded-xl border px-4 py-2 font-bold">لوحات الترتيب</Link></div>
          <div className="mb-8 flex items-center gap-4 rounded-2xl border border-border bg-card p-5"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><WalletCards /></span><div><p className="text-sm text-muted-foreground">رصيد نقاطك</p><p className="text-2xl font-extrabold">{points} نقطة</p></div></div>
          {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700">{error}</div>}
          <div className="grid gap-5 sm:grid-cols-2">
            {challenges.map((challenge) => {
              const current = progress[challenge.id] ?? 0; const complete = current >= challenge.goal;
              return <article key={challenge.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Trophy /></span>{complete && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" />مكتمل</span>}</div>
                <h2 className="mt-5 text-xl font-bold">{challenge.title}</h2><p className="mt-2 leading-7 text-muted-foreground">{challenge.description}</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (current / challenge.goal) * 100)}%` }} /></div>
                <div className="mt-2 flex justify-between text-sm"><span>{current} من {challenge.goal}</span><b className="text-primary">+{challenge.points} نقطة</b></div>
              </article>;
            })}
          </div>
        </div>
      </main><Footer />
    </div>
  );
}

export default function Challenges() { return <ProtectedRoute>{(user) => <ChallengePage user={user} />}</ProtectedRoute>; }
