const courseImages = {
  frontend: new URL('../assets/img/course-frontend.svg', import.meta.url).href,
  backend: new URL('../assets/img/course-backend.svg', import.meta.url).href,
  'ui/ux design': new URL('../assets/img/course-uiux.svg', import.meta.url).href,
  'data science': new URL('../assets/img/course-data-science.svg', import.meta.url).href,
};
const fallbackImage = new URL('../assets/img/course-preview-680.jpg', import.meta.url).href;

export class ListView {
  constructor(root, { onRetry, onClearFilters } = {}) {
    this.root = root;
    this.onRetry = onRetry;
    this.onClearFilters = onClearFilters;
  }

  renderLoading(count = 6) {
    this.root.setAttribute('aria-busy', 'true');
    this.root.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <li class="course-grid__item">
          <article class="course-card course-card--skeleton" aria-hidden="true">
            <div class="course-card__skeleton-img"></div>
            <div class="course-card__body">
              <div class="course-card__skeleton-line course-card__skeleton-line--short"></div>
              <div class="course-card__skeleton-line"></div>
              <div class="course-card__skeleton-line course-card__skeleton-line--medium"></div>
            </div>
          </article>
        </li>
      `,
      )
      .join('');
  }

  renderError(message) {
    this.root.setAttribute('aria-busy', 'false');
    this.root.innerHTML = `
      <li class="course-grid__state" role="alert">
        <p>${message}</p>
        <button class="button button--primary" type="button" data-action="retry">Try again</button>
      </li>
    `;
    this.root
      .querySelector('[data-action="retry"]')
      ?.addEventListener('click', () => this.onRetry?.());
  }

  renderEmpty() {
    this.root.setAttribute('aria-busy', 'false');
    this.root.innerHTML = `
      <li class="course-grid__state">
        <h3>No courses found</h3>
        <p>Try adjusting your search or filters.</p>
        <button class="button button--primary" type="button" data-action="clear">Clear filters</button>
      </li>
    `;
    this.root
      .querySelector('[data-action="clear"]')
      ?.addEventListener('click', () => this.onClearFilters?.());
  }

  render(items) {
    this.root.setAttribute('aria-busy', 'false');
    if (!items.length) {
      this.renderEmpty();
      return;
    }

    this.root.innerHTML = items.map((item) => this.cardTemplate(item)).join('');
  }

  cardTemplate(item) {
    const instructorName = item.instructor?.name ?? 'Codeva Instructor';
    const category = item.category.trim().toLowerCase();
    const image = courseImages[category] ?? fallbackImage;
    return `
      <li class="course-grid__item">
        <article class="course-card" data-id="${item.id}">
          <img class="course-card__img" src="${image}" width="680" height="360" alt="" loading="lazy">
          <div class="course-card__body">
            <span class="course-card__category">${item.category.toUpperCase()}</span>
            <h3 class="course-card__title">
              <a class="course-card__link" href="details.html?id=${item.id}">${item.title}</a>
            </h3>
            <p class="course-card__author">by ${instructorName}</p>
            <div class="course-card__meta">
              <span class="course-card__rating">&#9733; ${item.rating}</span>
              <span class="course-card__duration">${item.durationWeeks} weeks &middot; ${item.level}</span>
            </div>
            <a class="button button--primary course-card__button" href="details.html?id=${item.id}">View course</a>
          </div>
        </article>
      </li>
    `;
  }
}