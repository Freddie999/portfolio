const viewer = document.querySelector('#study-viewer');
const figures = [...document.querySelectorAll('.figure-trigger')];
const scroller = viewer.querySelector('.viewer-scroll');
const stage = viewer.querySelector('.viewer-image');
const photo = stage.querySelector('img');
const zoom = viewer.querySelector('[data-zoom]');
let current;
let sequence = [];

function updateZoomControl() {
  const fullSize = stage.classList.contains('zoomed');
  const canEnlarge = photo.complete && photo.naturalWidth > photo.getBoundingClientRect().width + 1;
  zoom.disabled = !fullSize && !canEnlarge;
  zoom.textContent = fullSize ? 'Fit figure' : canEnlarge ? 'View actual size' : 'At actual size';
}

function setZoom(enabled) {
  stage.classList.toggle('zoomed', enabled);
  zoom.setAttribute('aria-pressed', String(enabled));
  updateZoomControl();
  scroller.scrollTo(0, 0);
}

function show(trigger) {
  current = trigger;
  const caption = trigger.closest('figure').querySelector('figcaption');
  viewer.querySelector('#viewer-title').textContent = caption.querySelector('strong').textContent;
  viewer.querySelector('#viewer-caption').textContent = caption.querySelector('span').textContent;
  photo.src = trigger.href;
  photo.alt = trigger.querySelector('img').alt;
  stage.classList.toggle('marked', trigger.classList.contains('marked'));
  setZoom(false);
}

function step(direction) {
  show(sequence[(sequence.indexOf(current) + direction + sequence.length) % sequence.length]);
}

photo.addEventListener('load', updateZoomControl);
new ResizeObserver(updateZoomControl).observe(photo);

for (const trigger of figures) {
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sequence = figures.filter(item => item.getClientRects().length);
    show(trigger);
    viewer.showModal();
    updateZoomControl();
    viewer.querySelector('[data-close]').focus();
  });
}
viewer.querySelector('[data-prev]').addEventListener('click', () => step(-1));
viewer.querySelector('[data-next]').addEventListener('click', () => step(1));
viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', event => {
  if (stage.classList.contains('zoomed')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  }
});
