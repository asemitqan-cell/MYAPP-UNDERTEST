# ربط بوت تليجرام (حوالي ١٠ دقايق، مرة واحدة)

## بيشتغل إزاي
1. المورد يدوس «ربط تليجرام» في بياناته، فيفتح البوت برمز لمرة واحدة.
2. البوت يربط شات المورد بحسابه على أفق.
3. أي طلب عرض سعر جديد يتسجّل → Supabase يبلّغ الفانكشن → الفانكشن تبعت رسالة للمورد فيها: رقم الطلب، القسم، اسم المورد المطلوب منه، البنود، المدينة، الميزانية. (اسم وتليفون العميل مش بيتبعتوا، لأن التطبيق واعد العميل إنهم مخفيين لحد ما يقبل العرض.)
4. لو عميل كلّم البوت مباشرة، رسالته بتتحوّل لك إنت (لو ظبطت TG_OWNER_CHAT_ID).

## الخطوات
1. تليجرام ← @BotFather ← `/newbot` ← خد التوكن واسم البوت.
2. Supabase ← SQL Editor ← شغّل `hz_telegram.sql`.
3. Supabase ← Edge Functions ← function جديدة اسمها `hz-telegram` والصق `hz-telegram-bot.ts` ← Deploy ← **اقفل Verify JWT**.
4. Edge Functions ← Secrets: `TG_BOT_TOKEN`, `TG_WEBHOOK_SECRET` (نص عشوائي طويل), `HZ_NOTIFY_SECRET` (نص عشوائي تاني).
5. اربط تليجرام بالفانكشن (استبدل الأقواس، مرة واحدة من المتصفح):
   `https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://zxeykzxoxylfsdnaimwk.supabase.co/functions/v1/hz-telegram&secret_token=<TG_WEBHOOK_SECRET>`
6. Supabase ← Database ← Webhooks ← Create: Table `hz_quote_requests`, Event `Insert`, نوع HTTP Request POST لنفس رابط الفانكشن، وأضف Header: `x-hz-secret` = قيمة `HZ_NOTIFY_SECRET`.
7. في `hz-supplier.js` اكتب اسم البوت في `TG_BOT:''` (بدون @). لحد ما تكتبه كارت تليجرام مخفي.
8. (اختياري) ابعت `/id` للبوت، وحط الرقم في Secret باسم `TG_OWNER_CHAT_ID`.

## لما تنقل لـ Hostinger (الدومين بيتغير)
- Supabase ← Authentication ← URL Configuration: غيّر Site URL وضيف الدومين الجديد في Redirect URLs.
- فانكشن الـAI: `ALLOWED_ORIGINS` (أو DEFAULT_ORIGINS في index.ts) لازم يحتوي الدومين الجديد.
- فانكشن `fenvar-website-inquiry` (مش في الملفات دي): حدّث قايمة الأصول المسموحة فيها.
- ابقِ الدومين القديم في القوائم كام يوم لحد ما تتأكد إن تسجيل الدخول شغال.
