// Plans and form rules, shared by the page and the payment functions, so the
// price shown is always the price charged. No DOM or server APIs in here.
export const plans = [
  { id: 'live', price: 99, name: 'AI Agents LIVE Masterclass', includes: '3-Hour Online LIVE Session • Date To Be Announced' },
  { id: 'resources', price: 499, name: 'Live + PDF Material of Session', includes: '3-Hour LIVE Session + PDF Material & Prompts' },
];
export const findPlan = (id) => plans.find((p) => p.id === id);

export const occupations = [
  'Student',
  'Working Professional',
  'Business Owner',
  'Freelancer',
  'Entrepreneur',
  'Other',
];

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// 98765 43210, +91 98765-43210 and 09876543210 all become 9876543210.
const mobileDigits = (v) => {
  const d = String(v ?? '').replace(/\D/g, '').replace(/^0+/, '');
  return d.length === 12 && d.startsWith('91') ? d.slice(2) : d;
};

export function check(input) {
  const values = {
    name: clean(input.name, 80),
    mobile: mobileDigits(input.mobile),
    email: clean(input.email, 120).toLowerCase(),
    occupation: clean(input.occupation, 40),
  };
  const errors = {};
  if (values.name.length < 2 || !/^[\p{L}\p{M} .'’-]+$/u.test(values.name)) errors.name = 'Enter your full name.';
  if (!/^[6-9]\d{9}$/.test(values.mobile)) errors.mobile = 'Enter a valid 10-digit mobile number.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'Enter a valid email address.';
  if (!occupations.includes(values.occupation)) errors.occupation = 'Select your profession.';
  return { values, errors, ok: !Object.keys(errors).length };
}
