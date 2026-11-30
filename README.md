# حَرَاك

منصة سعودية لاكتشاف المسارات والفعاليات الرياضية، حجز المشاركة، تسجيل الأنشطة، وإكمال التحديات وجمع النقاط.

## التقنية

- Next.js 15 وReact 19
- TypeScript وTailwind CSS 4
- Supabase للمصادقة وقاعدة البيانات وسياسات RLS
- OpenStreetMap لخرائط المسارات

## التشغيل المحلي

```bash
npm ci
cp .env.example .env.local
npm run dev
```

أضف قيم `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` إلى `.env.local`، ثم طبّق ملفات `supabase/migrations` بالترتيب.

## التحقق

```bash
npm run typecheck
npm run build
```

## الصفحات الأساسية

- `/` الرئيسية والاكتشاف
- `/trails` دليل المسارات السعودية
- `/events` الفعاليات والحجز
- `/events/manage` إدارة الحضور للمنظّم
- `/log-activity` تسجيل النشاط
- `/challenges` التحديات والنقاط
