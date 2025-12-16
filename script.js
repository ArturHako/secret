(() => {
  'use strict';

  const SECRET_WORD = 'խաղող';
  const form = document.getElementById('word-form');
  const input = document.getElementById('word-input');
  const statusMessage = document.getElementById('status-message');
  const attemptCounter = document.getElementById('attempt-counter');
  const particlesRoot = document.getElementById('particles');
  const appShell = document.getElementById('app');

  let attempts = 0;

  const sanitizeText = (value) => {
    const div = document.createElement('div');
    div.textContent = value;
    return div.textContent;
  };

  const resetParticles = () => {
    while (particlesRoot.firstChild) {
      particlesRoot.removeChild(particlesRoot.firstChild);
    }
  };

  const spawnParticles = (color) => {
    resetParticles();
    const count = 28;
    for (let i = 0; i < count; i += 1) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      const size = Math.random() * 12 + 6;
      const duration = Math.random() * 1.5 + 0.9;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 60 + 20}%`;
      particle.style.background = `radial-gradient(circle, ${color} 0%, rgba(255,255,255,0) 70%)`;
      particle.style.animation = `float-up ${duration}s ease-out forwards`;
      particlesRoot.appendChild(particle);
    }
  };

  const addWave = (isSuccess) => {
    const wave = document.createElement('div');
    wave.className = isSuccess ? 'success-wave' : 'failure-ripple';
    appShell.appendChild(wave);
    setTimeout(() => wave.remove(), 1200);
  };

  const updateAttempts = () => {
    attemptCounter.textContent = attempts > 0 ? `Attempts: ${attempts}` : '';
  };

  const setState = (state, message) => {
    document.body.classList.remove('state-neutral', 'state-success', 'state-failure');
    document.body.classList.add(state);
    statusMessage.textContent = message;
    statusMessage.style.transform = 'scale(1.02)';
    statusMessage.style.opacity = '1';
    setTimeout(() => {
      statusMessage.style.transform = 'scale(1)';
    }, 250);
  };

  const handleSuccess = () => {
    setState('state-success', 'Correct! 🍇 You found the word.');
    spawnParticles('#d2fff0');
    addWave(true);
  };

  const handleFailure = () => {
    setState('state-failure', 'Wrong word. Try again.');
    spawnParticles('rgba(255,220,230,0.9)');
    addWave(false);
    appShell.classList.remove('shake');
    void appShell.offsetWidth; // force reflow for restart
    appShell.classList.add('shake');
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = sanitizeText(input.value.trim());
    attempts += 1;
    updateAttempts();

    const isCorrect = value === SECRET_WORD;
    if (isCorrect) {
      handleSuccess();
    } else {
      handleFailure();
    }
    input.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      input.value = '';
      setState('state-neutral', 'Waiting for your guess…');
      resetParticles();
    }
  });

  // Animated placeholder cycling hints
  const placeholders = [
    'Type the secret word…',
    'Գրի՛ր գաղտնի բառը…',
    'One shot to turn the page green!'
  ];
  let placeholderIndex = 0;
  setInterval(() => {
    placeholderIndex = (placeholderIndex + 1) % placeholders.length;
    input.setAttribute('placeholder', placeholders[placeholderIndex]);
  }, 3500);

  updateAttempts();
})();
