import { escapeHtml } from './gallery.js';

const FAQS = [
  { q: 'What file formats will I receive when a project is finished?', a: 'You receive high-resolution print-ready PDFs (CMYK with bleed), transparent PNG/SVG exports, editable source files (.AI / .PSD), or shared editable Canva template links.' },
  { q: 'How many revision rounds are included?', a: 'Every project includes 2 to 3 structured revision rounds so we can fine-tune typography, colors, and layout details before final delivery.' },
  { q: 'What is your typical turnaround time?', a: 'Single posters or social media creatives take 1–2 days; complete brand identity or packaging systems take 4–7 days. Express delivery is available on request.' },
  { q: 'Are you available for full-time or remote junior graphic designer roles?', a: 'Yes! I am open to both freelance client projects and full-time/remote Junior Graphic Designer roles.' }
];

export function initComponents(showToast) {
  let estimatorSpeed = 'standard';
  let openFaq = 0;

  // Persistent Dark Mode
  try {
    const saved = localStorage.getItem('nk_theme');
    if (saved === 'dark') document.documentElement.classList.add('dark');
  } catch {}

  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('nk_theme', isDark ? 'dark' : 'light'); } catch {}
    if (window.lucide) window.lucide.createIcons();
  });

  // Mobile Menu
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-nav').classList.toggle('hidden');
  });
  document.querySelectorAll('.mobile-nav-link').forEach(a => {
    a.addEventListener('click', () => document.getElementById('mobile-nav').classList.add('hidden'));
  });

  // Before / After Slider (Smooth 60fps button glide + instant manual drag)
const baClip = document.getElementById('ba-before-clip');
const baDivider = document.getElementById('ba-divider');
const baSlider = document.getElementById('ba-slider');
let currentPct = 50;
let animFrameId = null;

function applyBeforeAfter(pct) {
  currentPct = Math.max(0, Math.min(100, Number(pct)));
  baClip.style.clipPath = `inset(0% ${100 - currentPct}% 0% 0%)`;
  baDivider.style.left = `${currentPct}%`;
  baSlider.value = currentPct;
}

function animateBeforeAfter(targetPct, duration = 450) {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  const startPct = currentPct;
  const target = Math.max(0, Math.min(100, Number(targetPct)));
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3); // smooth ease-out
    applyBeforeAfter(startPct + (target - startPct) * eased);
    if (progress < 1) {
      animFrameId = requestAnimationFrame(step);
    } else {
      animFrameId = null;
    }
  }
  animFrameId = requestAnimationFrame(step);
}

// Instant manual drag (cancels any running button glide)
baSlider.addEventListener('input', (e) => {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }
  applyBeforeAfter(e.target.value);
});

// Smooth animated preset buttons
document.querySelectorAll('.ba-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    animateBeforeAfter(btn.dataset.baPreset);
    document.querySelectorAll('.ba-preset-btn').forEach(b => {
      b.className = b === btn
        ? 'ba-preset-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 transition-colors'
        : 'ba-preset-btn px-3 py-1.5 rounded-xl text-xs font-bold glass-card hover:border-[#FF4D2A] transition-colors';
    });
  });
});

  // Scope Estimator
  function updateEstimator() {
    const checked = Array.from(document.querySelectorAll('.estimator-cb:checked'));
    if (!checked.length) {
      document.getElementById('est-price').textContent = 'Select a service';
      document.getElementById('est-days').textContent = '—';
      return;
    }
    let min = 0, max = 0, days = 0;
    checked.forEach(cb => {
      min += Number(cb.dataset.min || 0);
      max += Number(cb.dataset.max || 0);
      days += Number(cb.dataset.days || 0);
    });
    if (estimatorSpeed === 'express') {
      min = Math.round(min * 1.25);
      max = Math.round(max * 1.25);
      days = Math.max(1, Math.ceil(days * 0.6));
    }
    document.getElementById('est-price').textContent = `₹${min.toLocaleString('en-IN')} – ₹${max.toLocaleString('en-IN')}`;
    document.getElementById('est-days').textContent = `${days} ${days === 1 ? 'Day' : 'Days'}`;
  }
  document.querySelectorAll('.estimator-cb').forEach(cb => cb.addEventListener('change', updateEstimator));
  document.querySelectorAll('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      estimatorSpeed = btn.dataset.speed;
      document.querySelectorAll('.speed-btn').forEach(b => {
        const active = b.dataset.speed === estimatorSpeed;
        b.classList.toggle('bg-[#FF4D2A]', active);
        b.classList.toggle('text-white', active);
        b.classList.toggle('bg-white/10', !active);
        b.classList.toggle('text-neutral-300', !active);
      });
      updateEstimator();
    });
  });
  document.getElementById('apply-estimate-btn').addEventListener('click', () => {
    const services = Array.from(document.querySelectorAll('.estimator-cb:checked')).map(c => c.value);
    if (!services.length) { showToast('Select at least one service first.', 'error'); return; }
    document.getElementById('inq-service').value = 'Custom Bundle';
    document.getElementById('inq-budget').value = document.getElementById('est-price').textContent;
    document.getElementById('inq-message').value = `Hi Nikhil, I'd like to inquire about: ${services.join(', ')} (${estimatorSpeed === 'express' ? 'Express' : 'Standard'} turnaround, est. ${document.getElementById('est-days').textContent}).`;
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    showToast('Scope pre-filled in Contact form!');
  });
  updateEstimator();

  // FAQ
  function renderFaq() {
    document.getElementById('faq-list').innerHTML = FAQS.map((item, idx) => `
      <div class="rounded-2xl glass-card overflow-hidden">
        <button type="button" data-faq-idx="${idx}" class="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm hover:text-[#FF4D2A]">
          <span>${escapeHtml(item.q)}</span>
          <i data-lucide="${openFaq === idx ? 'minus' : 'plus'}" class="w-4 h-4 text-[#FF4D2A] shrink-0"></i>
        </button>
        <div class="${openFaq === idx ? 'block' : 'hidden'} px-5 pb-4 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-200/50 dark:border-neutral-800/60 pt-3">
          ${escapeHtml(item.a)}
        </div>
      </div>
    `).join('');
    if (window.lucide) window.lucide.createIcons();
  }
  document.getElementById('faq-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-faq-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.faqIdx);
    openFaq = openFaq === idx ? -1 : idx;
    renderFaq();
  });
  renderFaq();

  // CV Modal
  document.getElementById('open-cv-btn').addEventListener('click', () => document.getElementById('cv-modal').classList.remove('hidden'));
  document.getElementById('close-cv-modal').addEventListener('click', () => document.getElementById('cv-modal').classList.add('hidden'));
  document.getElementById('cv-modal').addEventListener('click', (e) => { if (e.target.id === 'cv-modal') document.getElementById('cv-modal').classList.add('hidden'); });
  document.getElementById('print-cv-btn').addEventListener('click', () => window.print());
}
