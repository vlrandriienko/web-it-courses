import { ItemService } from '../services/ItemService.js';

const instructorImages = {
  1: new URL('../assets/img/emma-wilson.jpg', import.meta.url).href,
  2: new URL('../assets/img/olivia-brown.jpg', import.meta.url).href,
  3: new URL('../assets/img/daniel-lee.jpg', import.meta.url).href,
  4: new URL('../assets/img/james-carter.jpg', import.meta.url).href,
  5: new URL('../assets/img/sophia-miller.jpg', import.meta.url).href,
  6: new URL('../assets/img/alex-morgan.jpg', import.meta.url).href,
};
const courseIdsBySlug = {
  frontend: '1',
  uiux: '2',
  python: '3',
  backend: '4',
  javascript: '5',
  'advanced-ui': '6',
};
const service = new ItemService();
const detailsContainer = document.querySelector('.course-details');

function renderNotFound(message = 'Course not found') {
  if (!detailsContainer) return;
  detailsContainer.innerHTML = `
    <section class="course-section" role="alert">
      <h1 class="course-hero__title">${message}</h1>
      <p class="course-section__text">The requested course does not exist or the API server is offline.</p>
      <a class="button button--primary" href="list.html">Browse courses</a>
    </section>
  `;
}

function renderStars(rating) {
  const full = Math.round(Number(rating) || 5);
  return '&#9733;'.repeat(full) + '&#9734;'.repeat(Math.max(0, 5 - full));
}

function populateCourse(course) {
  document.title = `${course.title} | Codeva`;

  const categoryEl = document.querySelector('.course-hero__category');
  const titleEl = document.querySelector('#course-title');
  const subtitleEl = document.querySelector('.course-hero__subtitle');
  const metaItems = document.querySelectorAll('.course-meta__item');
  const levelLabelEl = metaItems[2]?.previousElementSibling;
  const aboutSection = document.querySelector('[aria-labelledby="about-title"]');
  const aboutTextEl = document.querySelector('[aria-labelledby="about-title"] .course-section__text');
  const outcomesListEl = document.querySelector('.outcomes-list');
  const instructorNameEl = document.querySelector('.instructor-card__name');
  const instructorImageEl = document.querySelector('.instructor-card__avatar');
  const instructorRoleEl = document.querySelector('.instructor-card__role');
  const instructorBioEl = document.querySelector('.instructor-card__bio');
  const reviewsGridEl = document.querySelector('.reviews-grid');
  const enrollBtn = document.querySelector('.course-cta-card__button');

  if (categoryEl) categoryEl.textContent = course.category.toUpperCase();
  if (titleEl) titleEl.textContent = course.title;
  if (subtitleEl) subtitleEl.textContent = course.subtitle ?? course.description;

  if (metaItems[0]) metaItems[0].innerHTML = `&#9733; ${course.rating}`;
  if (metaItems[1]) metaItems[1].textContent = `${course.durationWeeks} weeks`;
  if (metaItems[2]) {
    metaItems[2].textContent = course.level.charAt(0).toUpperCase() + course.level.slice(1);
    metaItems[2].hidden = false;
    if (levelLabelEl) levelLabelEl.hidden = false;
  }

  if (aboutTextEl && course.description) {
    aboutTextEl.textContent = course.description;
    aboutSection.hidden = false;
  }

  if (outcomesListEl && Array.isArray(course.outcomes) && course.outcomes.length) {
    outcomesListEl.innerHTML = course.outcomes
      .map((item) => `<li class="outcomes-list__item">&#10003; ${item}</li>`)
      .join('');
    outcomesListEl.closest('.course-section').hidden = false;
  }

  if (course.instructor) {
    if (instructorNameEl) instructorNameEl.textContent = course.instructor.name;
    if (instructorRoleEl && course.instructor.role) {
      instructorRoleEl.textContent = course.instructor.role;
      instructorRoleEl.hidden = false;
    }
    if (instructorBioEl && course.instructor.bio) {
      instructorBioEl.textContent = course.instructor.bio;
      instructorBioEl.hidden = false;
    }
    const instructorId = course.instructor.id ?? course.instructorId;
    const instructorImage = instructorImages[instructorId];
    if (instructorImageEl && instructorImage) instructorImageEl.src = instructorImage;
  }

  if (reviewsGridEl && Array.isArray(course.reviews)) {
    reviewsGridEl.innerHTML = course.reviews
      .map(
        (review) => `
        <li class="reviews-grid__item">
          <blockquote class="review-card">
            <p class="review-card__rating">
              <span role="img" aria-label="${review.rating} out of 5 stars">${renderStars(review.rating)}</span>
            </p>
            <p class="review-card__text">&ldquo;${review.text}&rdquo;</p>
            <footer class="review-card__author">&mdash; ${review.author}</footer>
          </blockquote>
        </li>
      `,
      )
      .join('');
    if (course.reviews.length) reviewsGridEl.closest('.course-section').hidden = false;
  }

  if (enrollBtn) {
    enrollBtn.href = `form.html?courseId=${course.id}`;
  }
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get('id');
  const slug = params.get('course');
  const id = rawId || courseIdsBySlug[slug] || '1';

  try {
    const course = await service.getById(id);
    if (course.isFallback && detailsContainer) {
      const notice = document.createElement('p');
      notice.className = 'form-status form-status--error';
      notice.setAttribute('role', 'status');
      notice.textContent = 'The course API is unavailable. Showing saved course information.';
      detailsContainer.prepend(notice);
    }
    populateCourse(course);
  } catch (error) {
    renderNotFound(error.message);
  }
}

init();