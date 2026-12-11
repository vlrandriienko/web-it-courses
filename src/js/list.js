import { ItemService } from '../services/ItemService.js';
import { ListView } from '../views/ListView.js';
import { Paginator } from '../components/Paginator.js';
import { FilterDropdown } from '../components/FilterDropdown.js';
import { HashRouter } from '../router/HashRouter.js';
import { instructorImages } from '../data/instructorImages.js';
import { renderStars } from '../utils/renderStars.js';

const service = new ItemService();
const introSection = document.querySelector('.courses-intro');
const gridSection = document.querySelector('.courses-grid-section');
const hashViewEl = document.querySelector('#hash-view');
const gridEl = document.querySelector('.course-grid');
const statusBox = document.querySelector('#catalog-status');
const paginationEl = document.querySelector('#pagination');
const searchInput = document.querySelector('#search-q');
const levelSelect = document.querySelector('#filter-level');
const sortSelect = document.querySelector('#sort-by');
const filterDropdowns = [levelSelect, sortSelect]
  .filter(Boolean)
  .map((select) => new FilterDropdown(select));
const categoryButtons = document.querySelectorAll('[data-category]');
let router;
let listRequestId = 0;
let itemRequestId = 0;
const LIKED_COURSES_STORAGE_KEY = 'codeva:liked';

function showLikeStorageError(message) {
  if (!statusBox) return;
  statusBox.textContent = message;
  statusBox.classList.add('form-status--error');
}

function readLikedCourseIds() {
  try {
    const savedIds = JSON.parse(window.localStorage.getItem(LIKED_COURSES_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(savedIds)) {
      throw new TypeError('Saved liked courses must be an array.');
    }
    if (savedIds.some((id) => typeof id !== 'string' && typeof id !== 'number')) {
      throw new TypeError('Saved liked courses contain an invalid course ID.');
    }
    return new Set(savedIds.map(String));
  } catch (error) {
    console.error('Unable to read liked courses from localStorage.', error);
    showLikeStorageError('Could not load saved likes from this browser.');
    return new Set();
  }
}

const likedCourseIds = readLikedCourseIds();

function persistLikedCourseIds() {
  try {
    window.localStorage.setItem(
      LIKED_COURSES_STORAGE_KEY,
      JSON.stringify([...likedCourseIds]),
    );
    return true;
  } catch (error) {
    console.error('Unable to save liked courses to localStorage.', error);
    showLikeStorageError('Your like was saved, but could not be remembered in this browser.');
    return false;
  }
}

function readState() {
  const rawHash = window.location.hash.slice(1);
  const queryIndex = rawHash.indexOf('?');
  const query = queryIndex >= 0
    ? rawHash.slice(queryIndex + 1)
    : window.location.search.slice(1);
  const params = new URLSearchParams(query);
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

function stateQuery(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.level) params.set('level', state.level);
  if (state.sort !== 'rating') params.set('sort', state.sort);
  if (state.order !== 'desc') params.set('order', state.order);
  if (state.page > 1) params.set('page', String(state.page));
  return params.toString();
}

function listHash(state) {
  const query = stateQuery(state);
  return `#/list${query ? `?${query}` : ''}`;
}

function writeState(nextState) {
  const nextUrl = `${window.location.pathname}${listHash(nextState)}`;
  window.history.pushState(null, '', nextUrl);
  router?.resolve();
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

function showCatalogView() {
  itemRequestId += 1;
  if (introSection) introSection.hidden = false;
  if (gridSection) gridSection.hidden = false;
  if (hashViewEl) {
    hashViewEl.hidden = true;
    hashViewEl.innerHTML = '';
  }
}

function showHashView(html) {
  if (introSection) introSection.hidden = true;
  if (gridSection) gridSection.hidden = true;
  if (hashViewEl) {
    hashViewEl.hidden = false;
    hashViewEl.innerHTML = html;
  }
}

const listView = new ListView(gridEl, {
  isLiked: (id) => likedCourseIds.has(String(id)),
  onRetry: () => load(),
  onClearFilters: () => {
    state = { q: '', category: '', level: '', sort: 'rating', order: 'desc', page: 1, limit: 6 };
    writeState(state);
  },
});

const paginator = new Paginator(paginationEl, {
  onChange: (nextPage) => {
    state = { ...state, page: nextPage };
    writeState(state);
    gridEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
});

async function load() {
  const requestId = ++listRequestId;
  showCatalogView();
  if (!gridEl) return;
  if (statusBox) {
    statusBox.textContent = '';
    statusBox.classList.remove('form-status--error');
  }
  listView.renderLoading(state.limit);
  try {
    const result = await service.getList(state);
    if (requestId !== listRequestId) return;
    listView.render(result.items);
    paginator.render(result);
    if (statusBox && result.warning) {
      statusBox.textContent = result.warning;
      statusBox.classList.add('form-status--error');
    }
  } catch (error) {
    if (requestId !== listRequestId) return;
    listView.renderError(error.message);
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

async function mountItemDetails(id) {
  const requestId = ++itemRequestId;
  listRequestId += 1;
  showHashView('<p class="course-section__text">Loading course details...</p>');
  try {
    const course = await service.getById(id);
    if (requestId !== itemRequestId) return;
    const category = escapeHtml(course.category?.toUpperCase());
    const title = escapeHtml(course.title);
    const description = escapeHtml(course.subtitle ?? course.description);
    const level = String(course.level ?? '');
    const levelLabel = escapeHtml(level ? `${level[0].toUpperCase()}${level.slice(1)}` : '');
    const instructorName = escapeHtml(course.instructor?.name ?? 'Codeva Instructor');
    const instructorRole = course.instructor?.role
      ? `<p class="instructor-card__role">${escapeHtml(course.instructor.role)}</p>`
      : '';
    const instructorBio = course.instructor?.bio
      ? `<p class="instructor-card__bio">${escapeHtml(course.instructor.bio)}</p>`
      : '';
    const instructorImage = instructorImages[course.instructor?.id ?? course.instructorId];
    const outcomesHtml = (course.outcomes ?? [])
      .map((item) => `<li class="outcomes-list__item">&#10003; ${escapeHtml(item)}</li>`)
      .join('');
    const instructorHtml = course.instructor?.name
      ? `
        <section class="course-section" aria-labelledby="item-instructor-title">
          <h2 class="course-section__title" id="item-instructor-title">Instructor</h2>
          <article class="instructor-card course-section__instructor">
            ${instructorImage ? `
              <picture class="instructor-card__picture">
                <img class="instructor-card__avatar" src="${instructorImage}" width="80" height="80" alt="" loading="lazy">
              </picture>
            ` : ''}
            <div class="instructor-card__info">
              <h3 class="instructor-card__name">${instructorName}</h3>
              ${instructorRole}
              ${instructorBio}
            </div>
          </article>
        </section>
      `
      : '';
    const reviewsHtml = (course.reviews ?? [])
      .map((review) => {
        const rating = escapeHtml(review.rating);
        return `
          <li class="reviews-grid__item">
            <blockquote class="review-card">
              <p class="review-card__rating">
                <span role="img" aria-label="${rating} out of 5 stars">${renderStars(review.rating)}</span>
              </p>
              <p class="review-card__text">&ldquo;${escapeHtml(review.text)}&rdquo;</p>
              <footer class="review-card__author">&mdash; ${escapeHtml(review.author)}</footer>
            </blockquote>
          </li>
        `;
      })
      .join('');
    const reviewsSectionHtml = reviewsHtml
      ? `
        <section class="course-section" aria-labelledby="item-reviews-title">
          <h2 class="course-section__title" id="item-reviews-title">Student reviews</h2>
          <ul class="reviews-grid">${reviewsHtml}</ul>
        </section>
      `
      : '';
    const fallbackNotice = course.isFallback
      ? '<p class="form-status form-status--error" role="status">The course API is unavailable. Showing saved course information.</p>'
      : '';

    showHashView(`
      ${fallbackNotice}
      <div class="course-hero">
        <div class="course-hero__main">
          <a class="course-hero__back" href="${listHash(state)}">&larr; Back to courses</a>
          <span class="course-hero__category">${category}</span>
          <h1 class="course-hero__title">${title}</h1>
          <p class="course-hero__subtitle">${description}</p>
          <p class="course-card__author">by ${instructorName}</p>
          <dl class="course-meta">
            <dd class="course-meta__item">&#9733; ${escapeHtml(course.rating)}</dd>
            <dd class="course-meta__item">${escapeHtml(course.durationWeeks)} weeks</dd>
            ${levelLabel ? `<dd class="course-meta__item">${levelLabel}</dd>` : ''}
          </dl>
        </div>
        <aside class="course-cta-card">
          <h2 class="course-cta-card__title">Ready to start?</h2>
          <p class="course-cta-card__text">Enroll in this course and build practical skills.</p>
          <a class="button button--primary course-cta-card__button" href="form.html?courseId=${encodeURIComponent(course.id)}">Enroll now</a>
        </aside>
      </div>
      <section class="course-section">
        <h2 class="course-section__title">About this course</h2>
        <p class="course-section__text">${escapeHtml(course.description)}</p>
      </section>
      ${outcomesHtml ? `
        <section class="course-section">
          <h2 class="course-section__title">What you'll learn</h2>
          <ul class="outcomes-list">${outcomesHtml}</ul>
        </section>
      ` : ''}
      ${instructorHtml}
      ${reviewsSectionHtml}
    `);
  } catch (error) {
    if (requestId !== itemRequestId) return;
    if (error.message === 'Course not found') {
      renderRouteNotFound(`/item/${id}`);
      return;
    }

    showHashView(`
      <section class="course-section" role="alert">
        <h1 class="course-hero__title">Unable to load course</h1>
        <p class="course-section__text">${escapeHtml(error.message)}</p>
        <a class="button button--primary" href="${listHash(state)}">Back to catalog</a>
      </section>
    `);
  }
}

function renderRouteNotFound(path = '') {
  itemRequestId += 1;
  listRequestId += 1;
  showHashView(`
    <section class="course-section" role="alert">
      <h1 class="course-hero__title">Page not found</h1>
      <p class="course-section__text">No route matches "${escapeHtml(path)}".</p>
      <a class="button button--primary" href="${listHash(state)}">Back to catalog</a>
    </section>
  `);
}

let debounceTimer;
searchInput?.addEventListener('input', (event) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    state = { ...state, q: event.target.value.trim(), page: 1 };
    writeState(state);
  }, 300);
});

categoryButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    state = { ...state, category: btn.dataset.category ?? '', page: 1 };
    writeState(state);
  });
});

levelSelect?.addEventListener('change', (event) => {
  state = { ...state, level: event.target.value, page: 1 };
  writeState(state);
});

sortSelect?.addEventListener('change', (event) => {
  const [sort, order] = event.target.value.split('-');
  state = { ...state, sort, order, page: 1 };
  writeState(state);
});

router = new HashRouter(
  [
    {
      path: '/list',
      handler: () => {
        state = readState();
        syncControls();
        load();
      },
    },
    {
      path: '/item/:id',
      handler: (id) => mountItemDetails(id),
    },
  ],
  { notFound: (path) => renderRouteNotFound(path) },
);

gridEl?.addEventListener('click', async (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('button[data-action="like"]');
  if (!(button instanceof HTMLButtonElement)) return;

  const card = button.closest('[data-id]');
  const id = card?.dataset.id;
  if (!id) return;

  const parsedLikes = Number(button.dataset.likes);
  const previous = Number.isFinite(parsedLikes) && parsedLikes >= 0 ? parsedLikes : 0;
  const wasLiked = button.dataset.liked === 'true';
  const isLiked = !wasLiked;
  const next = Math.max(0, previous + (isLiked ? 1 : -1));

  button.disabled = true;
  button.dataset.liked = String(isLiked);
  button.dataset.likes = String(next);
  button.classList.toggle('course-card__like--active', isLiked);
  button.setAttribute('aria-pressed', String(isLiked));
  button.setAttribute('aria-label', `${isLiked ? 'Unlike' : 'Like'} this course`);
  button.innerHTML = isLiked ? '&hearts;' : '&#9825;';
  if (isLiked) {
    likedCourseIds.add(String(id));
  } else {
    likedCourseIds.delete(String(id));
  }
  if (statusBox) {
    statusBox.textContent = '';
    statusBox.classList.remove('form-status--error');
  }

  try {
    const updated = await service.setLikes(id, next);
    const confirmedLikes = Number(updated.likes);
    if (!Number.isFinite(confirmedLikes)) {
      throw new Error('The server returned an invalid like count.');
    }
    button.dataset.likes = String(confirmedLikes);
    persistLikedCourseIds();
  } catch {
    if (wasLiked) {
      likedCourseIds.add(String(id));
    } else {
      likedCourseIds.delete(String(id));
    }
    button.dataset.liked = String(wasLiked);
    button.dataset.likes = String(previous);
    button.classList.toggle('course-card__like--active', wasLiked);
    button.setAttribute('aria-pressed', String(wasLiked));
    button.setAttribute('aria-label', `${wasLiked ? 'Unlike' : 'Like'} this course`);
    button.innerHTML = wasLiked ? '&hearts;' : '&#9825;';
    if (statusBox) {
      statusBox.textContent = 'Could not save your like. Please try again.';
      statusBox.classList.add('form-status--error');
    }
  } finally {
    button.disabled = false;
  }
});
