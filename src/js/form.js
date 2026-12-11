import { ItemService } from '../services/ItemService.js';
import { FormView } from '../views/FormView.js';

const service = new ItemService();
const formEl = document.querySelector('.enrollment-form');
const courseIdField = document.querySelector('#selected-course');
const summaryTitle = document.querySelector('.selected-course-card__title');
const summaryAuthor = document.querySelector('.selected-course-card__author');
const summaryMeta = document.querySelectorAll('.selected-course-card .course-meta__item');

function updateSummaryCard(course) {
  if (courseIdField) {
    courseIdField.value = String(course.id);
    courseIdField.dataset.courseTitle = course.title;
  }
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
  const courseId = params.get('courseId') || courseIdField?.value || '1';
  const submitButton = formEl?.querySelector('[type="submit"]');
  const statusBox = document.querySelector('[data-status]');

  if (courseIdField) courseIdField.value = courseId;
  if (submitButton) submitButton.disabled = true;
  new FormView(formEl, { service });

  try {
    const course = await service.getById(courseId);
    updateSummaryCard(course);
    if (course.isFallback && statusBox) {
      statusBox.textContent = 'The course API is unavailable. Showing saved course information; enrollment still requires the API.';
    }
    if (submitButton) submitButton.disabled = false;
  } catch (error) {
    if (statusBox) {
      statusBox.textContent = error.message || 'Unable to load course details. Please try again.';
      statusBox.classList.add('form-status--error');
    }
  }
}

initFormPage();