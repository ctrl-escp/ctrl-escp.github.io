/**
 * @param {string} target
 */
function displayContent(target) {
  const normalizedTarget = target === '#' ? '#home' : target;
  const targetId = normalizedTarget.substring(1);

  Array.from(document.querySelectorAll('nav a')).forEach(el => {
    const normalizedLinkTarget = el.dataset.target === '#' ? '#home' : el.dataset.target;

    if (normalizedLinkTarget === normalizedTarget) {
      el.classList.add('active');
      el.setAttribute('aria-current', 'page');
    } else {
      el.classList.remove('active');
      el.removeAttribute('aria-current');
    }
  });

  let found = false;

  Array.from(document.querySelectorAll('main > *')).forEach(el => {
    if (el.id === targetId) {
      el.classList.remove('hide');
      found = true;

      if (targetId === 'projects') {
        animateProjectCards();
      } else if (targetId === 'home') {
        initHomeAnimations();
      }
    } else {
      el.classList.add('hide');

      if (el.id === 'projects') {
        resetProjectCards();
      } else if (el.classList.contains('home')) {
        resetHomeAnimations();
      }
    }
  });

  if (!found) {
    document.getElementById('404').classList.remove('hide');
    setTimeout(() => {
      location.hash = '#';
    }, 2000);
  }
}

function animateProjectCards() {
  const cards = document.querySelectorAll('#projects .item');
  cards.forEach((card, index) => {
    card.classList.remove('animate-in');
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px) scale(0.95)';

    setTimeout(() => {
      card.classList.add('animate-in');
    }, index * 100 + 50);
  });
}

function resetProjectCards() {
  const cards = document.querySelectorAll('#projects .item');
  cards.forEach(card => {
    card.classList.remove('animate-in');
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px) scale(0.95)';
  });
}

let rotateProjectIconClockwise = true;

function applyNextProjectIconRotation(card) {
  card.style.setProperty(
    '--item-img-rotation',
    rotateProjectIconClockwise ? '5deg' : '-5deg'
  );
  rotateProjectIconClockwise = !rotateProjectIconClockwise;
}

function setupProjectCardRotationToggle() {
  const cards = document.querySelectorAll('#projects .item');

  cards.forEach(card => {
    if (card.dataset.rotationToggleReady === 'true') {
      return;
    }

    card.dataset.rotationToggleReady = 'true';

    card.addEventListener('pointerenter', () => {
      applyNextProjectIconRotation(card);
    });

    card.addEventListener('focusin', () => {
      if (card.dataset.focusRotationActive === 'true') {
        return;
      }

      applyNextProjectIconRotation(card);
      card.dataset.focusRotationActive = 'true';
    });

    card.addEventListener('focusout', event => {
      if (card.contains(event.relatedTarget)) {
        return;
      }

      card.dataset.focusRotationActive = 'false';
    });
  });
}

function typewriterEffect(element, originalText, speed = 80) {
  if (!element || !originalText) return;

  const messages = [
    originalText,
    '0bfu5c471on 3xp3r7',
    'Paronomasiac / Punster'
  ];

  let currentMessageIndex = 0;
  let currentPhase = 'typing';
  let charIndex = 0;
  let currentText = '';
  let isRunning = true;

  element.textContent = '';
  element.style.borderRight = '2px solid #7b94f4';
  element.style.animation = 'blink 1s infinite';

  element.stopTypewriter = () => {
    isRunning = false;
  };

  function animate() {
    if (!isRunning) return;

    const currentMessage = messages[currentMessageIndex];

    switch (currentPhase) {
      case 'typing':
        if (charIndex < currentMessage.length) {
          currentText += currentMessage.charAt(charIndex);
          element.textContent = currentText;
          charIndex++;
          element.timeoutId = setTimeout(animate, speed);
        } else {
          currentPhase = 'pause';
          element.timeoutId = setTimeout(animate, 2000);
        }
        break;

      case 'pause':
        currentPhase = 'backspacing';
        animate();
        break;

      case 'backspacing':
        if (currentText.length > 0) {
          currentText = currentText.slice(0, -1);
          element.textContent = currentText;
          element.timeoutId = setTimeout(animate, speed * 0.6);
        } else {
          currentMessageIndex = (currentMessageIndex + 1) % messages.length;
          currentPhase = 'typing';
          charIndex = 0;
          element.timeoutId = setTimeout(animate, 1000);
        }
        break;
    }
  }

  element.timeoutId = setTimeout(animate, 500);
}

function animateExpertiseCards() {
  const cards = document.querySelectorAll('.home .expertise-card');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const delay = parseInt(card.dataset.delay, 10) || 0;

        setTimeout(() => {
          card.classList.add('animate-in');
        }, delay);

        observer.unobserve(card);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => {
    observer.observe(card);
  });
}

function initHomeAnimations() {
  const typewriterElement = document.querySelector('.typewriter-text');
  if (typewriterElement) {
    const text = typewriterElement.dataset.text || typewriterElement.textContent;
    setTimeout(() => {
      typewriterEffect(typewriterElement, text, 80);
    }, 1000);
  }

  animateExpertiseCards();
}

function resetHomeAnimations() {
  const typewriterElement = document.querySelector('.typewriter-text');
  if (typewriterElement) {
    if (typewriterElement.stopTypewriter) {
      typewriterElement.stopTypewriter();
    }

    if (typewriterElement.timeoutId) {
      clearTimeout(typewriterElement.timeoutId);
      typewriterElement.timeoutId = null;
    }

    typewriterElement.textContent = typewriterElement.dataset.text || 'Web Security Researcher & Full-Stack Developer';
    typewriterElement.style.animation = '';
    typewriterElement.style.borderRight = 'none';
  }

  const cards = document.querySelectorAll('.home .expertise-card');
  cards.forEach(card => {
    card.classList.remove('animate-in');
  });
}

const pagePaths = [
  'pages/home.html',
  'pages/projects.html',
  'pages/articles.html',
  'pages/not-found.html'
];

async function loadPageFragments() {
  const main = document.querySelector('main');
  if (main.querySelector('#home')) {
    return;
  }

  const responses = await Promise.all(
    pagePaths.map(async path => {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
      }

      return response.text();
    })
  );

  main.insertAdjacentHTML('beforeend', `\n${responses.join('\n')}`);
}

window.addEventListener('load', async () => {
  try {
    await loadPageFragments();
    setupProjectCardRotationToggle();
  } catch (error) {
    console.error(error);
  }

  window.addEventListener('hashchange', () => displayContent(location.hash || '#'));
  displayContent(location.hash || '#');
});
