export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initGallery(store, showToast) {
  let activeModalId = null;
  let activeSlideIdx = 0;

  async function fetchProjects(append = false) {
    if (!append) store.page = 1;
    const params = new URLSearchParams({
      page: String(store.page),
      limit: String(store.viewMode === 'compact' ? 20 : 12),
      category: store.activeCategory,
      tool: store.activeTool,
      q: store.searchQuery.trim(),
      featuredOnly: String(store.featuredOnly)
    });

    try {
      const res = await fetch(`/api/projects?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      store.projects = append ? [...store.projects, ...data.items] : data.items;
      store.featuredHero = data.featuredHero || [];
      store.totalAll = data.totalAll || 0;
      store.totalFiltered = data.totalFiltered || 0;
      store.hasMore = Boolean(data.hasMore);
      store.categoryCounts = data.categoryCounts || { All: 0 };

      renderHeroBento();
      renderFilters();
      renderProjects();
    } catch {
      showToast('Could not load projects from server.', 'error');
    }
  }

  function renderHeroBento() {
    const picks = (store.featuredHero.length >= 3 ? store.featuredHero : store.projects).slice(0, 3);
    const container = document.getElementById('hero-bento');
    if (!picks.length) { container.innerHTML = ''; return; }
    const [first, second = first, third = first] = picks;

    container.innerHTML = `
      <button type="button" data-open-project="${escapeHtml(first.id)}" class="project-card col-span-12 sm:col-span-7 relative rounded-3xl overflow-hidden glass-card text-left group aspect-[4/3] sm:aspect-auto sm:h-72">
        <img src="${escapeHtml(first.image)}" alt="${escapeHtml(first.title)}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent p-4 flex flex-col justify-end">
          <span class="text-[10px] font-bold uppercase tracking-wider text-[#FF4D2A]">${escapeHtml(first.category)}</span>
          <span class="text-white font-bold text-sm leading-snug mt-0.5">${escapeHtml(first.title)}</span>
        </div>
      </button>
      <div class="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3">
        <button type="button" data-open-project="${escapeHtml(second.id)}" class="project-card relative rounded-3xl overflow-hidden glass-card text-left group h-36 sm:h-[138px]">
          <img src="${escapeHtml(second.image)}" alt="${escapeHtml(second.title)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent p-3 flex flex-col justify-end">
            <span class="text-white font-bold text-xs line-clamp-1">${escapeHtml(second.title)}</span>
          </div>
        </button>
        <button type="button" data-open-project="${escapeHtml(third.id)}" class="project-card relative rounded-3xl overflow-hidden glass-card text-left group h-36 sm:h-[138px]">
          <img src="${escapeHtml(third.image)}" alt="${escapeHtml(third.title)}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent p-3 flex flex-col justify-end">
            <span class="text-white font-bold text-xs line-clamp-1">${escapeHtml(third.title)}</span>
          </div>
        </button>
      </div>
    `;
  }

  function renderFilters() {
    const cats = Object.keys(store.categoryCounts);
    document.getElementById('category-filters').innerHTML = cats.map(cat => {
      const active = store.activeCategory === cat;
      const count = store.categoryCounts[cat] || 0;
      return `<button type="button" data-cat="${escapeHtml(cat)}" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
        active
          ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
          : 'glass-card text-neutral-700 dark:text-neutral-300 hover:border-[#FF4D2A]'
      }">${escapeHtml(cat)} <span class="opacity-60 ml-0.5">(${count})</span></button>`;
    }).join('');
  }

  function renderProjects() {
    document.getElementById('stat-project-count').textContent = `${store.totalAll}+ Works`;
    document.getElementById('gallery-showing-label').textContent = `Showing ${store.projects.length} of ${store.totalFiltered} works`;

    const grid = document.getElementById('projects-grid');
    const empty = document.getElementById('projects-empty');
    const loadMoreWrap = document.getElementById('load-more-wrap');
    loadMoreWrap.classList.toggle('hidden', !store.hasMore);

    if (!store.projects.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    if (store.viewMode === 'compact') {
      grid.className = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4';
      grid.innerHTML = store.projects.map(p => `
        <button type="button" data-open-project="${escapeHtml(p.id)}" class="project-card relative aspect-square rounded-2xl overflow-hidden glass-card text-left group">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end">
            <span class="text-[10px] font-bold uppercase text-[#FF4D2A]">${escapeHtml(p.category)}</span>
            <span class="text-xs font-bold text-white line-clamp-2">${escapeHtml(p.title)}</span>
          </div>
        </button>
      `).join('');
    } else {
      grid.className = 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5';
      grid.innerHTML = store.projects.map(p => {
        const slideCount = Array.isArray(p.gallery) && p.gallery.length ? p.gallery.length : 1;
        return `
          <article class="project-card group rounded-3xl overflow-hidden glass-card flex flex-col justify-between hover:shadow-xl transition-all">
            <div>
              <div class="relative aspect-[4/3] overflow-hidden bg-neutral-200 dark:bg-neutral-900 cursor-pointer" data-open-project="${escapeHtml(p.id)}">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" class="w-full h-full object-cover" />
                <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span class="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-black/70 text-white backdrop-blur-sm">${escapeHtml(p.category)}</span>
                  ${slideCount > 1 ? `<span class="px-2 py-1 rounded-lg text-[10px] font-bold bg-black/70 text-white backdrop-blur-sm">${slideCount} Slides</span>` : ''}
                </div>
              </div>
              <div class="p-4 sm:p-5 space-y-2">
                <h3 class="font-bold text-base leading-snug cursor-pointer hover:text-[#FF4D2A] transition-colors" data-open-project="${escapeHtml(p.id)}">${escapeHtml(p.title)}</h3>
                <p class="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">${escapeHtml(p.brief)}</p>
              </div>
            </div>
            <div class="px-4 sm:px-5 pb-4 pt-2 flex items-center justify-between gap-2 border-t border-neutral-200/60 dark:border-neutral-800/70">
              <div class="flex flex-wrap gap-1.5">
                ${(p.tools || []).map(t => `<span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/70 dark:bg-neutral-800/80 border border-neutral-200/70 dark:border-neutral-700">${escapeHtml(t)}</span>`).join('')}
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <button type="button" data-like-project="${escapeHtml(p.id)}" class="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#FF4D2A]">
                  <i data-lucide="heart" class="w-3.5 h-3.5"></i><span>${p.likes || 0}</span>
                </button>
                <button type="button" data-open-project="${escapeHtml(p.id)}" class="text-xs font-bold hover:text-[#FF4D2A]">View →</button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function renderModalSlide() {
    const p = [...store.projects, ...store.featuredHero].find(x => x.id === activeModalId);
    if (!p) return;
    const slides = Array.isArray(p.gallery) && p.gallery.length ? p.gallery : [p.image];
    activeSlideIdx = (activeSlideIdx + slides.length) % slides.length;
    document.getElementById('modal-image').src = slides[activeSlideIdx];
    document.getElementById('modal-slide-counter').textContent = `${activeSlideIdx + 1} / ${slides.length}`;
    const hasMulti = slides.length > 1;
    document.getElementById('modal-prev-slide').classList.toggle('hidden', !hasMulti);
    document.getElementById('modal-next-slide').classList.toggle('hidden', !hasMulti);
    const thumbs = document.getElementById('modal-thumbs');
    thumbs.classList.toggle('hidden', !hasMulti);
    if (hasMulti) {
      thumbs.innerHTML = slides.map((src, i) => `
        <button type="button" data-slide-idx="${i}" class="w-16 h-12 rounded-xl overflow-hidden border-2 shrink-0 ${i === activeSlideIdx ? 'border-[#FF4D2A]' : 'border-transparent opacity-65'}">
          <img src="${escapeHtml(src)}" alt="Slide ${i + 1}" class="w-full h-full object-cover" />
        </button>
      `).join('');
    }
  }

  function openModal(id) {
    const p = [...store.projects, ...store.featuredHero].find(x => x.id === id);
    if (!p) return;
    activeModalId = id;
    activeSlideIdx = 0;
    document.getElementById('modal-category').textContent = p.category;
    document.getElementById('modal-title').textContent = p.title;
    document.getElementById('modal-meta').textContent = `Role: Graphic Designer · Year: ${p.year || '2026'}`;
    document.getElementById('modal-brief').textContent = p.brief || '';
    document.getElementById('modal-approach').textContent = p.approach || '';
    document.getElementById('modal-like-count').textContent = p.likes || 0;
    document.getElementById('modal-tools').innerHTML = (p.tools || []).map(t => `<span class="px-3 py-1 rounded-xl text-xs font-bold glass-card">${escapeHtml(t)}</span>`).join('');
    document.getElementById('modal-deliverables').innerHTML = (p.deliverables || ['Final Artwork']).map(d => `<span class="px-3 py-1 rounded-lg text-xs font-medium bg-neutral-200/70 dark:bg-neutral-800">${escapeHtml(d)}</span>`).join('');
    renderModalSlide();
    document.getElementById('project-modal').classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
  }

  async function likeProject(id) {
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}/like`, { method: 'PATCH' });
      if (res.ok) {
        const updated = await res.json();
        const item = store.projects.find(p => p.id === id);
        if (item) item.likes = updated.likes;
        renderProjects();
        if (activeModalId === id) document.getElementById('modal-like-count').textContent = updated.likes;
      }
    } catch { showToast('Could not update like', 'error'); }
  }

  // Controls
  document.addEventListener('click', (e) => {
    const slideBtn = e.target.closest('[data-slide-idx]');
    if (slideBtn) { activeSlideIdx = Number(slideBtn.dataset.slideIdx); renderModalSlide(); return; }
    const openBtn = e.target.closest('[data-open-project]');
    if (openBtn) { openModal(openBtn.dataset.openProject); return; }
    const likeBtn = e.target.closest('[data-like-project]');
    if (likeBtn) { e.stopPropagation(); likeProject(likeBtn.dataset.likeProject); return; }
    const catBtn = e.target.closest('[data-cat]');
    if (catBtn) { store.activeCategory = catBtn.dataset.cat; fetchProjects(false); }
  });

  document.getElementById('tool-filter').addEventListener('change', (e) => { store.activeTool = e.target.value; fetchProjects(false); });
  let searchTimer = null;
  document.getElementById('project-search').addEventListener('input', (e) => {
    store.searchQuery = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => fetchProjects(false), 220);
  });

  document.getElementById('featured-only-btn').addEventListener('click', (e) => {
    store.featuredOnly = !store.featuredOnly;
    e.currentTarget.classList.toggle('bg-[#FF4D2A]', store.featuredOnly);
    e.currentTarget.classList.toggle('text-white', store.featuredOnly);
    fetchProjects(false);
  });

  document.getElementById('view-detailed-btn').addEventListener('click', () => {
    store.viewMode = 'detailed';
    document.getElementById('view-detailed-btn').classList.add('bg-neutral-900', 'text-white', 'dark:bg-white', 'dark:text-neutral-900');
    document.getElementById('view-compact-btn').classList.remove('bg-neutral-900', 'text-white', 'dark:bg-white', 'dark:text-neutral-900');
    fetchProjects(false);
  });

  document.getElementById('view-compact-btn').addEventListener('click', () => {
    store.viewMode = 'compact';
    document.getElementById('view-compact-btn').classList.add('bg-neutral-900', 'text-white', 'dark:bg-white', 'dark:text-neutral-900');
    document.getElementById('view-detailed-btn').classList.remove('bg-neutral-900', 'text-white', 'dark:bg-white', 'dark:text-neutral-900');
    fetchProjects(false);
  });

  document.getElementById('load-more-btn').addEventListener('click', () => {
    store.page += 1;
    fetchProjects(true);
  });

  document.getElementById('clear-filters-btn').addEventListener('click', () => {
    store.activeCategory = 'All'; store.activeTool = 'All'; store.searchQuery = ''; store.featuredOnly = false;
    document.getElementById('tool-filter').value = 'All';
    document.getElementById('project-search').value = '';
    document.getElementById('featured-only-btn').classList.remove('bg-[#FF4D2A]', 'text-white');
    fetchProjects(false);
  });

  document.getElementById('close-project-modal').addEventListener('click', () => document.getElementById('project-modal').classList.add('hidden'));
  document.getElementById('project-modal').addEventListener('click', (e) => { if (e.target.id === 'project-modal') document.getElementById('project-modal').classList.add('hidden'); });
  document.getElementById('modal-prev-slide').addEventListener('click', () => { activeSlideIdx -= 1; renderModalSlide(); });
  document.getElementById('modal-next-slide').addEventListener('click', () => { activeSlideIdx += 1; renderModalSlide(); });
  document.getElementById('modal-like-btn').addEventListener('click', () => { if (activeModalId) likeProject(activeModalId); });
  document.getElementById('modal-inquire-btn').addEventListener('click', () => {
    const p = [...store.projects, ...store.featuredHero].find(x => x.id === activeModalId);
    document.getElementById('project-modal').classList.add('hidden');
    if (p) document.getElementById('inq-message').value = `Hi Nikhil, I loved "${p.title}" and would like to discuss a similar ${p.category} project.`;
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  });

  return { fetchProjects };
}
