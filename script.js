(() => {
  'use strict';

  const SECRET_WORD = 'խաղող';
  const stage = document.querySelector('.stage');
  const form = document.getElementById('word-form');
  const input = document.getElementById('word-input');
  const feedback = document.getElementById('feedback');
  const attempts = document.getElementById('attempts');
  let attemptCount = 0;

  const sanitize = (value) => value.normalize('NFC').trim();

  const updateMessage = (correct) => {
    feedback.textContent = correct ? 'Correct! 🍇 You found the word.' : 'Wrong word. Try again.';
    feedback.className = `feedback ${correct ? 'message-success' : 'message-failure'}`;
  };

  const animateRing = () => {
    const ring = document.querySelector('.ring');
    ring.classList.remove('pulse');
    void ring.offsetWidth;
    ring.classList.add('pulse');
  };

  const showCelebration = () => {
    stage.classList.add('success');
    stage.classList.remove('failure');
    feedback.setAttribute('data-state', 'success');
  };

  const showFailure = () => {
    stage.classList.add('failure');
    stage.classList.remove('success');
    feedback.setAttribute('data-state', 'failure');
  };

  const secureCompare = (value) => {
    if (value.length !== SECRET_WORD.length) return false;
    let match = true;
    for (let i = 0; i < SECRET_WORD.length; i += 1) {
      match &&= value.charCodeAt(i) === SECRET_WORD.charCodeAt(i);
    }
    return match;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const guess = sanitize(input.value);
    attemptCount += 1;
    attempts.textContent = `Attempts: ${attemptCount}`;

    const correct = secureCompare(guess);
    updateMessage(correct);
    animateRing();
    if (correct) {
      showCelebration();
    } else {
      showFailure();
    }
  };

  const lockDown = () => {
    // Disable paste-based injection and unwanted drop events
    input.addEventListener('paste', (e) => e.preventDefault());
    input.addEventListener('drop', (e) => e.preventDefault());
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dragstart', (e) => e.preventDefault());
  };

  const setup = () => {
    document.body.classList.add('loaded');
    form.addEventListener('submit', handleSubmit);
    input.addEventListener('keyup', (event) => {
      if (event.key === 'Enter') {
        form.requestSubmit();
      }
    });
    lockDown();
    input.focus({ preventScroll: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
