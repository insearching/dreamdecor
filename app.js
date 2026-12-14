const eventGroups = {
  weddings: ['event-03.jpg', 'event-06.jpg', 'event-09.jpg', 'event-14.jpg', 'event-18.jpg', 'event-23.jpg'],
  showers: ['event-02.jpg', 'event-07.jpg', 'event-11.jpg', 'event-16.jpg', 'event-20.jpg', 'event-25.jpg'],
  family: ['event-01.jpg', 'event-05.jpg', 'event-10.jpg', 'event-15.jpg', 'event-19.jpg', 'event-22.jpg'],
  private: ['event-04.jpg', 'event-08.jpg', 'event-12.jpg', 'event-13.jpg', 'event-17.jpg', 'event-21.jpg', 'event-24.jpg'],
};

const reviewImages = ['review-01.jpg', 'review-02.jpg', 'review-03.jpg', 'review-04.jpg', 'review-05.jpg', 'review-06.jpg', 'review-07.jpg', 'review-08.jpg'];

function createImageCarousel(root, images, label) {
  if (!root || !images.length) return;
  root._carouselCleanup?.();
  const track = root.querySelector('.image-carousel-track');
  const dots = root.parentElement.querySelector('.image-carousel-dots');
  const previous = root.querySelector('.image-carousel-prev');
  const next = root.querySelector('.image-carousel-next');
  let index = 0;
  let timer;
  let touchStartX = 0;
  let isVisible = false;
  let visibilityObserver;

  const wrap = (value) => (value + images.length) % images.length;
  const renderDots = () => {
    dots.innerHTML = images.map((_, dotIndex) => `<button class="image-carousel-dot${dotIndex === index ? ' is-active' : ''}" type="button" aria-label="Go to ${label.toLowerCase()} ${dotIndex + 1}" aria-current="${dotIndex === index ? 'true' : 'false'}"></button>`).join('');
    dots.querySelectorAll('button').forEach((dot, dotIndex) => dot.addEventListener('click', () => { goTo(dotIndex); restart(); }));
  };
  const goTo = (value) => {
    index = wrap(value);
    const midpoint = Math.floor(images.length / 2);
    track.querySelectorAll('.image-carousel-card').forEach((card, imageIndex) => {
      const distance = ((imageIndex - index + images.length + midpoint) % images.length) - midpoint;
      const position = distance === 0 ? 'active' : distance === -1 ? 'previous' : distance === 1 ? 'next' : distance === -2 ? 'far-previous' : distance === 2 ? 'far-next' : 'is-hidden';
      const state = card.classList.contains('is-loaded') ? ' is-loaded' : card.classList.contains('is-error') ? ' is-error' : '';
      card.className = `image-carousel-card ${position}${state}`;
    });
    root.classList.remove('is-changing');
    requestAnimationFrame(() => root.classList.add('is-changing'));
    renderDots();
  };
  const buildCards = () => {
  const folder = label === 'Events' ? 'events' : label === 'Details' ? 'details' : 'reviews';
    const placeholderFor = (image) => `assets/lqip/${folder}/${image.replace(/\.[^.]+$/, '.webp')}`;
    track.innerHTML = images.map((image, imageIndex) => `<button class="image-carousel-card" type="button" data-index="${imageIndex}" aria-label="${label} ${imageIndex + 1} of ${images.length}"><span class="image-lqip" aria-hidden="true" style="background-image:url('${placeholderFor(image)}')"></span><img src="assets/${folder}/${image}" alt="" decoding="async" loading="${imageIndex === 0 ? 'eager' : 'lazy'}" fetchpriority="${imageIndex === 0 ? 'high' : 'auto'}" /></button>`).join('');
    track.querySelectorAll('img').forEach((image) => {
      const card = image.closest('.image-carousel-card');
      const markLoaded = () => card.classList.add('is-loaded');
      image.addEventListener('load', markLoaded, { once: true });
      image.addEventListener('error', () => card.classList.add('is-error'), { once: true });
      if (image.complete && image.naturalWidth) markLoaded();
    });
    track.querySelectorAll('.image-carousel-card').forEach((card) => card.addEventListener('click', () => { goTo(Number(card.dataset.index)); restart(); }));
  };
  const pause = () => { clearInterval(timer); timer = undefined; };
  const restart = () => {
    pause();
    if (!isVisible) return;
    timer = setInterval(() => goTo(index + 1), 5000);
  };

  const previousHandler = () => { goTo(index - 1); restart(); };
  const nextHandler = () => { goTo(index + 1); restart(); };
  const touchStartHandler = (event) => { touchStartX = event.changedTouches[0].clientX; };
  const touchEndHandler = (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 40) { goTo(index + (distance < 0 ? 1 : -1)); restart(); }
  };
  previous.addEventListener('click', previousHandler);
  next.addEventListener('click', nextHandler);
  root.addEventListener('touchstart', touchStartHandler, { passive: true });
  root.addEventListener('touchend', touchEndHandler, { passive: true });
  root._carouselCleanup = () => {
    pause();
    visibilityObserver?.disconnect();
    previous.removeEventListener('click', previousHandler);
    next.removeEventListener('click', nextHandler);
    root.removeEventListener('touchstart', touchStartHandler);
    root.removeEventListener('touchend', touchEndHandler);
  };
  buildCards();
  goTo(0);
  if ('IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) restart(); else pause();
    }, { threshold: 0.15 });
    visibilityObserver.observe(root);
  } else {
    // Without a visibility API, keep manual navigation available but do not auto-rotate.
    isVisible = false;
  }
}

const eventRoot = document.querySelector('[data-carousel="events"]');
const eventTabs = [...document.querySelectorAll('.event-tab')];
const loadEvents = (category) => {
  eventTabs.forEach((tab) => {
    const active = tab.dataset.eventCategory === category;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  createImageCarousel(eventRoot, eventGroups[category], 'Events');
};
eventTabs.forEach((tab) => tab.addEventListener('click', () => loadEvents(tab.dataset.eventCategory)));
loadEvents('weddings');

createImageCarousel(document.querySelector('[data-carousel="reviews"]'), reviewImages, 'Reviews');

const detailImages = ['b0006.jpg', 'Photo-18.jpg', 'p190.jpg', '20260627_161551.jpg', 'photo25.jpg', 'a084.jpg', '20260214_154907.jpg', 'a083.jpg', 'IMG_20240914_113837_538.jpg', '20250329_204726.jpg', 'i068.jpg', '20261108_141410.jpg', 'IMG_20260822_194111_980.jpg', '20260919_175049.jpg', 'IMG_20240914_113846_213.jpg', 'IMG_20250209_151918_771.jpg'];
createImageCarousel(document.querySelector('[data-carousel="details"]'), detailImages, 'Details');

function createProjectCarousel() {
  const carousel = document.querySelector('#carousel');
  const slides = [...document.querySelectorAll('.project-slide')];
  const dots = document.querySelector('#dots');
  if (!carousel || !slides.length || !dots) return;
  let index = 0;
  let timer;
  let isVisible = false;
  let visibilityObserver;
  const render = (nextIndex) => {
    index = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => slide.classList.toggle('active', slideIndex === index));
    dots.querySelectorAll('button').forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === index);
      dot.setAttribute('aria-current', String(dotIndex === index));
    });
    carousel.classList.remove('is-changing');
    requestAnimationFrame(() => carousel.classList.add('is-changing'));
  };
  const pause = () => { clearInterval(timer); timer = undefined; };
  const restart = () => {
    pause();
    if (!isVisible) return;
    timer = setInterval(() => render(index + 1), 5500);
  };
  dots.innerHTML = slides.map((_, dotIndex) => `<button class="dot${dotIndex === 0 ? ' active' : ''}" type="button" aria-label="Go to project ${dotIndex + 1}" aria-current="${dotIndex === 0}"></button>`).join('');
  dots.querySelectorAll('button').forEach((dot, dotIndex) => dot.addEventListener('click', () => { render(dotIndex); restart(); }));
  document.querySelector('#prev')?.addEventListener('click', () => { render(index - 1); restart(); });
  document.querySelector('#next')?.addEventListener('click', () => { render(index + 1); restart(); });
  render(0);
  if ('IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) restart(); else pause();
    }, { threshold: 0.15 });
    visibilityObserver.observe(carousel);
  } else {
    // Without a visibility API, keep manual navigation available but do not auto-rotate.
    isVisible = false;
  }
}

createProjectCarousel();

function setupHeroLqip() {
  const hero = document.querySelector('.hero-image');
  if (!hero) return;
  const image = new Image();
  image.decoding = 'async';
  image.addEventListener('load', () => hero.classList.add('is-loaded'), { once: true });
  image.src = 'assets/header-detail.jpg';
  if (image.complete && image.naturalWidth) hero.classList.add('is-loaded');
}

setupHeroLqip();

function setupScrollReveals() {
  const selectors = ['.section-heading', '.story-long-grid > div', '.service-card', '.event-showcase', '.create-intro > *', '.create-grid', '.closing-note', '.project-meta', '.review-carousel', '.process-grid > div', '.process-note', '.contact-copy', '.quote-form', '.site-footer > *'];
  const targets = [...new Set(selectors.flatMap((selector) => [...document.querySelectorAll(selector)]))];
  targets.forEach((element, index) => {
    if (element.closest('.hero')) return;
    const direction = index % 4 === 0 ? 'from-left' : index % 4 === 1 ? 'from-right' : index % 4 === 2 ? 'from-bottom' : 'fade-in';
    element.classList.add('scroll-reveal', direction);
  });
  if (!('IntersectionObserver' in window)) {
    targets.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      instance.unobserve(entry.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((element) => observer.observe(element));
}

setupScrollReveals();

const menuToggle = document.querySelector('#menuToggle');
const primaryNavigation = document.querySelector('#primary-navigation');
const setMenuState = (isOpen) => {
  primaryNavigation?.classList.toggle('open', isOpen);
  menuToggle?.classList.toggle('is-open', isOpen);
  menuToggle?.setAttribute('aria-expanded', String(isOpen));
  menuToggle?.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
};

menuToggle?.addEventListener('click', () => {
  setMenuState(!primaryNavigation?.classList.contains('open'));
});
primaryNavigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenuState(false)));

const siteLanguageToggle = document.querySelector('#languageToggle');
siteLanguageToggle?.addEventListener('click', () => {
  siteLanguageToggle.textContent = siteLanguageToggle.textContent === 'UA' ? 'EN' : 'UA';
});
