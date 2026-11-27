# هوية — الإعداد

## 1) Google Sheet (جدول المتابعة)
1. افتح sheets.new بحساب chakernacer1985@gmail.com.
2. Extensions ← Apps Script ← امسح الكود القديم والصق `google-sheet-Code.gs` ← Save.
3. اختر الدالة `setup` من القائمة ← Run ← وافق على الصلاحيات (تُنشئ ورقتَي «الطلبات» و«لوحة المتابعة»).
4. Deploy ← New deployment ← Web app ← Execute as: Me ← Who has access: Anyone ← انسخ الرابط.
5. في `index.html` ضع الرابط داخل `const SHEET_URL="..."`.

## 2) لوحة الإدارة (/#admin) — نفس الطلبات
الموقع يرسل كل طلب إلى مكانين في نفس الوقت: الشيت و Cloudflare D1. لوحة الإدارة تقرأ من D1.
1. Cloudflare ← D1 ← أنشئ قاعدة وشغّل `schema.sql`.
2. Pages ← مشروعك ← Settings ← Bindings ← D1 باسم `DB`.
3. Settings ← Variables ← أضف `ADMIN_TOKEN` (كلمة سر طويلة) ثم أعد النشر.
4. افتح `موقعك/#admin` وأدخل `ADMIN_TOKEN`.
