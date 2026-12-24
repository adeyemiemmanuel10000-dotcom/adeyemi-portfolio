(() => {
  const triggers = document.querySelectorAll('[data-enquiry]');
  const dialog = document.createElement('dialog');
  if (!triggers.length || typeof dialog.showModal !== 'function') return;
  dialog.id = 'enquiry-dialog';
  dialog.setAttribute('aria-labelledby', 'enquiry-title');
  dialog.innerHTML = `
    <div class="enquiry-shell">
      <div class="enquiry-head">
        <div><span class="enquiry-eyebrow"><span aria-hidden="true">●</span> AVAILABLE FOR PROJECTS</span>
        <h2 id="enquiry-title">Let's discuss your project.</h2>
        <p>Tell me a little about what you need, and we'll take it from there.</p></div>
        <button class="enquiry-close" type="button" aria-label="Close enquiry"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <form class="enquiry-form">
        <div class="enquiry-grid">
          <label>Full name <span aria-hidden="true">*</span><input name="name" autocomplete="name" placeholder="Your name" maxlength="100" required></label>
          <label>Email address <span aria-hidden="true">*</span><input name="email" type="email" autocomplete="email" placeholder="you@company.com" maxlength="160" required></label>
          <label class="enquiry-full">Service needed <span aria-hidden="true">*</span><select name="service" required>
            <option value="" disabled selected>Select a service</option>
            <option>Website design</option><option>App UI/UX design</option><option>App Store screenshots</option>
            <option>Web development</option><option>App development</option><option>Graphic design</option><option>Other / multiple services</option>
          </select></label>
          <label>Estimated budget (USD)<select name="budget">
            <option value="">Select a budget</option><option>$100–$249</option><option>$250–$499</option><option>$500–$999</option><option>$1,000–$2,499</option><option>$2,500+</option><option>Let's discuss</option>
          </select></label>
          <label>Project timeline<select name="timeline">
            <option value="">Select a timeline</option><option>Less than 1 week</option><option>1–2 weeks</option><option>2–4 weeks</option><option>1–2 months</option><option>Flexible / let's discuss</option>
          </select></label>
          <label class="enquiry-full">Project brief <span aria-hidden="true">*</span><textarea name="brief" rows="4" maxlength="1800" required placeholder="What are you building? Tell me about your goals, deliverables and any important details."></textarea></label>
        </div>
        <button type="submit" class="enquiry-send">Send enquiry by email <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <p class="enquiry-note">Opens your email app with your project details ready to send. <button type="button" class="enquiry-copy">Copy enquiry</button></p>
        <p class="enquiry-status" role="status" hidden></p>
      </form>
      <div class="enquiry-alternative"><span>Prefer a conversation?</span><div class="enquiry-alternative-links"><a class="enquiry-whatsapp" href="https://wa.me/2347081405338?text=Hello%20Adeyemi%2C%20I%27d%20like%20to%20discuss%20a%20project%20with%20you." target="_blank" rel="noopener noreferrer">Chat on WhatsApp <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="https://calendar.app.google/Eex1rsgA5q8z2UyeA" target="_blank" rel="noopener">Book a strategy call <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div></div>
    </div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('.enquiry-status');
  let activeTrigger;
  const message = () => {
    const data = new FormData(form);
    const get = name => data.get(name).trim();
    return {
      subject: 'Project enquiry: ' + get('service'),
      body: [
        'Hello Adeyemi,', '', 'I’d like to discuss a project with you.', '',
        'Name: ' + get('name'), 'Email: ' + get('email'),
        'Service: ' + get('service'), 'Budget (USD): ' + (get('budget') || 'To be discussed'),
        'Timeline: ' + (get('timeline') || 'To be discussed'), '',
        'Project brief:', get('brief')
      ].join('\n')
    };
  };
  function announce(text) { status.textContent = text; status.hidden = false; }
  for (const trigger of triggers) {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
      event.preventDefault();
      activeTrigger = trigger;
      if (trigger.dataset.enquiry) form.elements.service.value = trigger.dataset.enquiry;
      status.hidden = true;
      if (!dialog.open) {
        dialog.showModal();
        document.documentElement.classList.add('enquiry-open');
        dialog.querySelector('.enquiry-shell').scrollTop = 0;
        dialog.querySelector('.enquiry-close').focus({preventScroll:true});
      }
    });
  }
  dialog.querySelector('.enquiry-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('enquiry-open');
    activeTrigger?.focus({preventScroll:true});
  });
  form.addEventListener('input', () => { status.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {subject, body} = message();
    window.location.href = 'mailto:adeyemiuidesigner@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    announce('Send the draft from your email app. If it did not open, use Copy enquiry.');
  });
  dialog.querySelector('.enquiry-copy').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    const {subject, body} = message();
    try {
      await navigator.clipboard.writeText('To: adeyemiuidesigner@gmail.com\nSubject: ' + subject + '\n\n' + body);
      announce('Enquiry copied. Paste it into your email app and send it to adeyemiuidesigner@gmail.com.');
    } catch {
      announce('Could not access your clipboard. Use the email button to open your draft.');
    }
  });
})();
