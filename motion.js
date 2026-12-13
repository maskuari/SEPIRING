'use strict';
// Layered reveals: keep the page frame still and bring content into view in sequence.
window.SepiringMotion = (() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.16,1,.3,1)';
  let revealObserver = null;
  let activityTab = null;
  const running = new Set();
  const feedbackAnimations = new WeakMap();
  let direction = 'forward';
  let previousProgress = null;
  let dialogAnimation = null;
  let dialogVersion = 0;

  function animate(element, frames, options) {
    if (!element || preference.matches || typeof element.animate !== 'function') return null;
    const animation = element.animate(frames, {easing, ...options});
    running.add(animation);
    animation.finished.then(() => running.delete(animation), () => running.delete(animation));
    return animation;
  }
  function clearPageAnimations() {
    revealObserver?.disconnect();
    revealObserver = null;
    for (const animation of running) {if (animation !== dialogAnimation) animation.cancel();}
    running.clear();
  }
  const revealSelector = [
    '.screen-header', '.home-brand', '.greeting', '.balance', '.card',
    '.recipe-intro', '.profile-card', '.wellness-hero', '.wellness-stats > div',
    '.activity-shortcuts', '.section-heading', '.settings-row', '.detail-rows > div',
    '.detail-media', '.detail-info > h2', '.detail-info > .price', '.detail-section',
    '.recipe-overview > *', '.recipe-tabs', '.recipe-panel-heading', '.recipe-panel-intro',
    '.cooking-tools', '.step-cards > li', '.ingredient-checklist > label',
    '.ingredients-total', '.filter-fields > section', '.search-row', '.chips',
    '.transaction', '.schedule-item', '.home-reminder', '.result-message',
    '.hero-copy > *', '.hero-visual', '.flow-intro > *', '.flow-panel > section > *',
    '.setup-done > *', '.budget-form-page > *', '.page-actions',
    'form > label', 'form > input', 'form > select', 'form > textarea',
    '.expense-amount', '.purchase-fields', '.recap-mode-tabs', '.recap-stat-grid > *'
  ].join(',');

  // Never transform ancestors of fixed actions or sticky tabs: those must stay anchored.
  function canLift(element) {
    return !['fixed', 'sticky'].includes(getComputedStyle(element).position) &&
      !element.querySelector('.mobile-action-dock, .recipe-tabs');
  }
  function entrance(element, delay = 0, compact = false) {
    const lift = canLift(element);
    return animate(element, lift ? [
      {opacity: 0, transform: 'translate3d(0,' + (compact ? 10 : 22) + 'px,0) scale(.985)'},
      {opacity: 1, transform: 'translate3d(0,0,0) scale(1)'}
    ] : [{opacity: 0}, {opacity: 1}], {
      duration: compact ? 460 : 680, delay, fill: 'backwards'
    });
  }
  function reveal(scope, compact = false) {
    if (!scope || preference.matches) return;
    const candidates = [...scope.querySelectorAll(revealSelector)].filter(element =>
      !element.closest('[hidden]') && element.getClientRects().length &&
      getComputedStyle(element).visibility !== 'hidden');
    const selected = new Set(candidates);
    const blocks = candidates.filter(element => {
      for (let parent = element.parentElement; parent && parent !== scope; parent = parent.parentElement) {
        if (selected.has(parent)) return false;
      }
      return true;
    });
    let index = 0;
    const belowFold = [];
    blocks.forEach(element => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom <= 0) return;
      if (rect.top < innerHeight - 12 || element.matches('.page-actions')) {
        const delay = element.matches('.page-actions') ? 65 : Math.min(index++ * 65, 390);
        entrance(element, delay, compact);
      } else belowFold.push(element);
    });
    if (!belowFold.length || !('IntersectionObserver' in window)) return;
    if (!revealObserver) revealObserver = new IntersectionObserver((entries, observer) => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entrance(entry.target, order++ * 60, true);
      }
    }, {threshold: 0.08});
    belowFold.forEach(element => revealObserver.observe(element));
  }
  function page(previous, next) {
    clearPageAnimations();
    const content = document.querySelector('#app > :first-child');
    const selectedTab = document.querySelector('[data-activity-view][aria-selected="true"]')?.dataset.activityView;
    if (previous !== next) reveal(content);
    else if (selectedTab && activityTab !== selectedTab) reveal(document.querySelector('#activity-panel'), true);
    activityTab = selectedTab;
    const bar = document.querySelector('#app .progress > span');
    if (bar) {
      const current = Number.parseFloat(bar.style.width) || 0;
      animate(bar, [{width: (previousProgress ?? 0) + '%'}, {width: current + '%'}], {duration: 850, delay: 100});
      previousProgress = current;
    }
    direction = 'forward';
  }
  function dialogOpen(dialog) {
    dialog.classList.remove('is-closing');
    dialogVersion++;
    dialogAnimation?.cancel();
    dialogAnimation = animate(dialog, [
      {opacity: 0, transform: 'translate3d(0,24px,0) scale(.955)'},
      {opacity: 1, transform: 'translate3d(0,0,0) scale(1)'}
    ], {duration: 460});
  }
  function dialogClose(dialog) {
    if (!dialog.open) return;
    dialog.classList.add('is-closing');
    const version = ++dialogVersion;
    dialogAnimation?.cancel();
    const exit = animate(dialog, [
      {opacity: 1, transform: 'translate3d(0,0,0) scale(1)'},
      {opacity: 0, transform: 'translate3d(0,7px,0) scale(.985)'}
    ], {duration: 140});
    dialogAnimation = exit;
    const finish = () => {if (version === dialogVersion && dialog.open) {dialog.close();dialog.classList.remove('is-closing');}};
    if (exit) exit.finished.then(finish, () => {});
    else finish();
  }
  function feedback(element) {
    if (!element) return;
    feedbackAnimations.get(element)?.cancel();
    const animation = animate(element, [{color:'#49a47a'}, {color:'#1c805f'}], {duration: 280});
    if (animation) feedbackAnimations.set(element, animation);
  }
  document.addEventListener('pointerdown', event => {
    if (preference.matches || event.button !== 0) return;
    const control = event.target.closest('.button, .chip, .quick, .menu-card, .recipe-card, .notification, .nav-item, .keyword-picker');
    if (!control || control.matches(':disabled') || typeof control.animate !== 'function') return;
    const rect = control.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.7;
    const ripple = document.createElement('span');
    ripple.className = 'tap-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    Object.assign(ripple.style, {width: size+'px', height: size+'px', left:(event.clientX-rect.left-size/2)+'px', top:(event.clientY-rect.top-size/2)+'px'});
    control.append(ripple);
    const animation = ripple.animate([{transform:'scale(0)',opacity:.13},{transform:'scale(1)',opacity:0}], {duration:460,easing:'cubic-bezier(.2,.65,.3,1)'});
    animation.finished.then(() => ripple.remove(), () => ripple.remove());
  }, {passive: true});
  preference.addEventListener('change', () => {
    if (preference.matches) {
      clearPageAnimations();
      // Finish a pending close rather than leaving an invisible modal open.
      if (dialogAnimation?.playState === 'running') dialogAnimation.finish();
      document.querySelectorAll('.tap-ripple').forEach(ripple => ripple.remove());
    }
  });
  return {page, reveal, dialogOpen, dialogClose, feedback, isBack() {return direction === 'back';}, setDirection(value) {direction = value;}};
})();
