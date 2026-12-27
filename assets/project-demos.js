(() => {
  const language = document.documentElement.lang;
  const local = (en, ar) => language === 'ar' ? ar : en;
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
    const pending = status.textContent;
    quiz.querySelector('.actions').hidden = false;
    quiz.querySelectorAll('[data-score]').forEach(button => button.addEventListener('click', () => {
      const score = button.dataset.score;
      status.textContent = score === 'reset' ? pending : score === '1'
        ? local('2 of 2 points · 100% final · Both answers graded', 'نقطتان من نقطتين، النتيجة النهائية 100٪، اكتمل التصحيح')
        : local('1 of 2 points · 50% final · Both answers graded', 'نقطة من نقطتين، النتيجة النهائية 50٪، اكتمل التصحيح');
    }));
  }
})();
