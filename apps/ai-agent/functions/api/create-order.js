// POST /api/create-order: creates a Razorpay order for the chosen plan.
// The amount comes from src/registration.js, never from the browser.
import { check, findPlan } from '../../src/registration.js';
import { configured, json, preflight, razorpay } from '../_lib.js';

export const onRequestOptions = preflight;

export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json(env, { error: 'Payment is not configured on the server.' }, 503);

  const body = await request.json().catch(() => null);
  const plan = findPlan(body?.plan);
  if (!plan) return json(env, { error: 'Unknown plan.' }, 400);
  const { values, errors, ok } = check(body);
  if (!ok) return json(env, { error: 'Check the form.', errors }, 400);

  const res = await razorpay(env, 'orders', {
    method: 'POST',
    body: JSON.stringify({
      amount: plan.price * 100, // paise
      currency: 'INR',
      receipt: `agent_${crypto.randomUUID().slice(0, 18)}`,
      // The registration itself: shown on the order in the Razorpay dashboard.
      notes: {
        event: 'AI Agents LIVE Masterclass', plan: plan.id, plan_name: plan.name,
        full_name: values.name, mobile: `+91${values.mobile}`, email: values.email,
        occupation: values.occupation,
      },
    }),
  });
  if (!res.ok) {
    console.error('Razorpay order failed', res.status, await res.text());
    return json(env, { error: 'Could not start the payment.' }, 502);
  }
  const order = await res.json();
  return json(env, {
    order_id: order.id, amount: order.amount, currency: order.currency,
    key_id: env.RAZORPAY_KEY_ID, plan_name: plan.name,
  });
}
