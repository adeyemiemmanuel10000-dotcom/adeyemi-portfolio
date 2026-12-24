(()=> {
  const root = document.documentElement;
  // Only an entry into the portfolio runs the splash, never a page-to-page visit.
  const navigationType = performance.getEntriesByType?.('navigation')[0]?.type;
  let sameSiteReferrer = false;
  try { sameSiteReferrer = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
  let visited = false;
  try {
    visited = sessionStorage.getItem('portfolio-visit') === '1';
    sessionStorage.setItem('portfolio-visit', '1');
  } catch {}
  const internalVisit = sameSiteReferrer || navigationType === 'back_forward' ||
    (visited && (!document.referrer || navigationType === 'reload'));
  if (internalVisit || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = performance.now();
  let closing = false;
  root.classList.add('portfolio-starting');
  const dismiss = () => {
    if (closing) return;
    closing = true;
    const counter = document.querySelector('.splash-percent'); if(counter) counter.textContent='100%';
    root.classList.add('portfolio-exiting');
    window.setTimeout(() => root.classList.remove('portfolio-starting','portfolio-exiting'), 680);
  };
  document.addEventListener('DOMContentLoaded', () => {
    const counter=document.querySelector('.splash-percent');
    function tick(){if(closing||!counter)return;counter.textContent=Math.min(99,Math.floor((performance.now()-start)/12.5))+'%';requestAnimationFrame(tick)} tick();
  }, {once:true});
  window.addEventListener('load', () => {
    window.setTimeout(dismiss, Math.max(0, 1250 - (performance.now() - start)));
  }, {once:true});
  // Even a slow or failed image must not trap visitors on the splash.
  window.setTimeout(dismiss, 2600);
  window.addEventListener('pageshow', event => {
    if (event.persisted) { closing = true; root.classList.remove('portfolio-starting','portfolio-exiting'); }
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key === 'Escape') dismiss();
  });
})();
