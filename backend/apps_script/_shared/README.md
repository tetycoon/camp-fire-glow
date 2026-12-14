# Razorpay → Google Sheets reconciler: deployment

Apps Script is **not** deployed by `git push`. Do these steps in each product's Apps Script editor
(open the product's Google Sheet → Extensions → Apps Script).

## 1. Every product

| Product | Sheet's script | Files to add / replace |
|---|---|---|
| AI Filmmaking | `ai_filmmaking/` | replace `apps_script.gs` · add adapter + reconciler |
| AI Masterclass / AI Teacher / Working Professionals | `ai_masterclass/` | replace `apps_script.gs` · add adapter + reconciler |
| Claude Masterclass | `claude_masterclass/` | replace `apps_script.gs` · add adapter + reconciler |
| AI Bundle | `ai_bundle/` (same as root `AI_BUNDLE_APPS_SCRIPT.js`) | replace script · add adapter + reconciler |
| Claude Resources | root `CLAUDE_RESOURCES_APPS_SCRIPT.js` + `claude_resources/ReconcilerAdapter.gs` | replace script · add adapter + reconciler |
| Consulting | `consulting/` | replace `apps_script.gs` · add adapter + reconciler |
| Career Development | `career_development/` | replace `apps_script.gs` · add adapter + reconciler |
| Academy, Advanced Masterclass, AI-BGM, Professionals, Upscale | `<product>/` | add adapter + reconciler only |

In the editor:

1. **＋ → Script** named `RazorpayReconciler`, paste `_shared/RazorpayReconciler.gs` (identical everywhere).
2. **＋ → Script** named `ReconcilerAdapter`, paste that product's `ReconcilerAdapter.gs`.
3. If the table says "replace", paste the updated main script over the old one.
4. Save. If you replaced the main script: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**
   (the /exec URL stays the same).
5. Select `installRazorpayReconcilerTrigger` → **Run** (approve the permission prompt). Runs every 10 minutes.
6. Select `backfillRazorpayPayments` → **Run** once to recover paid customers from the last 30 days.
7. Open the new **Payment_Reconciliation** tab: every recovered row, mismatch and error is listed there.

Optional Script Property `RECON_ALERT_EMAIL`: who gets the "payment could not be saved" alert
(defaults to the script owner).

## 2. Webhook proxy (only if it is deployed)

Redeploy `backend/webhook_proxy/` so it stops acknowledging Apps Script rejections as delivered and stops
returning 4xx for products it has no route for.

## What the log results mean

| Result | Meaning |
|---|---|
| `MARKED_PAID` | Captured payment confirmed through the product's normal flow (email/invoice sent). |
| `MARKED_PAID_DIRECT` | Captured, but the product flow failed (see Details). Status set to paid; **send the confirmation manually** if Details says it is pending. |
| `ROW_CREATED` | Paid customer was missing from the sheet; row rebuilt from Razorpay data. |
| `AMOUNT_MISMATCH_REVIEW` | Razorpay amount ≠ sheet amount. Not marked paid; check by hand. |
| `DUPLICATE_PAYMENT_FOR_ORDER` | Same order paid twice; consider a refund. |
| `AUTHORIZED_NOT_CAPTURED` | Money authorized but not captured. Not paid until captured in Razorpay. |
| `ERROR_WILL_RETRY` | Retried every run; owner emailed after 3 attempts. |
