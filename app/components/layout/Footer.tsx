import Link from "next/link";
import { Instagram, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return <footer className="border-t border-white/10 bg-[#17362d] text-white">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
      <div><p className="text-2xl font-extrabold">حَرَاك</p><p className="mt-3 max-w-xs text-sm leading-7 text-white/80">منصة سعودية لاكتشاف المسارات والفعاليات وبناء مجتمع مغامرات أكثر نشاطًا.</p></div>
      <div><p className="font-bold">اكتشف</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/80"><Link href="/events/trails">المسارات</Link><Link href="/events">الفعاليات</Link><Link href="/challenges">التحديات</Link></div></div>
      <div><p className="font-bold">عن حَرَاك</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/80"><Link href="/about">من نحن</Link><Link href="/privacy">الخصوصية</Link><Link href="/terms">الشروط والأحكام</Link></div></div>
      <div><p className="font-bold">تواصل معنا</p><div className="mt-4 space-y-3 text-sm text-white/80"><p className="flex items-center gap-2"><MapPin className="h-4 w-4" />الرياض، المملكة العربية السعودية</p><p className="flex items-center gap-2"><Mail className="h-4 w-4" />hello@hrak.sa</p><p className="flex items-center gap-2"><Instagram className="h-4 w-4" />@hrak.sa</p></div></div>
    </div>
    <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/70">© 2026 حَرَاك. جميع الحقوق محفوظة. صورة الغلاف: روح السعودية.</div>
  </footer>;
}
