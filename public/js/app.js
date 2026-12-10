import { initGallery, escapeHtml } from './gallery.js';
import { initComponents } from './components.js';
import { initContact } from './contact.js';

const store = {
  profile: {},
  projects: [],
  featuredHero: [],
  totalAll: 0,
  totalFiltered: 0,
  page: 1,
  hasMore: false,
  categoryCounts: { All: 0 },
  activeCategory: 'All',
  activeTool: 'All',
  searchQuery: '',
  featuredOnly: false,
  viewMode: 'detailed'
};

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  const bg = type === 'error' ? 'bg-red-600' : 'bg-neutral-900 dark:bg-white dark:text-neutral-900';
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl text-xs font-semibold text-white shadow-xl ${bg}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function renderProfile() {
  const p = store.profile;
  if (p.availability) document.getElementById('hero-availability').textContent = p.availability;
  if (p.email) {
    document.getElementById('contact-email-display').textContent = p.email;
    document.getElementById('cv-email').textContent = p.email;
  }
  if (p.location) {
    document.getElementById('contact-location-display').textContent = p.location;
    document.getElementById('cv-location').textContent = p.location;
  }
  const waNum = String(p.whatsapp || '919999999999').replace(/\D/g, '');
  const waText = encodeURIComponent("Hi Nikhil, I saw your graphic design portfolio and would like to discuss a project.");
  document.getElementById('whatsapp-direct-link').href = `https://wa.me/${waNum}?text=${waText}`;

  const socials = [
    { label: 'Behance', url: p.socials?.behance },
    { label: 'Instagram', url: p.socials?.instagram },
    { label: 'LinkedIn', url: p.socials?.linkedin }
  ].filter(s => s.url);

  document.getElementById('social-links-container').innerHTML = socials.map(s => `
    <a href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer"
       class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold glass-card hover:border-[#FF4D2A]">
      <span>${escapeHtml(s.label)}</span>
      <i data-lucide="arrow-up-right" class="w-3.5 h-3.5 text-[#FF4D2A]"></i>
    </a>
  `).join('');
}

async function bootstrap() {
  const gallery = initGallery(store, showToast);
  initComponents(showToast);
  initContact(store, showToast);

  try {
    const profileRes = await fetch('/api/profile');
    if (profileRes.ok) {
      store.profile = await profileRes.json();
      renderProfile();
    }
  } catch {}
  await gallery.fetchProjects(false);
  if (window.lucide) window.lucide.createIcons();
}

bootstrap();
