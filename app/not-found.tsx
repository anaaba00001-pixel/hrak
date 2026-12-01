import Link from "next/link";
import { Compass } from "lucide-react";
import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";

export default function NotFound() { return <div className="min-h-screen bg-background"><Navbar /><main className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 text-center"><Compass className="h-16 w-16 text-primary" /><p className="mt-5 text-lg font-bold text-primary">خطأ 404</p><h1 className="mt-2 text-4xl font-extrabold">يبدو أن هذا المسار غير موجود</h1><p className="mt-4 text-muted-foreground">يمكنك العودة للرئيسية أو استكشاف الفعاليات القادمة.</p><div className="mt-7 flex gap-3"><Link href="/" className="rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground">العودة للرئيسية</Link><Link href="/events" className="rounded-xl border px-5 py-3 font-bold">استكشف الفعاليات</Link></div></main><Footer /></div>; }
