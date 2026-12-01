import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "شروط الخدمة", description: "شروط استخدام منصة حَرَاك، مسؤوليات المشاركين والمنظمين، والحجز والسلامة وإدارة الحساب." };

export default function TermsPage() {
  return <><Navbar activePath="/terms" /><main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-16"><p className="text-sm font-bold text-primary">آخر تحديث: 1 ديسمبر 2026</p><h1 className="mt-2 text-4xl font-extrabold">شروط الخدمة</h1><div className="mt-8 space-y-7 rounded-2xl border bg-card p-6 leading-8 text-muted-foreground"><section><h2 className="text-xl font-bold text-foreground">استخدام المنصة</h2><p>حَرَاك منصة لاكتشاف المسارات وحجز الفعاليات وتسجيل النشاط. يجب تقديم معلومات صحيحة وعدم إساءة استخدام الحساب أو محاولة تجاوز الصلاحيات.</p></section><section><h2 className="text-xl font-bold text-foreground">السلامة والمسؤولية</h2><p>المحتوى لا يغني عن التحقق من الطقس وتعليمات الجهات المحلية. يقيّم المشارك ملاءمة النشاط لصحته وقدرته ويلتزم بتوجيهات المنظّم.</p></section><section><h2 className="text-xl font-bold text-foreground">الحجز والإلغاء</h2><p>يُغلق الحجز عند بدء الفعالية، وقد تتغير المواعيد أو تُلغى الفعالية لأسباب السلامة أو التنظيم. يظهر أحدث وضع في صفحة الفعالية.</p></section><section><h2 className="text-xl font-bold text-foreground">المحتوى والسلوك</h2><p>يلتزم المستخدم باحترام المشاركين والبيئة وعدم نشر محتوى مسيء أو مزعج. يجوز تقييد الحساب المخالف لحماية المجتمع.</p></section></div></main><Footer /></>;
}
