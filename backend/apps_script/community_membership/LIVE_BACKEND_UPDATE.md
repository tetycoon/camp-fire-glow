# Updating the live Community Membership Apps Script

This updates the pricing and EMI logic in the live Google Apps Script **without replacing the whole script**. The live script has production code that isn't in the repo (for example Razorpay order ids and the WhatsApp group link), so only the sections below change.

Code to paste: `live_backend_patch.gs` (in this folder). Full reference version: `apps_script.gs`.

Prices after the update:

| Plan | Full payment | EMI |
|---|---|---|
| Silver | ₹40,000 | ₹3,666.67 × 12 = ₹44,000 |
| Silver + AIANTONY | ₹20,000 | ₹2,000 × 12 = ₹24,000 |
| Gold | ₹80,000 | ₹7,000 × 12 = ₹84,000, or ₹3,666.67 × 24 = ₹88,000 |
| Gold + AIANTONY | ₹40,000 | ₹3,700 × 12 = ₹44,400, or ₹2,000 × 24 = ₹48,000 |

With EMI, Razorpay charges the **first instalment** now. The sheet records the plan, the monthly amount and the total.

---

## 0. Back up

1. Open the Google Sheet that holds the **Registrations** tab, then **Extensions → Apps Script**.
2. Select all the code in the script file (Ctrl+A), copy it, and save it in a text file on your computer. If anything goes wrong, paste it back and save.

## 1. Constants: `PLANS`, `COUPONS`, `REG_HEADERS`

Use Ctrl+F in the editor to find each one. Replace the whole declaration, from `const PLANS = {` down to its closing `};`, with **SECTION 1** of the patch. Do the same for `COUPONS` and `REG_HEADERS`.

If the live `REG_HEADERS` has extra columns that aren't in the patch, keep them, and tell me before going on: the four new columns have to come after them.

## 2. Pricing helpers

For each function in **SECTION 2** (`normalizeCoupon`, `has`, `couponPriceFor`, `couponPrices`, `resolvePricing`, `resolvePayment`):

- if the live script has a function with that name, replace it with the patch version;
- if it doesn't, paste the patch version near the other helpers.

If the live script has no `UserError`, also add the one-line `UserError` function shown in the patch.

## 3. Add `quote` and `cmSelfTest`

Paste both functions from **SECTION 3** anywhere in the file. `quote` is a read-only price check; it writes nothing and creates no Razorpay order. It lets us test the live prices safely.

In `doPost`, find the list of actions (`case "validateCoupon": …`) and add:

```js
case "quote": return json(quote(body));
```

If the live `doPost` uses `if (action === …)` instead of `switch`, add the same thing in that style. Use whatever the live code calls to return JSON (`json(...)`, or `ContentService...`).

## 4. `validateCoupon`

Replace it with **SECTION 4**. If the live version returns extra fields (for example `coupon`), keep them next to the new ones. The page needs `valid`, `prices` and `emiTotals`.

## 5. `sheet()`

Replace it with **SECTION 5**. It adds the four new column headers (**Payment Mode, EMI Months, EMI Monthly, Total Commitment**) to the existing Registrations sheet, after the current columns.

## 6. `createOrder`: the amount Razorpay charges

Don't replace this function. Make these edits inside it:

**a.** Right after the line that works out the price (the `resolvePricing(...)` call), add:

```js
const pay = resolvePayment(pricing, body);
```

**b.** Where it creates the **Razorpay order** (a `UrlFetchApp.fetch` to `https://api.razorpay.com/v1/orders`), set the amount to:

```js
amount: Math.round(pay.amount * 100),
```

Keep `Math.round`: ₹3,666.67 must become 366667 paise, and Razorpay rejects decimals. If the order `notes` object exists, add `payment_mode: pay.mode, emi_months: String(pay.months || "")`.

**c.** In the `appendRow([...])` for the Registrations sheet:
- in the **Amount Payable** position, replace `pricing.payable` with `pay.amount`;
- in the **Notes** position, put `cell(pay.note)` (or `pay.note` if there's no `cell` helper);
- after the last value, add these four values:

```js
pay.mode, pay.months || "", pay.monthly || "", pay.total
```

**d.** In the object it returns, set or add:

```js
amount: pay.amount,
total: pay.total,
fullPrice: pricing.payable,
paymentMode: pay.mode,
emiMonths: pay.months,
emiMonthly: pay.monthly,
```

Keep everything else it returns (`orderId`, `keyId`, `whatsappGroupUrl` and so on).

**e. Duplicate registrations.** First paste **SECTION 6** of the patch (`DUPLICATE_MESSAGE` and `isAlreadyRegistered`) anywhere in the file. Then, in `createOrder`, **before** the Razorpay order is created and before `appendRow`, add:

```js
if (isAlreadyRegistered(phone, email, pricing.planName)) return { success: false, duplicate: true, message: DUPLICATE_MESSAGE };
```

`phone` and `email` are the cleaned-up values `createOrder` already works out (the stored forms, for example `+919876543210` and the email in lower case). If the live code names them differently, use its names. Only a **PAID** row blocks a new registration, so someone whose payment failed can try again. `isAlreadyRegistered` uses `spreadsheet()`, `SHEET_REG` and `COL`. If the live script names these differently, change them to match, or tell me.

## 7. `verifyPayment`: check only

Don't change it. Check that it compares the Razorpay payment with the **stored Amount Payable** (or the Razorpay order's amount), **not** with a freshly worked-out full price. If you see `pricing.payable` or `resolvePricing(` inside `verifyPayment`, stop and send me that function: EMI payments would be marked as a mismatch.

## 8. Test inside the editor

1. Click **Save** (the disk icon).
2. In the function list at the top, choose **`cmSelfTest`** and click **Run**.
3. In the execution log you should see 10 `OK` lines and **"All 10 pricing checks passed."** If it says WRONG or shows an error, don't deploy; send me the log.

## 9. Deploy a new version (the URL stays the same)

1. **Deploy → Manage deployments**.
2. Select the **existing** web-app deployment, then click the **pencil (Edit)** icon.
3. Under **Version**, choose **New version**, then click **Deploy**.
4. Check that the web-app URL shown is still the same one the page uses (it starts with `https://script.google.com/macros/s/AKfycbwv2poRtlK6eIfDcTHF1`).

Don't use **Deploy → New deployment**: that creates a **new URL**, and the page would keep calling the old one.

## 10. Tell Claude

Say "Apps Script redeployed". I'll then:
1. run the read-only live check (coupon plus all 10 price options through `quote`);
2. run one real order per payment type, if you approve. This creates unpaid Razorpay orders and "INITIATED" test rows named "TEST – delete me".
3. push the website only if everything matches.
