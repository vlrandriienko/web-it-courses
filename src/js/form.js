import { ItemService } from '../services/ItemService.js';
import { FormView } from '../views/FormView.js';

const service = new ItemService();
const formEl = document.querySelector('.enrollment-form');
const courseSelect = document.querySelector('#selected-course');
const summaryTitle = document.querySelector('.selected-course-card__title');
const summaryAuthor = document.querySelector('.selected-course-card__author');
const summaryMeta = document.querySelectorAll('.selected-course-card .course-meta__item');

let coursesMap = new Map();

function updateSummaryCard(course) {
  if (!course) return;
  if (summaryTitle) summaryTitle.textContent = course.title;
  if (summaryAuthor) summaryAuthor.textContent = `by ${course.instructor?.name ?? 'Codeva Instructor'}`;
  if (summaryMeta[0]) summaryMeta[0].innerHTML = `&#9733; ${course.rating}`;
  if (summaryMeta[1]) summaryMeta[1].textContent = `${course.durationWeeks} weeks`;
  if (summaryMeta[2]) {
    summaryMeta[2].textContent = course.level.charAt(0).toUpperCase() + course.level.slice(1);
  }
}

async function initFormPage() {
  const params = new URLSearchParams(window.location.search);
  const queryCourseId = params.get('courseId');

  try {
    const { items } = await service.getList({ limit: 50, sort: 'id', order: 'asc' });
    coursesMap = new Map(items.map((c) => [String(c.id), c]));

    if (courseSelect && items.length) {
      courseSelect.innerHTML = items
        .map((c) => `<option value="${c.id}">${c.title}</option>`)
        .join('');
    }
  } catch {
    /* Якщо сервер вимкнений, залишається базовий варіант зі сторінки */
  }

  new FormView(formEl, { service });

  if (courseSelect && queryCourseId && coursesMap.has(queryCourseId)) {
    courseSelect.value = queryCourseId;
  }

  if (courseSelect) {
    updateSummaryCard(coursesMap.get(courseSelect.value));
    courseSelect.addEventListener('change', (event) => {
      updateSummaryCard(coursesMap.get(event.target.value));
    });
  }
}

initFormPage();