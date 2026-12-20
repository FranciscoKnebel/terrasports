const menu = document.querySelector('#menu');
const toggle = document.querySelector('.toggle');
const links = menu.querySelectorAll('a');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

// Reset the compact menu when the full navigation replaces its button.
const menuLayout = new ResizeObserver(([entry]) => {
  if (!entry.contentRect.width && menu.classList.contains('open')) setMenu(false);
});
menuLayout.observe(toggle);

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

function markLocation() {
  const current = location.hash || '#inicio';
  for (const link of links) {
    if (link.hash === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', markLocation);
markLocation();
document.documentElement.classList.add('js');
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});

// Instagram reports a new height when the grid loads or changes width.
const feed = document.querySelector('.feed');
const frame = feed.querySelector('iframe');
const fallback = feed.querySelector('.feed-fallback');
let measured = false;

window.addEventListener('message', event => {
  if (event.origin !== 'https://www.instagram.com' || event.source !== frame.contentWindow) return;
  let message;
  try {
    message = JSON.parse(event.data);
  } catch {
    return;
  }
  const height = message?.details?.height;
  if (message?.type !== 'MEASURE' || !Number.isFinite(height) || height < 200 || height > 1200) return;
  measured = true;
  fallback.hidden = true;
  frame.hidden = false;
  frame.style.height = Math.ceil(height) + 'px';
});

// A blocked iframe may never emit load. Start the timeout only when it comes into view.
const observer = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  setTimeout(() => {
    if (!measured) {
      frame.hidden = true;
      fallback.hidden = false;
    }
  }, 7000);
});
observer.observe(frame);
