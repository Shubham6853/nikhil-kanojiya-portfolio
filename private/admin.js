(function () {
  async function checkAuth() {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      document.getElementById('login-card').classList.add('hidden');
      document.getElementById('dashboard').classList.remove('hidden');
      document.getElementById('logout-btn').classList.remove('hidden');
      loadAll();
    }
  }

  async function loadAll() {
    const [projData, inqData, prof] = await Promise.all([
      fetch('/api/projects?limit=60').then(r => r.json()),
      fetch('/api/inquiries').then(r => r.json()),
      fetch('/api/profile').then(r => r.json())
    ]);

    document.getElementById('p-availability').value = prof.availability || '';
    document.getElementById('p-email').value = prof.email || '';
    document.getElementById('p-whatsapp').value = prof.whatsapp || '';
    document.getElementById('p-location').value = prof.location || '';
    document.getElementById('p-behance').value = prof.socials?.behance || '';
    document.getElementById('p-instagram').value = prof.socials?.instagram || '';

    document.getElementById('admin-total-works').textContent = projData.totalAll || 0;
    document.getElementById('projects-list').innerHTML = (projData.items || []).map(p => `
      <div class="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/10 gap-2">
        <span class="truncate font-semibold">${p.title}</span>
        <div class="flex items-center gap-2 shrink-0">
          <button data-feat-proj="${p.id}" class="${p.featured ? 'text-amber-400' : 'text-neutral-500'} font-bold">${p.featured ? '★' : '☆'}</button>
          <button data-del-proj="${p.id}" class="text-red-400 font-bold">Delete</button>
        </div>
      </div>
    `).join('');

    const statusEl = document.getElementById('email-status-label');
    statusEl.textContent = inqData.emailConfigured
      ? 'Email notifications active via .env SMTP'
      : 'Email alerts not configured yet — add SMTP_USER & SMTP_PASS (Gmail App Password) in .env';

    const items = inqData.items || [];
    document.getElementById('inquiries-list').innerHTML = items.length ? items.map(i => `
      <div class="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1">
        <div class="flex justify-between items-center gap-2">
          <span class="font-bold">${i.name} <span class="text-neutral-400 font-normal">(${i.email})</span></span>
          <div class="flex items-center gap-2">
            <button data-toggle-inq="${i.id}" class="px-2 py-0.5 rounded bg-white/10">${i.status === 'Replied' ? 'Replied ✓' : 'Mark Replied'}</button>
            <button data-del-inq="${i.id}" class="text-red-400 font-bold">Delete</button>
          </div>
        </div>
        <div class="text-neutral-400">${i.service} · ${i.budget}</div>
        <p class="text-neutral-200">${i.message}</p>
      </div>
    `).join('') : '<div class="text-neutral-500">No client inquiries yet.</div>';
  }

  document.addEventListener('click', async (e) => {
    const dp = e.target.closest('[data-del-proj]');
    if (dp) { await fetch('/api/projects/' + dp.dataset.delProj, { method: 'DELETE' }); loadAll(); return; }
    const fp = e.target.closest('[data-feat-proj]');
    if (fp) { await fetch('/api/projects/' + fp.dataset.featProj + '/feature', { method: 'PATCH' }); loadAll(); return; }
    const ti = e.target.closest('[data-toggle-inq]');
    if (ti) { await fetch('/api/inquiries/' + ti.dataset.toggleInq, { method: 'PATCH' }); loadAll(); return; }
    const di = e.target.closest('[data-del-inq]');
    if (di) { await fetch('/api/inquiries/' + di.dataset.delInq, { method: 'DELETE' }); loadAll(); }
  });

  document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: document.getElementById('pass-input').value })
    });
    if (res.ok) { checkAuth(); } else {
      const d = await res.json();
      const err = document.getElementById('login-err');
      err.textContent = d.error || 'Login failed';
      err.classList.remove('hidden');
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    location.reload();
  });

  document.getElementById('bulk-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = document.getElementById('bulk-status');
    status.textContent = 'Uploading batch...';
    status.classList.remove('hidden');
    const res = await fetch('/api/projects/bulk', { method: 'POST', body: new FormData(e.target) });
    const data = await res.json();
    if (res.ok) {
      status.textContent = `Published ${data.count} works!`;
      e.target.reset();
      loadAll();
    } else {
      status.textContent = data.error || 'Bulk upload failed';
    }
  });

  document.getElementById('upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await fetch('/api/projects', { method: 'POST', body: new FormData(e.target) });
    if (res.ok) { e.target.reset(); loadAll(); }
  });

  document.getElementById('test-email-btn').addEventListener('click', async () => {
    const label = document.getElementById('email-status-label');
    label.textContent = 'Sending test email...';
    const res = await fetch('/api/inquiries/test-email', { method: 'POST' });
    const data = await res.json();
    label.textContent = res.ok ? 'Test email sent! Check your inbox.' : `Email error: ${data.error}`;
  });

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch('/api/profile', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        availability: document.getElementById('p-availability').value.trim(),
        email: document.getElementById('p-email').value.trim(),
        whatsapp: document.getElementById('p-whatsapp').value.trim(),
        location: document.getElementById('p-location').value.trim(),
        socials: {
          behance: document.getElementById('p-behance').value.trim(),
          instagram: document.getElementById('p-instagram').value.trim()
        }
      })
    });
    loadAll();
  });

  checkAuth();
})();
