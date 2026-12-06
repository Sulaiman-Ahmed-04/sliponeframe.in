(() => {
  'use strict';

  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  const hero = canvas.closest('section') || canvas.parentElement;
  const still = new Image();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lastFrame = 191;
  let width = 0;
  let height = 0;
  let currentFrame = -1;
  let animation = 0;
  let onScreen = true;
  let pixelRatio = 1;

  function drawFrame(frame) {
    if (!still.naturalWidth || !width || !height || frame === currentFrame) return;
    currentFrame = frame;
    const progress = frame / lastFrame;
    const eased = progress * progress * (3 - 2 * progress);
    const phone = width < 740;
    const scale = Math.max(width / still.naturalWidth, height / still.naturalHeight) * (1 + eased * .17);
    const imageWidth = still.naturalWidth * scale;
    const imageHeight = still.naturalHeight * scale;
    const anchor = phone ? .71 : .64;
    const x = (width - imageWidth) * (anchor + .055 * eased);
    const y = (height - imageHeight) * (.58 - .18 * eased);

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.drawImage(still, x, y, imageWidth, imageHeight);

    const shade = context.createLinearGradient(0, 0, width, 0);
    shade.addColorStop(0, phone ? 'rgba(8,4,5,.66)' : 'rgba(8,4,5,.47)');
    shade.addColorStop(.53, phone ? 'rgba(8,4,5,.46)' : 'rgba(8,4,5,.16)');
    shade.addColorStop(1, 'rgba(8,4,5,.12)');
    context.fillStyle = shade;
    context.fillRect(0, 0, width, height);

    const bottom = context.createLinearGradient(0, height * .48, 0, height);
    bottom.addColorStop(0, 'rgba(9,5,6,0)');
    bottom.addColorStop(1, 'rgba(9,5,6,.89)');
    context.fillStyle = bottom;
    context.fillRect(0, height * .48, width, height * .52);
  }

  function updateFromScroll() {
    animation = 0;
    if (!onScreen || document.hidden) return;
    const bounds = hero.getBoundingClientRect();
    const distance = Math.max(bounds.height * .82, 1);
    const progress = reduceMotion.matches ? 0 : Math.max(0, Math.min(1, -bounds.top / distance));
    drawFrame(Math.round(progress * lastFrame));
  }

  function scheduleFrame() {
    if (onScreen && !animation && !document.hidden) animation = requestAnimationFrame(updateFromScroll);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6, 2400 / width);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    currentFrame = -1;
    scheduleFrame();
  }

  still.addEventListener('load', resize);
  window.addEventListener('scroll', scheduleFrame, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', scheduleFrame);
  reduceMotion.addEventListener('change', scheduleFrame);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) scheduleFrame();
    }, { rootMargin: '64px' }).observe(hero);
  }
  still.src = canvas.dataset.poster || 'assets/hero-poster.webp';
})();
