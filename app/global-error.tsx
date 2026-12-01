"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) { return <html lang="ar" dir="rtl"><body className="flex min-h-screen items-center justify-center bg-[#f8f5ef] p-6 text-center"><main><h1 className="text-3xl font-extrabold text-[#17362d]">حدث خطأ غير متوقع</h1><p className="mt-3 text-slate-600">سُجّل الخطأ ويمكنك المحاولة مرة أخرى.</p><button onClick={reset} className="mt-6 rounded-xl bg-[#17362d] px-5 py-3 font-bold text-white">إعادة المحاولة</button></main></body></html>; }
