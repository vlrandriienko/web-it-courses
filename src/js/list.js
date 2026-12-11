import { ItemService } from '../services/ItemService.js';
import { ListView } from '../views/ListView.js';
import { Paginator } from '../components/Paginator.js';
import { FilterDropdown } from '../components/FilterDropdown.js';

const service = new ItemService();
const gridEl = document.querySelector('.course-grid');
const paginationEl = document.querySelector('#pagination');
const searchInput = document.querySelector('#search-q');
const levelSelect = document.querySelector('#filter-level');
const sortSelect = document.querySelector('#sort-by');
const filterDropdowns = [levelSelect, sortSelect]
  .filter(Boolean)
  .map((select) => new FilterDropdown(select));
const categoryButtons = document.querySelectorAll('[data-category]');

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    level: params.get('level') ?? '',
    sort: params.get('sort') ?? 'rating',
    order: params.get('order') ?? 'desc',
    page: Number(params.get('page') ?? 1),
    limit: 6,
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.level) params.set('level', state.level);
  if (state.sort !== 'rating') params.set('sort', state.sort);
  if (state.order !== 'desc') params.set('order', state.order);
  if (state.page > 1) params.set('page', String(state.page));

  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.pushState(null, '', nextUrl);
}

let state = readState();

function syncControls() {
  if (searchInput) searchInput.value = state.q;
  if (levelSelect) levelSelect.value = state.level;
  if (sortSelect) sortSelect.value = `${state.sort}-${state.order}`;
  filterDropdowns.forEach((dropdown) => dropdown.sync());

  categoryButtons.forEach((btn) => {
    const isActive = btn.dataset.category === state.category;
    btn.classList.toggle('filters__btn--active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

const listView = new ListView(gridEl, {
  onRetry: () => load(),
  onClearFilters: () => {
    state = { q: '', category: '', level: '', sort: 'rating', order: 'desc', page: 1, limit: 6 };
    writeState(state);
    syncControls();
    load();
  },
});

const paginator = new Paginator(paginationEl, {
  onChange: (nextPage) => {
    state = { ...state, page: nextPage };
    writeState(state);
    load();
    gridEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
});

async function load() {
  if (!gridEl) return;
  listView.renderLoading(state.limit);
  try {
    const result = await service.getList(state);
    listView.render(result.items);
    paginator.render(result);
  } catch (error) {
    listView.renderError(error.message);
  }
}

let debounceTimer;
searchInput?.addEventListener('input', (event) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    state = { ...state, q: event.target.value.trim(), page: 1 };
    writeState(state);
    load();
  }, 300);
});

categoryButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state = { ...state, category: btn.dataset.category ?? '', page: 1 };
    writeState(state);
    syncControls();
    load();
  });
});

levelSelect?.addEventListener('change', (event) => {
  state = { ...state, level: event.target.value, page: 1 };
  writeState(state);
  load();
});

sortSelect?.addEventListener('change', (event) => {
  const [sort, order] = event.target.value.split('-');
  state = { ...state, sort, order, page: 1 };
  writeState(state);
  load();
});

window.addEventListener('popstate', () => {
  state = readState();
  syncControls();
  load();
});

syncControls();
load();