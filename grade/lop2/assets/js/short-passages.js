(() => {
  const section = document.querySelector('.g2-reading');
  if (!section) return;
  const audio = section.querySelector('audio');
  const feedback = section.querySelector('.g2-reading-feedback');
  const answers = section.querySelectorAll('[data-reading-answer]');
  let mistakes = 0;
  let finished = false;
  const effects = window.DanhLearningEffects;
  answers.forEach(button => button.addEventListener('click', () => {
    if (finished) return;
    feedback.classList.add('is-result');
    if (button.dataset.readingAnswer === 'correct') {
      finished = true;
      feedback.textContent = mistakes ? 'Giỏi lắm! Em đã tự sửa đúng.' : 'Đúng rồi!';
      audio.pause();
      effects?.feedback(mistakes ? 'corrected' : 'good', button);
    } else {
      mistakes++;
      feedback.textContent = 'Chưa đúng rồi, em hãy đọc lại và thử lần nữa nhé!';
      effects?.feedback('bad', button);
    }
  }));
  section.querySelector('[data-reading-hint]').addEventListener('click', event => {
    if (!finished) {
      feedback.classList.remove('is-result');
      feedback.textContent = section.querySelector('[data-hint]').dataset.hint;
      effects?.feedback('help', event.currentTarget);
    }
  });
  section.querySelector('[data-reading-reset]').addEventListener('click', event => {
    effects?.feedback('tap', event.currentTarget);
    mistakes = 0; finished = false; feedback.textContent = ''; feedback.classList.remove('is-result'); audio.pause(); audio.currentTime = 0;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });
  window.addEventListener('pagehide', () => audio.pause());
})();
