# دليل الأمان — Horizon (بالمصري البسيط)

> ملحوظة مهمة: ملفات الـSQL والـ.md دي **ماتترفعش على الموقع**. بتتشغّل في Supabase بس.

## حالة التنفيذ على مشروع FENVAR (اتعمل واتختبر فعليًا)
**اتطبّق على قاعدة FENVAR** ملف `hz-security-hardening-v2.sql` (نسخة v2.1) بعد ما اتفحصت القاعدة الحية. اللي اتغيّر عن v2 ولماذا:
- **باج في الغلاف `hz__wrap_rpc`**: كان بيفشل (`to_regprocedure` بياخد أنواع بس). اتصلّح.
- **باج `current_user`**: جوّه دوال `security definer` بتبقى دايمًا `postgres`، فالـrate-limit وقفل أعمدة البروفايل **ماكانوش هيشتغلوا أبدًا**. دلوقتي بيعتمدوا على JWT. اتختبروا فعليًا.
- **سياسات كانت بتضعّف الأمان** (Postgres بيجمّع السياسات بـOR) اتشالت/اتشدّدت: `with check (true)` على leads/marketplace (جداول ERP)، وإدراج المورد بـverified=true، وإدراج في أسئلة المنطقة بـuser_id مزوّر، وطول بلاغات.
- **Buckets**: ماعدتش بضيّق اللي شغّال (GIF والحدود الأصلية رجعت زي ما هي).
- **حذف الحساب**: Supabase بيمنع الحذف المباشر من `storage.objects`، فالواجهة (`hzDeleteAccount` في `hz-security.js`) بقت بتمسح ملفات المستخدم بالـStorage API الأول. ضفت سياسة قراءة لفولدر المستخدم في `listings` عشان ده يشتغل.
- `hz_bulk_adjust_prices` اتقرا جسمها: بتعدّل `where provider_id = auth.uid()` بس. ودوال الفلوس كلها كانت أصلًا محمية جوّاها بـ`hz_is_owner()/hz_is_admin()`؛ الغلاف طبقة إضافية.
- سجل الأخطاء بقى جدول: `select * from hz_sec_run_log;` (فيه صفر سطور حاليًا).

**نتايج الاختبار (جوّه transaction بترجع، بحسابات حقيقية، من غير تغيير بيانات):**
| الاختبار | النتيجة |
|---|---|
| مورد/عميل يقرا `contact_phone` أو `select *` من طلبات الأسعار | ❌ ممنوع (permission denied) |
| `select` بأعمدة صريحة (زي ما الكود بيعمل) | ✅ شغّال |
| View أرقام التليفونات لغير الأدمن | 0 صفوف. للمالك: بتظهر |
| `hzq_set_plan / commission / mark_commission / stats / revenue / resolve_dispute` من غير المالك | ❌ not authorized |
| الدوال دي من المالك | ✅ شغّالة |
| `hz_bulk_adjust_prices` من غير مورد / من مورد | ❌ ممنوع / ✅ شغّالة |
| عميل يغيّر `role` بتاعه | ❌ read-only |
| عميل يعدّل بروفايل حد تاني | 0 صفوف |
| حد خارج المحادثة يقرا رسائلها | 0 صفوف (المشارك بيشوف 5) |
| رفع ملف في فولدر حد تاني (listings / provider-docs) | ❌ ممنوع. في فولدره هو: ✅ |
| زائر (anon) يقرا طلبات الأسعار / الموردين / الرسائل | ❌ / 0 / 0 |
| مورد يسجّل نفسه `verified=true` (إدراج أو تعديل) | ❌ مرفوض / اتصفّر لـfalse |
| rate-limit (5 بلاغات/ساعة) | ✅ اتقفل بعد 5 |
| حذف حساب تجريبي | ✅ اتمسح |

**لسه مش متجرّب:** الواجهة الفعلية (اتجرّبت الـSQL بس، مش المتصفح). الـadvisors بتاعة Supabase ماتشغّلتش. جرّب من المتصفح بحسابين مرة (رسالة + طلب سعر + حذف حساب).

## أولًا: اللي اتعمل في الكود (جاهز في الملفات)
| # | البند | اللي حصل |
|---|---|---|
| 5 | XSS | فحصت كل `innerHTML` (265 مكان). النصوص اللي جاية من مستخدمين (أسماء، عناوين، رسائل، تعليقات، شكاوى) كلها كانت متهرّبة. صلّحت **روابط الصور** (ph() وصور الأدمن) بـ`hzSafeUrl`. الـCSP موجود وزوّدته (Turnstile + frame-src). |
| 4 | أسماء الملفات | كل الرفع بقى باسم عشوائي (`hzRnd`) والامتداد من النوع الفعلي، مش من اسم العميل. |
| 7 | التسجيل | خانة موافقة إجبارية (قانون 151/2020)، كلمة سر 8+، وTurnstile جاهز (بيشتغل لما تحط الـSite Key). |
| 9 | ?demo=1 | بقى شغال على جهاز التطوير بس (localhost). على الموقع الحقيقي بيتجاهل وبيمسح العلامة. |
| 3 | أرقام التليفونات | رقم طلب السعر اتقفل (العمود + View للأدمن بس). الباقي كان مقفول أصلًا في `hz-privacy.sql`. |
| 13 | الخصوصية | صفحة الخصوصية اتحدّثت (151/2020، مدة الاحتفاظ، الحقوق). زر «حذف حسابي» بقى حذف فعلي. |
| 14 | الكاش | `scripts/build.mjs` بيختم نسخة الـService Worker وروابط الملفات تلقائي. |
| 10 | الهيدرز | `_headers` (Cloudflare/Netlify) و`.htaccess` (Hostinger). |

## ثانيًا: اللي لسه مطلوب منك (بالترتيب)
> البنود 1 و2 و3 (تشغيل الـSQL وفحصه) **اتعملت**. الملف آمن لو اتشغّل تاني (idempotent). لو حاجة وقفت: `hz-security-rollback.sql`.
4. (اختياري، الـSQL اتختبر) **اختبار بحسابين عاديين من المتصفح** (أ و ب):
   1. أ يبعت رسالة لـب. ب يشوفها. حساب ثالث ج **ما يشوفهاش**.
   2. أ يعمل طلب سعر. مورد مش مختار يفتح الطلب: **ما يشوفش رقم التليفون**.
   3. أ يحاول يقرا `hz_profiles` بتاع ب من Console: `await sb.from('hz_profiles').select('*')` المفروض يرجّع صفّه هو بس.
   4. أ يحاول يرفع ملف في فولدر ب: لازم يفشل.
   5. أ يضغط «حذف حسابي»: الحساب يتمسح وهو يتسجّل خروج.
   6. حساب عادي ينفّذ `sb.rpc('hzq_set_plan',{p_user:'...',p_days:30})`: لازم يرجّع `not authorized`.
5. Supabase > Authentication:
   1. Providers > Email: فعّل **Confirm email**.
   2. Sign In / Up > Password: الحد الأدنى **8**، وفعّل Leaked password protection (متاحة في خطة Pro).
   3. Attack Protection: فعّل CAPTCHA واختار **Turnstile**، وحط الـSecret Key.
   4. URL Configuration: **Site URL** = دومينك الحقيقي، وفي Redirect URLs ضيف دومينك بس (امسح localhost والباقي).
6. Cloudflare > Turnstile: اعمل Site (دومينك)، وانسخ **Site Key** وحطه في `hz-security.js` في `TURNSTILE_SITEKEY`.
7. بعد ما الموقع يشتغل على Hostinger، ارفع `.htaccess` معاه. لو على Cloudflare Pages ارفع `_headers`.
8. SRI: على GitHub > Actions > **Self-host supabase-js + add SRI** > Run workflow. بيعدّل الصفحتين لوحده.
9. النسخ الاحتياطي: GitHub > Settings > Secrets > Actions، ضيف: `SUPABASE_DB_URL` (Settings > Database > Connection string)، `SUPABASE_URL`، `SUPABASE_SERVICE_ROLE_KEY`، `BACKUP_PASSPHRASE` (كلمة سر طويلة احتفظ بيها في مكان آمن). **ماتبعتش المفاتيح لحد.**
10. المراقبة: Sentry > New project (Browser JS) > Loader Script، وانسخ الرابط في `SENTRY_LOADER`، وضيف `https://*.sentry.io https://js.sentry-cdn.com https://browser.sentry-cdn.com` في الـCSP (script-src و connect-src). UptimeRobot: Monitor جديد HTTP على دومينك كل 5 دقايق.

## ثالثًا: استرجاع من نسخة احتياطية (Restore)
1. نزّل `horizon-backup-encrypted` من Actions.
2. فك التشفير: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in backup-DATE.tgz.enc -out backup.tgz` ثم `tar xzf backup.tgz`.
3. اعمل مشروع Supabase جديد فاضي، وارجّع: `pg_restore --no-owner -d "DB_URL" db.dump`.
4. ارفع الملفات اللي في `storage-backup/<bucket>/` لنفس الـbuckets بنفس المسارات.
5. شغّل `hz-security-hardening-v2.sql` تاني، وعدّل الـURL والـkey في `index.html`.

## رابعًا: تنبيهات صريحة
- **التوكنز في localStorage**: Supabase JS بيخزّنهم هناك. نقلهم لـcookies HttpOnly محتاج سيرفر وسيط، فمش ممكن على موقع ستاتيك. الحماية الفعلية هنا: تهريب المدخلات + CSP + إن مفيش سكربتات من خارج.
- الـCSP لسه فيه `'unsafe-inline'` لأن التطبيق فيه سكربتات inline كتير. شيله محتاج نقل كل الـinline لملفات، وده شغل لوحده.
- رفع الفيديو بيروح لنفس bucket الصور (`listings`)، فسمحت بـmp4/webm/mov فيه. الأنظف تفصل bucket للفيديو لاحقًا.
- الدوال الأصلية (`hzq_set_plan` وغيرها) اتقرا جسمها على القاعدة الحية: كلها محمية بالمالك/الأدمن. `hz_bulk_adjust_prices` بينفّذها **المورد** وبتعدّل أسعاره هو بس (`auth.uid()`).
- **عمود جديد في `hz_quote_requests`**: القراءة دلوقتي بصلاحية أعمدة (من غير `contact_*`). أي عمود تضيفه مستقبلًا لازم تدّيله `grant select (العمود) on public.hz_quote_requests to authenticated;` وإلا `select` عليه هيفشل. ومتستخدمش `select *` على الجدول ده.
- **Auth (Confirm email / الحد الأدنى 8 / CAPTCHA / Site URL)**: بتتظبط من لوحة Supabase بس، ما اتعملتش من هنا.

## خامسًا: لو هتنقل قاعدة البيانات من Supabase (بند 15)
**هيتغيّر إيه:**
- **Auth**: الإيميلات وكلمات السر (hashed) وجلسات الدخول بتتنقل من `auth.users`. محتاج بديل (Keycloak/Auth.js/Clerk) وكل `sb.auth.*` في الكود هيتغيّر.
- **Storage**: الملفات لازم تتنقل لـS3/R2 وكل `getPublicUrl` و`storage.from` هيتغيّر، وسياسات الـbuckets مش هتجي معاك.
- **RLS**: بيشتغل في Postgres عادي، بس `auth.uid()` و`auth.role()` تخصّ Supabase. لازم تعوّضهم بـ`current_setting('app.user_id')`.
- **Realtime**: لو استخدمته، محتاج بديل (WebSocket/LISTEN-NOTIFY). التطبيق الحالي بيعمل polling كل 5-30 ثانية فمش هيتأثر كتير.
- **RPC/REST**: Supabase بيعمل REST تلقائي (PostgREST). من غيره محتاج API سيرفر.

**خطة آمنة من غير فقد بيانات:**
1. خد نسخة كاملة (الـWorkflow اليومي) وجرّب Restore على بيئة تجريب أول.
2. نقل البيانات: `pg_dump` بالـschemas (public وauth) واعمل Restore.
3. شغّل القديم والجديد معًا: اعمل تريجرات تنسخ أي كتابة جديدة للجديد (أو اعمل نافذة صيانة قصيرة).
4. قارن أعداد الصفوف لكل جدول والملفات بين الاتنين.
5. بدّل الـURL في التطبيق على نسخة تجريب، واختبر الدخول والرفع والرسائل بحسابين.
6. اعمل التحويل في وقت هادي، وسيب القديم **قراءة فقط** أسبوعين قبل الحذف.
