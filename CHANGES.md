# Site changes (not deployed yet)

Original: `Downloads\hawiya-site (12).zip`.

## v13 — 2026-12-02
1. **Shorter path to the order:** hero → **prices** → **order form**, then the gallery, how we work, why Hawiya, bag types, and the counters below the form. On a phone the form now starts about 1,800 px down instead of far below.
2. **PDF logos:** the upload accepts images or PDF (PDF up to 500 KB; a larger one is skipped and the customer sends it on WhatsApp as before). Label: "الشعار — صورة أو PDF (اختياري)" / FR "Logo — image ou PDF (facultatif)".
   - `functions/api/orders/index.js`: stores `data:application/pdf` as well as images.
   - `functions/api/orders/[id]/logo.js`: serves the PDF to the admin panel.

3. **Sectors under the hero:** added "💊 صيدليات وشبه صيدليات" and "📦 متاجر إلكترونية" first in the list (FR: Pharmacies & parapharmacies, E-commerce).

To publish: upload the whole `site` folder to the same Cloudflare Pages project (the D1 binding and ADMIN_TOKEN stay as they are).
