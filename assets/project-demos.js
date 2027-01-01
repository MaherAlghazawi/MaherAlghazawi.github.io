(() => {
  const language = document.documentElement.lang;
  const local = (en, ar) => language === 'ar' ? ar : en;
  const stock = document.getElementById('stock-example');
  if (stock) {
    // Each reply is an independent outcome for the same one-item offer.
    const outcomes = {
      price: local('No order yet. Asking about the price leaves the offer open.',
        'لم يُسجّل طلب بعد. السؤال عن السعر يترك العرض بانتظار الموافقة.'),
      one: local('One cartridge confirmed. The simulated Odoo order contains one item.',
        'وافق العميل على خرطوشة واحدة. يتضمّن أمر البيع التجريبي في أودو خرطوشة واحدة.'),
      decline: local('Offer declined. No sales order is created.',
        'رفض العميل العرض. لم يُنشأ أمر بيع.')
    };
    const choices = stock.querySelectorAll('button[data-reply]');
    const result = stock.querySelector('#stock-result');
    choices.forEach(button => button.addEventListener('click', () => {
      choices.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
      result.textContent = outcomes[button.dataset.reply];
    }));
    stock.querySelector('.actions').hidden = false;
  }
  const demo = document.getElementById('dedup-demo');
  if (demo) {
    const rows = [...demo.querySelectorAll('li')];
    const start = document.getElementById('lead-next');
    const reset = document.getElementById('lead-reset');
    const status = document.getElementById('lead-result');
    let saved, runs;
    const init = () => {
      saved = new Set(['DEMO0100']);
      runs = 0;
      status.textContent = '';
      for (const row of rows) row.querySelector('span').textContent = '';
      start.textContent = local('Check four records', 'افحص السجلات الأربعة');
      reset.textContent = local('Reset', 'إعادة');
    };
    init();
    reset.addEventListener('click', init);
    start.addEventListener('click', () => {
      const known = new Set(saved);
      for (const row of rows) {
        const key = row.querySelector('code').textContent.toUpperCase().replace(/[\s-]/g, '');
        const result = row.querySelector('span');
        result.dir = document.documentElement.dir;
        if (!/^DEMO\d{4}$/.test(key)) result.textContent = local('Invalid identifier', 'معرّف غير صالح');
        else if (known.has(key)) result.textContent = local('Already saved', 'محفوظ مسبقًا');
        else if (saved.has(key)) result.textContent = local('Repeat in this batch', 'مكرّر في الدفعة');
        else {
          saved.add(key);
          result.textContent = local('Added', 'تمت الإضافة');
        }
      }
      runs++;
      if (runs <= 2) start.dispatchEvent(new Event(runs === 1 ? 'dedup-start' : 'dedup-complete'));
      status.textContent = local('Run ' + runs + ' · New records added: ', 'التشغيل ' + runs + ' · عدد السجلات الجديدة ') + (saved.size - known.size);
      start.textContent = local('Run the same batch again', 'أعد تشغيل الدفعة نفسها');
    });
    demo.querySelector('.actions').hidden = false;
  }
  const question = document.getElementById('practice-equation');
  if (question) {
    question.querySelector('.actions').hidden = false;
    question.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
      document.getElementById('equation-answer').textContent = button.dataset.choice === 'b'
        ? local('Correct. The middle terms cancel and 4 × 4 gives 16.', 'إجابة صحيحة. يختفي الحدّان الأوسطان عند الجمع وحاصل ضرب 4 في 4 هو 16.')
        : local('Try again. The factors need opposite signs and the same number.', 'حاول مرة أخرى. ابحث عن العدد نفسه بإشارتين متعاكستين.');
    }));
  }
  const quiz = document.getElementById('quiz-demo');
  if (quiz) {
    const status = document.getElementById('score-output');
    const groups = [...quiz.querySelectorAll('[role="group"]')];
    const answers = quiz.querySelectorAll('[data-score]');
    const chosen = () => [...quiz.querySelectorAll('[data-score][aria-pressed="true"]')];
    const reset = () => {
      answers.forEach(button => button.setAttribute('aria-pressed', 'false'));
      status.textContent = '';
    };
    reset();
    quiz.querySelectorAll('.actions').forEach(row => { row.hidden = false; });
    document.getElementById('quiz-reset').addEventListener('click', reset);
    answers.forEach(button => button.addEventListener('click', () => {
      // As in the bot, a saved answer is final and a repeat is not counted.
      const repeat = button.parentElement.querySelector('[aria-pressed="true"]');
      if (!repeat) button.setAttribute('aria-pressed', 'true');
      const saved = chosen();
      const score = saved.filter(answer => answer.dataset.score === '1').length;
      const percent = Math.round(score / groups.length * 100);
      const result = repeat
        ? local('This answer is already saved, so it is not counted again.', 'حُفظت إجابة هذا السؤال، ولا تُحسب مرة أخرى.')
        : button.dataset.score === '1' ? local('Correct.', 'إجابة صحيحة.') : local('Not correct.', 'إجابة خاطئة.');
      const total = saved.length === groups.length
        ? local('Final score: ', 'النتيجة النهائية: ') : local('Score so far: ', 'النتيجة حتى الآن: ');
      status.textContent = result + ' ' + total + local(score + ' of ' + groups.length + ' · ' + percent + '%', score + ' من ' + groups.length + ' · ' + percent + '٪');
    }));
  }
})();
