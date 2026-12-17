// Registration card in the hero: details, plan, then Razorpay.
import { register } from '../content.js';
import { check, findPlan, occupations, plans } from '../registration.js';
import { trackInitiateCheckout, trackLead, trackVerifiedPurchase } from '../lib/metaPixel.js';
import { each, icon } from './html.js';

const field = ({ name, label, type, placeholder, ...attrs }) => {
  if (type === 'select') {
    return `
  <div class="field">
    <label for="reg-${name}">${label}</label>
    <select id="reg-${name}" name="${name}" required aria-describedby="reg-${name}-error">
      <option value="">${placeholder || 'Select an option'}</option>
      ${each(occupations, (o) => `<option value="${o}">${o}</option>`)}
    </select>
    <p class="field-error" id="reg-${name}-error" hidden></p>
  </div>`;
  }
  return `
  <div class="field">
    <label for="reg-${name}">${label}</label>
    <input id="reg-${name}" name="${name}" type="${type}" ${placeholder ? `placeholder="${placeholder}" ` : ''}required aria-describedby="reg-${name}-error" ${each(Object.entries(attrs), ([k, v]) => `${k}="${v}" `)}/>
    <p class="field-error" id="reg-${name}-error" hidden></p>
  </div>`;
};

export const view = () => {
  const nameField = register.fields.find((f) => f.name === 'name');
  const mobileField = register.fields.find((f) => f.name === 'mobile');
  const emailField = register.fields.find((f) => f.name === 'email');
  const occField = register.fields.find((f) => f.name === 'occupation');
  return `
<div class="register" id="register" data-fade data-register>
  <form method="post" data-register-form aria-labelledby="register-title">
    <div class="reg-head">
      <h2 id="register-title">${register.title}</h2>
      <span class="reg-live-pill"><i></i>LIVE ONLINE</span>
    </div>
    <fieldset class="plans" data-lock>
      <legend class="sr">${register.planLegend}</legend>
      ${each(plans, (p, i) => `
      <label class="plan">
        <input type="radio" name="plan" value="${p.id}"${i === 0 ? ' checked' : ''} />
        <span class="plan-text"><b>${p.name}</b><small>${p.includes}</small></span>
        <strong>₹${p.price}</strong>
      </label>`)}
    </fieldset>
    <fieldset class="fields" data-lock>
      <legend class="sr">${register.fieldsLegend}</legend>
      ${field(nameField)}
      <div class="fields-pair">
        ${field(mobileField)}
        ${field(occField)}
      </div>
      ${field(emailField)}
    </fieldset>
    <button class="btn btn-solid reg-submit" type="submit" data-pay><span>${register.submit}</span>${icon.arrow}</button>
    <p class="register-note" role="status" data-note>${register.note}</p>
  </form>
  <div class="registered" tabindex="-1" data-registered hidden>
    ${icon.check}
    <h2>${register.doneTitle}</h2>
    <p data-registered-text></p>
    <p class="registered-next">${register.doneNote}</p>
    <small data-registered-id></small>
  </div>
</div>`;
};

export function mount(root) {
  const q = (s) => root.querySelector(`[data-${s}]`);
  const form = q('register-form'), note = q('note'), submit = q('pay'), label = submit.querySelector('span');
  let busy = false;
  let unconfirmed = null; // paid, but not yet confirmed by the server: never charge twice

  form.noValidate = true; // our messages replace the browser's bubbles
  const read = () => Object.fromEntries(new FormData(form));

  const showPlan = () => {
    const plan = findPlan(form.elements.plan.value) || plans[0];
    if (!busy && !unconfirmed) {
      label.textContent = `REGISTER NOW - ₹${plan.price}`;
    }
  };
  const say = (text, bad = false) => { note.textContent = text; note.classList.toggle('is-bad', bad); };
  const showError = (name, text = '') => {
    const p = root.querySelector(`#reg-${name}-error`);
    p.textContent = text; p.hidden = !text;
    form.elements[name].setAttribute('aria-invalid', Boolean(text));
  };
  const showErrors = (errors) => {
    for (const f of register.fields) showError(f.name, errors[f.name]);
    const first = register.fields.find((f) => errors[f.name]);
    if (first) form.elements[first.name].focus();
  };
  const setBusy = (text) => {
    busy = Boolean(text);
    submit.setAttribute('aria-disabled', busy);
    label.textContent = text || (unconfirmed ? register.retryVerify : register.submit);
    root.querySelectorAll('[data-lock]').forEach((f) => { f.disabled = busy || Boolean(unconfirmed); });
  };

  async function confirm() {
    setBusy(register.verifying);
    try {
      const { verify } = await import('../lib/payment.js');
      const paid = await verify(unconfirmed);
      trackVerifiedPurchase({ paymentId: paid.payment_id, amount: paid.amount });
      form.hidden = true;
      q('registered').hidden = false;
      q('registered-text').textContent = `${paid.plan_name}, ₹${paid.amount} paid.`;
      q('registered-id').textContent = `Payment ID: ${paid.payment_id}`;
      q('registered').focus();
    } catch (error) {
      console.error(error);
      say(`${register.unconfirmed} Payment ID: ${unconfirmed.razorpay_payment_id}`, true);
      setBusy('');
    }
  }

  let leadTracked = false;
  async function start() {
    const data = read(), { values, errors, ok } = check(data);
    showErrors(errors);
    if (!ok) return;
    if (!leadTracked) {
      leadTracked = true;
      trackLead(`lead_${Date.now()}`);
    }
    setBusy(register.opening); say(register.note);
    let problems;
    try {
      trackInitiateCheckout(`chk_${Date.now()}`);
      const { pay } = await import('../lib/payment.js');
      unconfirmed = await pay({ plan: data.plan, ...values });
      if (unconfirmed) { await confirm(); return; }
      say(register.dismissed);
    } catch (error) {
      console.error(error);
      problems = error.errors;
      if (!problems) say(register.unavailable, true);
    }
    setBusy('');
    if (problems) showErrors(problems);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (busy) return;
    if (unconfirmed) confirm(); else start();
  });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'plan') showPlan();
    if (e.target.getAttribute('aria-invalid') === 'true') showError(e.target.name);
  });
  form.addEventListener('input', (e) => {
    if (e.target.getAttribute('aria-invalid') === 'true') showError(e.target.name);
  });
  // Check a field once it is left, but do not complain about untouched ones.
  form.addEventListener('focusout', ({ target: { name, value } }) => {
    if (!busy && value && register.fields.some((f) => f.name === name)) showError(name, check(read()).errors[name]);
  });
  showPlan(); // the browser may have restored an earlier choice
}
