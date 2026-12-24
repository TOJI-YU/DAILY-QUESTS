DAILY QUESTS - التعديل المطلوب فقط

- تم الحفاظ على HTML/CSS وتصميم الصفحة الأصلية.
- تمت إضافة صفحة login.html لإنشاء حساب بالاسم والبريد وكلمة المرور وتسجيل الدخول.
- تمت إضافة حفظ حالة التطبيق الأصلية (المهام والتقدم وXP والأيام) في Supabase لكل مستخدم.
- تمت إضافة زر تسجيل الخروج.
- لم نضف نظام مهام أو تقدم جديدًا.

التشغيل:
1) شغّل supabase.sql مرة واحدة في Supabase SQL Editor.
2) ضع Project URL وPublishable key في supabase-config.js.
3) ارفع كل الملفات إلى جذر مستودع DAILY-QUESTS على GitHub Pages.
4) افتح https://toji-yu.github.io/DAILY-QUESTS/login.html

Supabase:
- Authentication > Sign In / Providers > Email: فعّل Email.
- Authentication > URL Configuration:
  Site URL: https://toji-yu.github.io/DAILY-QUESTS/
  Redirect URL: https://toji-yu.github.io/DAILY-QUESTS/**
- لا تستخدم Secret key أو service_role في ملفات المتصفح.
