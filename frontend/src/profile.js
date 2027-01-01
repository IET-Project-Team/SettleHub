export const fieldInfo = {
  name: ['name', 'full name'],
  cityId: ['city', 'city'],
  userType: ['type', 'profile type'],
  preferredArea: ['area', 'preferred area'],
  budget: ['bmin', 'monthly budget'],
  budgetMin: ['bmin', 'minimum budget'],
  budgetMax: ['bmax', 'maximum budget'],
  occupation: ['occ', 'occupation or course'],
  phone: ['phone', 'phone number'],
  bio: ['bio', 'short bio'],
};

export function formFrom(profile) {
  const fields = ['name', 'phone', 'cityId', 'userType', 'occupation', 'preferredArea', 'budgetMin', 'budgetMax', 'bio'];
  return Object.fromEntries(fields.map(key => [key, String(profile[key] ?? '')]));
}

export function validate(form, cities) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Enter your full name.';
  if (form.phone.trim() && !/^[+]?(?:[ ()-]*[0-9]){7,15}[ ()-]*$/.test(form.phone.trim())) {
    errors.phone = 'Use 7 to 15 digits with an optional leading +.';
  }
  if (!cities.some(c => String(c.id) === form.cityId)) errors.cityId = 'Choose an available city.';
  for (const field of ['budgetMin', 'budgetMax']) {
    const value = form[field];
    if (value !== '' && (!/^\d+$/.test(value) || Number(value) > 2147483647)) {
      errors[field] = 'Enter whole rupees from 0 to 2,147,483,647.';
    }
  }
  if (!errors.budgetMin && !errors.budgetMax && form.budgetMin && form.budgetMax &&
      Number(form.budgetMin) > Number(form.budgetMax)) {
    errors.budgetMax = 'Maximum budget must be at least the minimum.';
  }
  return errors;
}

export function payloadFor(form) {
  const amount = value => value === '' ? null : Number(value);
  return { ...form, phone: form.phone.trim(), cityId: Number(form.cityId),
    budgetMin: amount(form.budgetMin), budgetMax: amount(form.budgetMax) };
}

const rupees = value => '₹' + value.toLocaleString('en-IN');

export function budgetLabel({ budgetMin: min, budgetMax: max }) {
  if (min == null && max == null) return 'Not set';
  if (min == null) return 'Up to ' + rupees(max);
  if (max == null) return 'From ' + rupees(min);
  return min === max ? rupees(min) : rupees(min) + ' – ' + rupees(max);
}
