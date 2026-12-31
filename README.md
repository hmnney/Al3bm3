# العب مع شلتك

لعبة أسئلة جماعية عربية للأصدقاء — «كل جلسة لها تحدي».

## التشغيل محلياً

```bash
npm install
cp .env.example .env.local
# ضع قيم Supabase الحقيقية داخل .env.local ولا ترفع الملف إلى Git
npm run dev
```

ثم افتح `http://localhost:3000`.

## الأمان والإدارة

لوحة الإدارة محمية بـ Supabase Auth وقائمة `admin_users` وسياسات RLS.
قبل أول نشر لهذه النسخة، اتبع خطوات الإعداد بالترتيب في
[SECURITY_SETUP.md](./SECURITY_SETUP.md) حتى لا تفقد الوصول إلى اللوحة.

لا تضع كلمات مرور أو مفاتيح حقيقية في الكود أو في ملفات الاختبار، ولا
تستخدم مفتاح Supabase `service_role` في المتصفح.

## أوامر مفيدة

```bash
npm run typecheck
npm run build
npm run lint
```
