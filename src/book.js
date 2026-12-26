/**
 * [INPUT]: journey.js 的章节交互。readingRoom 的眼睛、猫爪与抚摸按钮。
 * [OUTPUT]: 视线跟随。轻触在听播客和看书之间切换。
 * [POS]: 仅首页加载。减少动效时保留手动切换。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import './journey.js';

const stage = document.querySelector('.cat-stage');
if (stage) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = stage.querySelector('.pet-button');
  const hint = stage.querySelector('.pet-text');
  const eyes = stage.querySelector('.look');
  let reset;
  button.addEventListener('click', () => {
    clearTimeout(reset);
    const listening = stage.classList.toggle('listening');
    hint.textContent = listening ? hint.dataset.on : hint.dataset.off;
    stage.classList.add('happy');
    reset = setTimeout(() => stage.classList.remove('happy'), 1600);
  });

  let active = true;
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    stage.classList.toggle('asleep', !active);
  }).observe(stage);
  let frame = 0;
  window.addEventListener('pointermove', event => {
    if (!active || motion.matches || event.pointerType === 'touch' || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const bounds = eyes.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width/2;
      const y = event.clientY - bounds.top - bounds.height/2;
      const dist = Math.max(95, Math.hypot(x,y));
      stage.style.setProperty('--dx', (4*x-y)/dist+'px');
      stage.style.setProperty('--dy', (3.5*y+x)/dist+'px');
    });
  });
  document.documentElement.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    stage.style.removeProperty('--dx');
    stage.style.removeProperty('--dy');
  });
}
