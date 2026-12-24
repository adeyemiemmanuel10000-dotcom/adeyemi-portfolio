(() => {
  const panel = document.querySelector('#about-details');
  if (!panel || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('profile-motion-observed');
  const observer = new IntersectionObserver(([entry]) => {
    panel.classList.toggle('profile-motion-visible', entry.isIntersecting);
  }, {threshold:0.1});
  observer.observe(panel);
})();
