(() => {
  'use strict';

  const SECRET_HASH = '712ea8f50208e6a67d3ab685c46d80076efedf6069e7c9662612f5d3d4937dc8';
  const form = document.getElementById('word-form');
  const input = document.getElementById('word-input');
  const statusMessage = document.getElementById('status-message');
  const attemptCounter = document.getElementById('attempt-counter');
  const globalCounter = document.getElementById('global-counter');
  const particlesRoot = document.getElementById('particles');
  const appShell = document.getElementById('app');

  const COUNTER_NAMESPACE = 'secret-word-hunt';
  const COUNTER_KEY = 'global-attempts';
  const GLOBAL_COUNTER_ENDPOINT = `https://api.countapi.xyz`;

  let attempts = 0;
  let resetTimeoutId = null;

  const hashText = async (value) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('');
  };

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
    attemptCounter.textContent = attempts > 0 ? `Փորձեր՝ ${attempts}` : '';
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

  const renderGlobalAttempts = (value) => {
    globalCounter.textContent = typeof value === 'number' && Number.isFinite(value)
      ? value.toLocaleString('en-US')
      : '—';
    globalCounter.closest('.global-counter').setAttribute('aria-busy', 'false');
  };

  const cacheGlobalValue = (value) => {
    if (typeof value === 'number' && Number.isFinite(value)) {
      localStorage.setItem('globalAttempts', String(value));
    }
  };

  const getCachedGlobalValue = () => {
    const cached = localStorage.getItem('globalAttempts');
    const parsed = Number.parseInt(cached, 10);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const fetchGlobalAttempts = async () => {
    try {
      const response = await fetch(`${GLOBAL_COUNTER_ENDPOINT}/get/${COUNTER_NAMESPACE}/${COUNTER_KEY}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch counter');
      }
      const data = await response.json();
      cacheGlobalValue(data.value);
      renderGlobalAttempts(data.value);
    } catch (error) {
      console.error('Unable to load global attempts', error);
      const cachedValue = getCachedGlobalValue();
      if (cachedValue !== null) {
        renderGlobalAttempts(cachedValue);
      }
    }
  };

  const incrementGlobalAttempts = async () => {
    try {
      const response = await fetch(`${GLOBAL_COUNTER_ENDPOINT}/hit/${COUNTER_NAMESPACE}/${COUNTER_KEY}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to increment counter');
      }
      const data = await response.json();
      cacheGlobalValue(data.value);
      renderGlobalAttempts(data.value);
    } catch (error) {
      console.error('Unable to increment global attempts', error);
    }
  };

  const handleSuccess = () => {
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId);
      resetTimeoutId = null;
    }
    setState('state-success', 'Ճիշտ է! Գաղտնի բառը գտնված է։');
    spawnParticles('#d2fff0');
    addWave(true);
  };

  const handleFailure = () => {
    setState('state-failure', 'Սխալ բառ է։ Փորձիր նորից։');
    spawnParticles('rgba(255,220,230,0.9)');
    addWave(false);
    appShell.classList.remove('shake');
    void appShell.offsetWidth; // force reflow for restart
    appShell.classList.add('shake');
    if (resetTimeoutId) {
      clearTimeout(resetTimeoutId);
    }
    resetTimeoutId = setTimeout(() => {
      setState('state-neutral', 'Սպասում եմ քո ՀԱՂԹԱՆԱԿԻՆ');
      resetParticles();
      resetTimeoutId = null;
    }, 2500);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = sanitizeText(input.value.trim());
    attempts += 1;
    updateAttempts();
    incrementGlobalAttempts();

    const enteredHash = await hashText(value);
    const isCorrect = enteredHash === SECRET_HASH;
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
      if (resetTimeoutId) {
        clearTimeout(resetTimeoutId);
        resetTimeoutId = null;
      }
      setState('state-neutral', 'Սպասում եմ քո ՀԱՂԹԱՆԱԿԻՆ');
      resetParticles();
    }
  });

  // Animated placeholder cycling hints
  const placeholders = [
    'Ուշադիր եղիր դիսքորդում...',
    'Ուշադիր կարդա մտքերը...',
    'Մանրուքնեը կարևոր են...',
    'Մի շտապիր, միգուցե դեռ ժամանակը չէ...',
  ];
  let placeholderIndex = 0;
  setInterval(() => {
    placeholderIndex = (placeholderIndex + 1) % placeholders.length;
    input.setAttribute('placeholder', placeholders[placeholderIndex]);
  }, 3500);

  updateAttempts();
  renderGlobalAttempts(getCachedGlobalValue());
  fetchGlobalAttempts();
})();
