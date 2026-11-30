import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";

export default function PrivacyPage() {
  return <><Navbar activePath="/privacy" /><main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-16"><p className="text-sm font-bold text-primary">حَرَاك</p><h1 className="mt-2 text-4xl font-extrabold">سياسة الخصوصية</h1><div className="mt-8 space-y-5 rounded-2xl border bg-card p-6 leading-8 text-muted-foreground"><p>نستخدم بيانات الحساب لتقديم الحجوزات والأنشطة والنقاط، ولا نبيع بياناتك الشخصية.</p><p>تُحفظ بيانات التطبيق عبر Supabase وفق إعدادات الأمان وسياسات الوصول الخاصة بالمشروع. يمكنك طلب حذف حسابك وبياناته بالتواصل معنا.</p><p>قد تُحدّث هذه السياسة مع إضافة مزايا جديدة، وسيُعرض تاريخ التحديث بوضوح عند ذلك.</p></div></main><Footer /></>;
}
