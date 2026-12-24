(() => {
  const avatar = document.querySelector('[data-avatar-motion]');
  if (!avatar) return;
  const chat = document.querySelector('.about-chat');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      avatar.classList.toggle('is-avatar-visible', entry.isIntersecting);
    }, {threshold:0.1});
    observer.observe(avatar);
    if (chat) {
      const chatObserver = new IntersectionObserver(([entry]) => {
        chat.classList.toggle('is-chat-visible', entry.isIntersecting);
      }, {threshold:0.2});
      chatObserver.observe(chat);
    }
  } else {
    avatar.classList.add('is-avatar-visible');
    chat?.classList.add('is-chat-visible');
  }
  if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    avatar.addEventListener('pointermove', event => {
      const bounds = avatar.getBoundingClientRect();
      avatar.style.setProperty('--ry', ((event.clientX - bounds.left) / bounds.width - .5) * 12 + 'deg');
      avatar.style.setProperty('--rx', -((event.clientY - bounds.top) / bounds.height - .5) * 12 + 'deg');
    });
    avatar.addEventListener('pointerleave', () => {
      avatar.style.setProperty('--rx','0deg'); avatar.style.setProperty('--ry','0deg');
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === 'portfolio-theme') document.body.classList.toggle('light', event.newValue === 'light');
  });
})();
