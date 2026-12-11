const previewImages = {
  webp340: new URL('../assets/img/course-preview-340.webp', import.meta.url).href,
  webp680: new URL('../assets/img/course-preview-680.webp', import.meta.url).href,
  webp1360: new URL('../assets/img/course-preview-1360.webp', import.meta.url).href,
  jpg340: new URL('../assets/img/course-preview-340.jpg', import.meta.url).href,
  jpg680: new URL('../assets/img/course-preview-680.jpg', import.meta.url).href,
  jpg1360: new URL('../assets/img/course-preview-1360.jpg', import.meta.url).href,
};

export class ListView {
  constructor(root, { onRetry, onClearFilters } = {}) {
    this.root = root;
    this.onRetry = onRetry;
    this.onClearFilters = onClearFilters;
  }

  renderError(message) {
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
    if (!items.length) {
      this.renderEmpty();
      return;
    }

    this.root.innerHTML = items.map((item) => this.cardTemplate(item)).join('');
  }

  cardTemplate(item) {
    const instructorName = item.instructor?.name ?? 'Codeva Instructor';
    return `
      <li class="course-grid__item">
        <article class="course-card" data-id="${item.id}">
          <picture class="course-card__picture">
            <source type="image/webp" srcset="${previewImages.webp340} 340w, ${previewImages.webp680} 680w, ${previewImages.webp1360} 1360w" sizes="(min-width: 1280px) 344px, (min-width: 768px) calc(50vw - 76px), (min-width: 360px) calc(100vw - 72px), calc(100vw - 64px)">
            <img class="course-card__img" src="${previewImages.jpg680}" srcset="${previewImages.jpg340} 340w, ${previewImages.jpg680} 680w, ${previewImages.jpg1360} 1360w" sizes="(min-width: 1280px) 344px, (min-width: 768px) calc(50vw - 76px), (min-width: 360px) calc(100vw - 72px), calc(100vw - 64px)" width="680" height="360" alt="" loading="lazy">
          </picture>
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