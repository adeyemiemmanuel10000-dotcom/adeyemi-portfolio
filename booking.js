/* Only contact Google Calendar when a visitor asks to book. */
(() => {
  const link = document.getElementById('book-call');
  const dialog = document.getElementById('call-dialog');
  if (!dialog?.showModal || !link) return;
  const frame = dialog.querySelector('iframe');
  const status = dialog.querySelector('[role="status"]');
  const loadingMessage = status.textContent;
  let slowLoad;
  link.setAttribute('aria-haspopup','dialog');
  link.setAttribute('aria-controls',dialog.id);
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    dialog.showModal();
    document.documentElement.classList.add('booking-open');
    status.hidden = false;
    status.textContent = loadingMessage;
    slowLoad = setTimeout(() => {
      status.textContent = 'Taking too long? Use “Open in Google Calendar” above to book directly.';
    }, 10000);
    frame.src = frame.dataset.src;
  });
  frame.addEventListener('load', () => {
    if (dialog.open && frame.hasAttribute('src')) {
      clearTimeout(slowLoad);
      status.hidden = true;
    }
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('booking-open');
    clearTimeout(slowLoad);
    frame.removeAttribute('src');
    status.hidden = false;
    link.focus({preventScroll:true});
  });
})();
