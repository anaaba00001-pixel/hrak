import Navbar from "~/components/layout/Navbar";
import Footer from "~/components/layout/Footer";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "سياسة الخصوصية", description: "كيف تجمع حَرَاك بيانات الحساب والحجوزات والأنشطة وتحميها، وخيارات ملفات الارتباط وحقوق المستخدم." };

export default function PrivacyPage() {
  return <><Navbar activePath="/privacy" /><main className="mx-auto min-h-[60vh] max-w-4xl px-4 py-16"><p className="text-sm font-bold text-primary">آخر تحديث: 1 ديسمبر 2026</p><h1 className="mt-2 text-4xl font-extrabold">سياسة الخصوصية</h1><div className="mt-8 space-y-7 rounded-2xl border bg-card p-6 leading-8 text-muted-foreground"><section><h2 className="text-xl font-bold text-foreground">البيانات التي نجمعها</h2><p>نجمع البريد وبيانات الحساب، والحجوزات، والحضور، والأنشطة التي يسجلها المستخدم، والنقاط اللازمة لتقديم الخدمة.</p></section><section><h2 className="text-xl font-bold text-foreground">الاستخدام والحفظ</h2><p>نستخدم البيانات لتشغيل الفعاليات والتحديات وتحسين الخدمة. تُحفظ عبر Supabase وتخضع لسياسات وصول تقصر بيانات الحساب على صاحبها والمنظّم المخوّل عند الحاجة.</p></section><section><h2 className="text-xl font-bold text-foreground">ملفات الارتباط والتحليلات</h2><p>تُستخدم ملفات ضرورية للمصادقة والأمان. التحليلات اختيارية ولا تبدأ إلا بعد الموافقة من نافذة الخصوصية.</p></section><section><h2 className="text-xl font-bold text-foreground">حقوقك</h2><p>يمكنك طلب الوصول إلى بياناتك أو تصحيحها أو حذف الحساب بالتواصل عبر hello@hrak.sa. لا نبيع بياناتك الشخصية.</p></section></div></main><Footer /></>;
}
