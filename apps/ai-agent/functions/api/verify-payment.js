// POST /api/verify-payment: the page says "registered" only after this passes.
// 1. The signature is genuine. 2. Razorpay confirms the payment and its amount.
import { findPlan } from '../../src/registration.js';
import { configured, json, preflight, razorpay } from '../_lib.js';

export const onRequestOptions = preflight;

// crypto.subtle.verify compares in constant time.
async function signedBy(secret, message, hex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', key, Uint8Array.from(hex.match(/../g), (b) => parseInt(b, 16)), enc.encode(message));
}

export async function onRequestPost({ request, env }) {
  if (!configured(env)) return json(env, { error: 'Payment is not configured on the server.' }, 503);

  const body = await request.json().catch(() => null);
  const [orderId, paymentId, signature] = ['order_id', 'payment_id', 'signature'].map((k) => String(body?.[`razorpay_${k}`] ?? ''));
  if (!/^order_\w+$/.test(orderId) || !/^pay_\w+$/.test(paymentId) || !/^[a-f0-9]{64}$/.test(signature)) {
    return json(env, { error: 'Bad request.' }, 400);
  }
  if (!(await signedBy(env.RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`, signature))) {
    return json(env, { error: 'Signature mismatch.' }, 400);
  }

  const [payRes, orderRes] = await Promise.all([razorpay(env, `payments/${paymentId}`), razorpay(env, `orders/${orderId}`)]);
  if (!payRes.ok || !orderRes.ok) {
    console.error('Razorpay lookup failed', payRes.status, orderRes.status);
    return json(env, { error: 'Could not reach Razorpay.' }, 502);
  }
  const payment = await payRes.json(), order = await orderRes.json();
  const plan = findPlan(order.notes?.plan);
  const paid = plan && payment.order_id === orderId && ['captured', 'authorized'].includes(payment.status)
    && payment.currency === 'INR' && payment.amount === order.amount && order.amount === plan.price * 100;
  if (!paid) {
    console.error('Payment check failed', { orderId, status: payment.status, amount: payment.amount });
    return json(env, { error: 'Payment not complete.' }, 402);
  }
  return json(env, { verified: true, payment_id: paymentId, amount: plan.price, plan_name: plan.name });
}
