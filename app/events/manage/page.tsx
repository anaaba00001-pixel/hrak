"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { CheckCircle2, ClipboardCheck, PlusCircle, UserCheck } from "lucide-react";
import { supabase } from "~/lib/supabase";
import { ProtectedRoute } from "~/components/auth/ProtectedRoute";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";

type ManagedEvent = { id: string; title: string; starts_at: string; organizer_id: string | null };
type Registration = { id: string; event_id: string; user_id: string; status: "booked" | "cancelled" | "attended" | "no_show"; booked_at: string };
type OrganizerInvite = { event_id: string; events: ManagedEvent | null };

function AttendanceManager({ user }: { user: User }) {
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [invitedEventIds, setInvitedEventIds] = useState<Set<string>>(new Set());
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);
  const [trails, setTrails] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({ title: "", trail_id: "", starts_at: "", capacity: "30", sport: "walking" });

  const load = useCallback(async () => {
    const [eventResult, inviteResult, permissionResult, trailsResult] = await Promise.all([
      supabase.from("events").select("id, title, starts_at, organizer_id").eq("organizer_id", user.id).order("starts_at"),
      supabase.from("event_organizer_invites").select("event_id, events(id, title, starts_at, organizer_id)").is("claimed_at", null).gt("expires_at", new Date().toISOString()),
      supabase.from("organizer_profiles").select("user_id").eq("user_id", user.id).maybeSingle(),
      supabase.from("trails").select("id,name").eq("status", "published").order("name"),
    ]);
    if (eventResult.error) { setMessage(eventResult.error.message); return; }
    if (inviteResult.error) { setMessage(inviteResult.error.message); return; }
    const invites = (inviteResult.data ?? []) as unknown as OrganizerInvite[];
    const invited = invites.map((item) => item.events).filter((event): event is ManagedEvent => Boolean(event));
    const visible = [...((eventResult.data ?? []) as ManagedEvent[]), ...invited.filter((event) => !(eventResult.data ?? []).some((owned) => owned.id === event.id))];
    setEvents(visible);
    setInvitedEventIds(new Set(invites.map((item) => item.event_id)));
    setApproved(Boolean(permissionResult.data));
    setTrails((trailsResult.data ?? []) as { id: string; name: string }[]);
    const ownedIds = visible.filter((event) => event.organizer_id === user.id).map((event) => event.id);
    if (!ownedIds.length) { setRegistrations([]); return; }
    const registrationResult = await supabase.from("event_registrations").select("id, event_id, user_id, status, booked_at").in("event_id", ownedIds).order("booked_at");
    if (registrationResult.error) setMessage(registrationResult.error.message);
    else setRegistrations((registrationResult.data ?? []) as Registration[]);
  }, [user.id]);

  useEffect(() => { void load(); }, [load]);

  async function claim(eventId: string) {
    setBusy(eventId); setMessage(null);
    const { data, error } = await supabase.rpc("claim_event_organizer", { target_event_id: eventId });
    setMessage(error ? error.message : data ? "تم قبول الدعوة وأصبحت منظّم هذه الفعالية." : "الدعوة غير صالحة أو انتهت مدتها.");
    await load(); setBusy(null);
  }

  async function confirmAttendance(registrationId: string) {
    const registration = registrations.find((item) => item.id === registrationId);
    const event = events.find((item) => item.id === registration?.event_id);
    if (!event || new Date(event.starts_at).getTime() > Date.now()) {
      setMessage("لا يمكن تأكيد الحضور قبل بدء الفعالية.");
      return;
    }
    setBusy(registrationId); setMessage(null);
    const { error } = await supabase.from("event_registrations").update({ status: "attended" }).eq("id", registrationId);
    setMessage(error ? error.message : "تم تأكيد الحضور وإعادة حساب التحدي والنقاط.");
    await load(); setBusy(null);
  }

  async function createEvent(submitEvent: FormEvent) {
    submitEvent.preventDefault(); if (!approved) return;
    setBusy("create"); setMessage(null);
    const { error } = await supabase.from("events").insert({ organizer_id: user.id, trail_id: form.trail_id, title: form.title, description: "فعالية مجتمعية ينظمها فريق حَرَاك.", starts_at: new Date(form.starts_at).toISOString(), capacity: Number(form.capacity), sport: form.sport, status: "published" });
    setMessage(error ? error.message : "تم إنشاء الفعالية بنجاح.");
    if (!error) { setForm({ title: "", trail_id: "", starts_at: "", capacity: "30", sport: "walking" }); await load(); }
    setBusy(null);
  }

  return <div className="min-h-screen flex flex-col bg-background text-foreground">
    <Navbar activePath="/events" user={user} />
    <main className="flex-1">
      <section className="border-b border-border bg-primary px-4 py-12 text-primary-foreground"><div className="mx-auto max-w-5xl"><p className="text-sm font-bold opacity-80">لوحة المنظّم</p><h1 className="mt-2 text-4xl font-extrabold">تأكيد حضور المشاركين</h1><p className="mt-3 opacity-90">تعرض هذه الصفحة حجوزات فعالياتك فقط.</p></div></section>
      <div className="mx-auto max-w-5xl px-4 py-10">
        {message && <div className="mb-5 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">{message}</div>}
        {approved && <form onSubmit={(event) => void createEvent(event)} className="mb-8 rounded-2xl border border-border bg-card p-6"><h2 className="flex items-center gap-2 text-xl font-extrabold"><PlusCircle className="h-5 w-5 text-primary" />إنشاء فعالية</h2><div className="mt-5 grid gap-3 sm:grid-cols-2"><input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="اسم الفعالية" className="rounded-xl border bg-background px-3 py-2" /><select required value={form.trail_id} onChange={(event) => setForm({ ...form, trail_id: event.target.value })} className="rounded-xl border bg-background px-3 py-2"><option value="">اختر المسار</option>{trails.map((trail) => <option key={trail.id} value={trail.id}>{trail.name}</option>)}</select><input required type="datetime-local" value={form.starts_at} onChange={(event) => setForm({ ...form, starts_at: event.target.value })} className="rounded-xl border bg-background px-3 py-2" /><input required min="1" type="number" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} className="rounded-xl border bg-background px-3 py-2" /><select value={form.sport} onChange={(event) => setForm({ ...form, sport: event.target.value })} className="rounded-xl border bg-background px-3 py-2"><option value="walking">مشي</option><option value="running">جري</option><option value="cycling">دراجات</option><option value="hiking">مشي جبلي</option></select></div><button disabled={busy === "create"} className="mt-4 rounded-xl bg-primary px-5 py-2 font-bold text-primary-foreground disabled:opacity-50">إنشاء الفعالية</button></form>}
        {!events.length ? <div className="rounded-2xl border border-border p-8 text-center text-muted-foreground">لا توجد فعاليات متاحة للإدارة.</div> : events.map((event) => {
          const owned = event.organizer_id === user.id;
          const eventRegistrations = registrations.filter((item) => item.event_id === event.id && item.status !== "cancelled");
          return <section key={event.id} className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-bold">{event.title}</h2><p className="mt-1 text-sm text-muted-foreground">{new Date(event.starts_at).toLocaleString("ar-SA", { dateStyle: "long", timeStyle: "short" })}</p></div>
              {!owned && invitedEventIds.has(event.id) && <button disabled={busy === event.id} onClick={() => void claim(event.id)} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50">قبول دعوة التنظيم</button>}
            </div>
            {owned && <div className="mt-6 space-y-3">
              {!eventRegistrations.length ? <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">لا توجد حجوزات بعد.</p> : eventRegistrations.map((registration) => <div key={registration.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4">
                <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><UserCheck className="h-5 w-5" /></span><div><p className="text-sm font-bold">مشارك {registration.user_id.slice(0, 8)}</p><p className="text-xs text-muted-foreground">{registration.status === "attended" ? "تم تأكيد الحضور" : "حجز مؤكد"}</p></div></div>
                {registration.status === "attended" ? <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600"><CheckCircle2 className="h-4 w-4" />حضر</span> : <button disabled={busy === registration.id || new Date(event.starts_at).getTime() > Date.now()} onClick={() => void confirmAttendance(registration.id)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"><ClipboardCheck className="h-4 w-4" />{new Date(event.starts_at).getTime() > Date.now() ? "متاح بعد بدء الفعالية" : "تأكيد الحضور"}</button>}
              </div>)}
            </div>}
          </section>;
        })}
      </div>
    </main><Footer />
  </div>;
}

export default function ManageEventsPage() { return <ProtectedRoute>{(user) => <AttendanceManager user={user} />}</ProtectedRoute>; }
