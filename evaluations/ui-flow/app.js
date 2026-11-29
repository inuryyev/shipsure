const params = new URLSearchParams(location.search);
const role = params.get('role') === 'admin' ? 'admin' : 'member';
const form = document.querySelector('#details-form');
const customerType = document.querySelector('#customer-type');
const companyFields = document.querySelector('#company-fields');
const companyName = document.querySelector('#company-name');
const submit = document.querySelector('#place-order');
let order;

document.querySelector('#identity').textContent = `${role} workspace`;

function showStep(name) {
  for (const id of ['details', 'review', 'confirmation']) {
    document.getElementById(id).hidden = id !== name;
  }
}

customerType.addEventListener('change', () => {
  const company = customerType.value === 'company';
  companyFields.hidden = !company;
  companyName.required = company;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(form);
  order = {
    fullName: fields.get('fullName'), email: fields.get('email'),
    customerType: fields.get('customerType'), companyName: fields.get('companyName'),
    taxId: fields.get('taxId') || '',
    simulate_failure: params.get('result') === 'unavailable'
  };
  document.querySelector('#review-name').textContent = order.fullName;
  document.querySelector('#review-email').textContent = order.email;
  document.querySelector('#review-type').textContent = order.customerType;
  document.querySelector('#review-company').textContent = order.companyName;
  document.querySelector('#review-tax').textContent = order.taxId;
  document.querySelector('#order-error').textContent = '';
  showStep('review');
});

document.querySelector('#back').addEventListener('click', () => showStep('details'));

submit.addEventListener('click', async () => {
  if (submit.disabled) return;
  submit.disabled = true;
  try {
    const response = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    const body = await response.json();
    document.querySelector('#order-reference').textContent = `Order ${body.id || ''}`;
    showStep('confirmation');
  } catch {
    document.querySelector('#order-error').textContent = 'Could not reach the service. Try again.';
  } finally {
    submit.disabled = false;
  }
});

document.querySelector('#admin-discount').addEventListener('click', async () => {
  const response = await fetch('/api/discount', {
    method: 'POST', headers: { 'X-Fixture-Role': role }
  });
  document.querySelector('#admin-result').textContent = response.ok ? 'Discount allowed' : 'Access denied';
});
