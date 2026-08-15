(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =====================================================
     REVEAL ON LOAD / SCROLL
  ===================================================== */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  const storyLine = document.querySelector('.story__line');
  if (storyLine) revealObserver.observe(storyLine);

  /* =====================================================
     AMBIENT BACKGROUND PARTICLES
  ===================================================== */
  const bokehField = document.getElementById('bokehField');
  const petalField = document.getElementById('petalField');
  const heartField = document.getElementById('heartField');

  function spawnBokeh(n) {
    for (let i = 0; i < n; i++) {
      const b = document.createElement('div');
      b.className = 'bokeh';
      const size = 6 + Math.random() * 22;
      b.style.width = `${size}px`;
      b.style.height = `${size}px`;
      b.style.left = `${Math.random() * 100}vw`;
      b.style.top = `${Math.random() * 100}vh`;
      b.style.animationDuration = `${14 + Math.random() * 14}s`;
      b.style.animationDelay = `${Math.random() * -20}s`;
      bokehField.appendChild(b);
    }
  }

  function spawnPetal() {
    const p = document.createElement('div');
    p.className = 'petal';
    p.style.left = `${Math.random() * 100}vw`;
    const size = 10 + Math.random() * 10;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.setProperty('--drift', `${(Math.random() * 160 - 80).toFixed(0)}px`);
    p.style.animationDuration = `${9 + Math.random() * 8}s`;
    p.style.opacity = (0.5 + Math.random() * 0.4).toFixed(2);
    petalField.appendChild(p);
    setTimeout(() => p.remove(), 18000);
  }

  function spawnMiniHeart() {
    const h = document.createElement('div');
    h.className = 'mini-heart';
    h.textContent = Math.random() > 0.5 ? '❤️' : '💗';
    h.style.left = `${Math.random() * 100}vw`;
    h.style.fontSize = `${12 + Math.random() * 14}px`;
    h.style.setProperty('--drift', `${(Math.random() * 120 - 60).toFixed(0)}px`);
    h.style.animationDuration = `${10 + Math.random() * 8}s`;
    heartField.appendChild(h);
    setTimeout(() => h.remove(), 20000);
  }

  let ambientTimers = [];
  function startAmbientParticles() {
    if (prefersReducedMotion) return;
    spawnBokeh(18);
    ambientTimers.push(setInterval(spawnPetal, 900));
    ambientTimers.push(setInterval(spawnMiniHeart, 1500));
  }

  /* Small localized petals falling inside the scene frame itself */
  const scenePetals = document.getElementById('scenePetals');
  function spawnScenePetal() {
    if (!scenePetals) return;
    const p = document.createElement('div');
    p.className = 'petal';
    p.style.position = 'absolute';
    p.style.left = `${Math.random() * 100}%`;
    p.style.top = '-8%';
    const size = 8 + Math.random() * 7;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.setProperty('--drift', `${(Math.random() * 60 - 30).toFixed(0)}px`);
    p.style.animationDuration = `${5 + Math.random() * 3}s`;
    scenePetals.appendChild(p);
    setTimeout(() => p.remove(), 9000);
  }
  let scenePetalTimer = null;

  /* =====================================================
     CINEMATIC ENTRANCE SEQUENCE
     Sunset -> particles -> boy -> girl -> kneel -> ring ->
     ring glow -> arm extends -> girl reacts -> hearts -> (text/buttons follow via scroll reveal)
  ===================================================== */
  const sceneStage = document.getElementById('sceneStage');

  const sequence = prefersReducedMotion
    ? [
        { delay: 0, action: () => sceneStage.classList.add('seq-bg', 'seq-boy', 'seq-girl', 'seq-kneel', 'seq-ring', 'seq-ring-glow', 'seq-extend', 'seq-react', 'seq-hearts') },
      ]
    : [
        { delay: 200,  action: () => sceneStage.classList.add('seq-bg') },
        { delay: 900,  action: () => startAmbientParticles() },
        { delay: 1400, action: () => sceneStage.classList.add('seq-boy') },
        { delay: 2000, action: () => sceneStage.classList.add('seq-girl') },
        { delay: 2700, action: () => sceneStage.classList.add('seq-kneel') },
        { delay: 3300, action: () => sceneStage.classList.add('seq-ring') },
        { delay: 3800, action: () => sceneStage.classList.add('seq-ring-glow') },
        { delay: 4300, action: () => sceneStage.classList.add('seq-extend') },
        { delay: 5800, action: () => sceneStage.classList.add('seq-react') },
        { delay: 6400, action: () => sceneStage.classList.add('seq-hearts') },
        { delay: 6600, action: () => { scenePetalTimer = setInterval(spawnScenePetal, 1100); } },
      ];

  sequence.forEach(step => setTimeout(step.action, step.delay));

  /* =====================================================
     SUBTLE MOUSE PARALLAX ON THE SCENE (desktop only)
  ===================================================== */
  const sceneFrame = document.querySelector('.scene-frame');
  if (sceneFrame && !prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', (e) => {
      const rect = sceneFrame.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      const rotY = Math.max(-4, Math.min(4, dx * 6));
      const rotX = Math.max(-3, Math.min(3, -dy * 4));
      sceneFrame.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });
  }

  /* =====================================================
     YES BUTTON — ACCEPT ANIMATION + CELEBRATION
  ===================================================== */
  const yesBtn = document.getElementById('yesBtn');
  const celebration = document.getElementById('celebration');
  const confettiField = document.getElementById('confettiField');
  const celebrationHearts = document.getElementById('celebrationHearts');
  const mainStage = document.getElementById('mainStage');

  const confettiColors = ['#ff6f9c', '#ffd1dc', '#f6cf8b', '#d9b8e8', '#ffffff', '#e0356f'];

  function burstConfetti(count) {
    for (let i = 0; i < count; i++) {
      const c = document.createElement('div');
      c.className = 'confetti-piece';
      c.style.left = `${Math.random() * 100}vw`;
      c.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      c.style.animationDuration = `${3 + Math.random() * 3}s`;
      c.style.animationDelay = `${Math.random() * 1.5}s`;
      confettiField.appendChild(c);
      setTimeout(() => c.remove(), 8000);
    }
  }

  function burstCelebrationHearts(count) {
    const icons = ['❤️', '💕', '💗', '💖'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('div');
      h.className = 'celeb-heart';
      h.textContent = icons[Math.floor(Math.random() * icons.length)];
      h.style.left = `${Math.random() * 100}vw`;
      h.style.fontSize = `${16 + Math.random() * 20}px`;
      h.style.animationDuration = `${4 + Math.random() * 3}s`;
      h.style.animationDelay = `${Math.random() * 1.2}s`;
      celebrationHearts.appendChild(h);
      setTimeout(() => h.remove(), 9000);
    }
  }

  let celebrationStarted = false;

  yesBtn.addEventListener('click', () => {
    if (celebrationStarted) return;
    celebrationStarted = true;

    // First: the couple's pose crossfades to the happy, accepted moment
    // right in the scene, so scrolling back up still tells the story.
    if (sceneStage) sceneStage.classList.add('is-accepted');

    // Scroll back to the scene briefly so she sees them come together,
    // then transition into the full-screen celebration.
    const scenePos = document.getElementById('sceneSection');
    if (scenePos) {
      scenePos.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }

    setTimeout(() => {
      mainStage.style.transition = 'opacity 0.8s ease, filter 0.8s ease';
      mainStage.style.opacity = '0';
      mainStage.style.filter = 'blur(6px)';

      setTimeout(() => {
        mainStage.style.display = 'none';
        celebration.classList.add('is-active');
        celebration.setAttribute('aria-hidden', 'false');

        burstConfetti(110);
        burstCelebrationHearts(50);

        const shower = setInterval(() => {
          burstConfetti(14);
          burstCelebrationHearts(6);
        }, 1400);
        setTimeout(() => clearInterval(shower), 20000);
      }, 750);
    }, prefersReducedMotion ? 200 : 1600);
  });

  /* =====================================================
     NO BUTTON — PLAYFUL DODGE
  ===================================================== */
  const noBtn = document.getElementById('noBtn');
  const noNudge = document.getElementById('noNudge');

  const nudgeMessages = [
    'আরেকবার ভেবে দেখো... 🥺❤️',
    'একটু ভাবো না প্লিজ... 🥺',
    'আমি কিন্তু আশায় আছি... 🥺💕',
    'সত্যিই না বলবে? 🥺❤️',
  ];

  let dodgeCount = 0;

  function showNudge(text) {
    noNudge.textContent = text;
    noNudge.classList.remove('is-shown');
    void noNudge.offsetWidth;
    noNudge.classList.add('is-shown');
  }

  function moveNoButtonRandomly() {
    const margin = 24;
    const btnRect = noBtn.getBoundingClientRect();
    const maxX = window.innerWidth - btnRect.width - margin;
    const maxY = window.innerHeight - btnRect.height - margin;
    const x = Math.max(margin, Math.random() * maxX);
    const y = Math.max(margin, Math.random() * maxY);

    noBtn.classList.add('is-fixed');
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
  }

  function dodge() {
    dodgeCount++;
    moveNoButtonRandomly();
    const msg = nudgeMessages[(dodgeCount - 1) % nudgeMessages.length];
    showNudge(msg);
  }

  noBtn.addEventListener('mouseenter', () => {
    if (window.matchMedia('(hover: hover)').matches) dodge();
  });
  noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    dodge();
  });
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    dodge();
  }, { passive: false });

  window.addEventListener('resize', () => {
    if (noBtn.classList.contains('is-fixed')) {
      const btnRect = noBtn.getBoundingClientRect();
      const maxX = window.innerWidth - btnRect.width - 16;
      const maxY = window.innerHeight - btnRect.height - 16;
      const currentX = parseFloat(noBtn.style.left) || 0;
      const currentY = parseFloat(noBtn.style.top) || 0;
      noBtn.style.left = `${Math.min(currentX, maxX)}px`;
      noBtn.style.top = `${Math.min(currentY, maxY)}px`;
    }
  });

})();
