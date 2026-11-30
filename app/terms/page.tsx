import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";

export default function TermsPage() {
  return <><Navbar activePath="/terms" /><main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-16"><p className="text-sm font-bold text-primary">حَرَاك</p><h1 className="mt-2 text-4xl font-extrabold">الشروط والأحكام</h1><div className="mt-8 space-y-5 rounded-2xl border bg-card p-6 leading-8 text-muted-foreground"><p>حَرَاك منصة لاكتشاف المسارات وتنظيم المشاركة في الفعاليات، ولا يغني محتواها عن التحقق من حالة الطقس وتعليمات السلامة والجهات المحلية.</p><p>يلتزم المستخدم بتقديم معلومات صحيحة واحترام المنظمين والمشاركين والبيئة الطبيعية، ويتحمل مسؤولية تقدير ملاءمة النشاط لقدراته.</p><p>قد تتغير مواعيد الفعاليات أو تُلغى لأسباب تتعلق بالسلامة أو التنظيم، وسيظهر ذلك في صفحة الفعالية.</p></div></main><Footer /></>;
}
