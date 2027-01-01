(() => {
  const box = document.querySelector('.estimate');
  if (!box) return;
  const fields = [...box.querySelectorAll('input')];
  const net = box.querySelector('#net');
  const hours = box.querySelector('#hours');
  const ar = document.documentElement.lang === 'ar';
  const locale = ar ? 'ar-SY' : 'en-US';
  const dollars = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
  const number = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
  function render() {
    const invalid = fields.find(input => !input.validity.valid);
    if (invalid) {
      net.textContent = '—';
      hours.textContent = invalid.parentElement.textContent.trim() + ' (' + invalid.min + '–' + invalid.max + ')' +
        (invalid.validity.stepMismatch ? (ar ? ' • عدد صحيح' : ' • whole numbers') : '');
      return;
    }
    const [daily, days, rate, percent, cost] = fields.map(input => input.valueAsNumber);
    const saved = daily * days * percent / 100;
    net.textContent = dollars.format(saved * rate - cost);
    hours.textContent = ar ? 'الساعات الموفّرة شهريًا • ' + number.format(saved) : number.format(saved) + ' hours saved per month';
  }
  box.addEventListener('input', render);
  box.querySelector('button').addEventListener('click', () => {
    fields.forEach(input => { input.value = input.defaultValue; });
    render();
  });
  render();
  box.hidden = false;
})();
