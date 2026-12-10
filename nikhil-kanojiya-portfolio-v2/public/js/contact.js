export function initContact(store, showToast) {
  document.getElementById('copy-email-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(store.profile.email || '');
      showToast('Email copied to clipboard!');
    } catch { showToast('Could not copy email', 'error'); }
  });

  document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    const payload = {
      name: document.getElementById('inq-name').value.trim(),
      email: document.getElementById('inq-email').value.trim(),
      service: document.getElementById('inq-service').value,
      budget: document.getElementById('inq-budget').value.trim(),
      message: document.getElementById('inq-message').value.trim()
    };
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      e.target.reset();
      showToast('Inquiry sent! Nikhil will reply shortly.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  });
}
