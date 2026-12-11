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

  const wrap = (value) => (value + images.length) % images.length;
  const goTo = (value) => {
    index = wrap(value);
    const positions = ['previous', 'active', 'next'];
    track.innerHTML = positions.map((position, offset) => {
      const imageIndex = wrap(index + offset - 1);
      const folder = label === 'Events' ? 'events' : 'reviews';
      return `<button class="image-carousel-card ${position}" type="button" data-index="${imageIndex}" aria-label="${label} ${imageIndex + 1} of ${images.length}"><img src="assets/${folder}/${images[imageIndex]}" alt="" decoding="async" loading="lazy" /></button>`;
    }).join('');
    dots.innerHTML = images.map((_, dotIndex) => `<button class="image-carousel-dot${dotIndex === index ? ' is-active' : ''}" type="button" aria-label="Go to ${label.toLowerCase()} ${dotIndex + 1}" aria-current="${dotIndex === index ? 'true' : 'false'}"></button>`).join('');
    dots.querySelectorAll('button').forEach((dot, dotIndex) => dot.addEventListener('click', () => { goTo(dotIndex); restart(); }));
    track.querySelectorAll('.image-carousel-card').forEach((card) => card.addEventListener('click', () => { goTo(Number(card.dataset.index)); restart(); }));
  };
  const restart = () => { clearInterval(timer); timer = setInterval(() => goTo(index + 1), 5000); };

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
    clearInterval(timer);
    previous.removeEventListener('click', previousHandler);
    next.removeEventListener('click', nextHandler);
    root.removeEventListener('touchstart', touchStartHandler);
    root.removeEventListener('touchend', touchEndHandler);
  };
  goTo(0);
  restart();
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

document.querySelector('#menuToggle')?.addEventListener('click', () => {
  document.querySelector('.nav-links')?.classList.toggle('open');
});

const siteLanguageToggle = document.querySelector('#languageToggle');
siteLanguageToggle?.addEventListener('click', () => {
  siteLanguageToggle.textContent = siteLanguageToggle.textContent === 'UA' ? 'EN' : 'UA';
});

document.querySelector('#quoteForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const note = document.querySelector('#formNote');
  if (note) note.textContent = 'Thank you — this demo inquiry is ready for the owner workflow.';
  event.target.reset();
});
