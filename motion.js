'use strict';
// Small, interruptible animations. Navigation and form logic never wait for motion.
window.SepiringMotion = (() => {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.22,.8,.25,1)';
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
    for (const animation of running) {if (animation !== dialogAnimation) animation.cancel();}
    running.clear();
  }
  function page(previous, next) {
    clearPageAnimations();
    const changed = previous !== next;
    const content = document.querySelector('#app > :first-child');
    if (changed && content) {
      const nested = next.includes('/') || previous.includes('/');
      const x = nested ? (direction === 'back' ? -12 : 14) : 0;
      const fixedActions = matchMedia('(max-width:767px)').matches && content.querySelector('.mobile-action-dock');
      animate(content, fixedActions ? [{opacity:0},{opacity:1}] : [
        {opacity: 0, transform: 'translate3d(' + x + 'px,8px,0)'},
        {opacity: 1, transform: 'translate3d(0,0,0)'}
      ], {duration: 260});
      const cards = document.querySelectorAll('#app .menu-list > *, #app .transaction-list > *, #app .notification-list > *, #app .achievement-list > *');
      [...cards].slice(0, 6).forEach((card, index) => {
        animate(card, [
          {opacity: 0, transform: 'translate3d(0,8px,0)'},
          {opacity: 1, transform: 'translate3d(0,0,0)'}
        ], {duration: 240, delay: 35 + index * 32, fill: 'backwards'});
      });
    }
    const bar = document.querySelector('#app .progress > span');
    if (bar) {
      const current = Number.parseFloat(bar.style.width) || 0;
      animate(bar, [{width: (previousProgress ?? 0) + '%'}, {width: current + '%'}], {duration: 520});
      previousProgress = current;
    }
    direction = 'forward';
  }
  function dialogOpen(dialog) {
    dialog.classList.remove('is-closing');
    dialogVersion++;
    dialogAnimation?.cancel();
    dialogAnimation = animate(dialog, [
      {opacity: 0, transform: 'translate3d(0,14px,0) scale(.98)'},
      {opacity: 1, transform: 'translate3d(0,0,0) scale(1)'}
    ], {duration: 220});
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
  return {page, dialogOpen, dialogClose, feedback, isBack() {return direction === 'back';}, setDirection(value) {direction = value;}};
})();
