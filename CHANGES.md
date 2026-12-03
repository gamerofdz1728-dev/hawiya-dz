# Site changes (not deployed yet)

Original: `Downloads\hawiya-site (12).zip`.

## v13 — 2026-12-02
1. **Shorter path to the order:** hero → **prices** → **order form**, then the gallery, how we work, why Hawiya, bag types, and the counters below the form. On a phone the form now starts about 1,800 px down instead of far below.
2. **PDF logos:** the upload accepts images or PDF (PDF up to 500 KB; a larger one is skipped and the customer sends it on WhatsApp as before). Label: "الشعار — صورة أو PDF (اختياري)" / FR "Logo — image ou PDF (facultatif)".
   - `functions/api/orders/index.js`: stores `data:application/pdf` as well as images.
   - `functions/api/orders/[id]/logo.js`: serves the PDF to the admin panel.

3. **Sectors under the hero:** added "💊 صيدليات وشبه صيدليات" and "📦 متاجر إلكترونية" first in the list (FR: Pharmacies & parapharmacies, E-commerce).

To publish: upload the whole `site` folder to the same Cloudflare Pages project (the D1 binding and ADMIN_TOKEN stay as they are).

## v14 — 2026-12-03
1. **One product only:** plastic shopping bags (كيس بلاستيك بمقبض). Kraft and delivery bags are removed from the form, the price list note, the gallery (kraft photo), and the bag-types section (now: the bag, 4 sizes, 3 bag colours). Hero text now says «أكياس تسوق بلاستيكية». Sizes in the form: 20x30, 30x40, 40x50, 50x60 cm; minimum 100 pieces.
2. **Price shown while ordering:** the summary under the form shows سعر القطعة, سعر الأكياس, سعر التوصيل and المجموع الكلي, and updates on every change (before, it was computed once and never updated).
   - Delivery by quantity: 100–199 = 800 دج, 200–499 = 600 دج, 500+ = free (`DT=` in `index.html`). The summary nudges: «زيد X قطعة والتوصيل يولّي 600 دج / مجاني». The price table shows the fee per row.
3. **New order flow:** button «✅ تأكيد الطلب» → loading screen → «مبروك! تم استلام طلبيتك» with the order number and the price summary → then an optional WhatsApp button. WhatsApp no longer opens by itself. If sending fails: error screen with retry and a WhatsApp fallback.
4. **Google Sheet + admin:** each order now carries unit, sub, deliv, total and ref (HW-xxxxxx).
   - `google-sheet-Code.gs`: 3 new columns (سعر القطعة، سعر الأكياس، سعر التوصيل) before «المجموع الكلي»; the dashboard gets «مجموع المبالغ». An existing sheet is upgraded automatically on the next order (no data lost), or run `upgradePrices` once.
   - Admin page: new columns سعر الأكياس / التوصيل / المجموع, and a «مجموع المبالغ» counter.
   - To apply the sheet code: Apps Script → paste the new code → Save → Deploy → Manage deployments → edit → Version: New version → Deploy (same URL).
