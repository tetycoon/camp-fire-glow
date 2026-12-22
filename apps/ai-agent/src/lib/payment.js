// Razorpay Checkout. The server creates the order and confirms the payment;
// see functions/api/. Their script loads only when someone starts to pay.
import { site } from '../site.config.js';

const CHECKOUT = 'https://checkout.razorpay.com/v1/checkout.js';

async function post(path, body) {
  const res = await fetch(`${site.paymentApi}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error), { errors: data.errors });
  return data;
}

let loading;
const loadCheckout = () => (loading ??= new Promise((done, fail) => {
  const s = document.createElement('script');
  s.src = CHECKOUT; s.onload = done;
  s.onerror = () => { loading = undefined; s.remove(); fail(new Error('Razorpay did not load')); };
  document.head.append(s);
}));

// Resolves with Razorpay's response, or null if the person closes the window.
export async function pay({ plan, ...person }) {
  const order = await post('create-order', { plan, ...person });
  await loadCheckout();
  return new Promise((done) => {
    new window.Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: site.legalName,
      description: order.plan_name,
      prefill: { name: person.name, email: person.email, contact: `+91${person.mobile}` },
      theme: { color: '#1976d2' },
      handler: done,
      modal: { confirm_close: true, ondismiss: () => done(null) },
    }).open();
  });
}

export const verify = (response) => post('verify-payment', response);
