export class FormView {
  constructor(form, { service, storageKey = 'draft:enrollment' }) {
    this.form = form;
    this.service = service;
    this.storageKey = storageKey;

    if (!this.form) return;

    this.form.setAttribute('novalidate', '');
    this.restoreDraft();

    this.form.addEventListener('input', (event) => {
      this.saveDraft();
      if (event.target.name) {
        this.validateField(event.target);
      }
    });

    this.form.addEventListener('submit', (event) => this.handleSubmit(event));
  }

  fields() {
    return [...this.form.elements].filter((el) => el.name);
  }

  values() {
    return Object.fromEntries(new FormData(this.form).entries());
  }

  saveDraft() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.values()));
    } catch {
      /* localStorage недоступний */
    }
  }

  restoreDraft() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return;
      const draft = JSON.parse(raw);
      this.fields().forEach((el) => {
        if (el.type !== 'hidden' && draft[el.name]) el.value = draft[el.name];
      });
    } catch {
      /* ігноруємо пошкоджені дані */
    }
  }

  showError(field, message) {
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    field.classList.toggle('form-group__input--error', Boolean(message));
    const box = this.form.querySelector(`[data-error-for="${field.name}"]`);
    if (box) box.textContent = message;
  }

  messageFor(field) {
    const v = field.validity;
    if (v.valueMissing) return 'This field is required.';
    if (v.typeMismatch) return 'Please enter a valid email address.';
    if (v.patternMismatch) return 'Please enter a valid full name (letters and spaces only).';
    if (v.tooShort) return `Minimum ${field.minLength} characters required.`;
    if (v.tooLong) return `Maximum ${field.maxLength} characters allowed.`;
    return 'Invalid value.';
  }

  validateField(field) {
    const valid = field.checkValidity();
    this.showError(field, valid ? '' : this.messageFor(field));
    return valid;
  }

  validate() {
    let firstInvalid = null;
    this.fields().forEach((field) => {
      const valid = this.validateField(field);
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    firstInvalid?.focus();
    return !firstInvalid;
  }

  renderSuccess(courseTitle) {
    const container = this.form.closest('.form-container') ?? this.form.parentElement;
    if (!container) return;

    container.innerHTML = `
      <div class="enrollment-success" role="status">
        <h2 class="enrollment-success__title">You’re enrolled!</h2>
        <p class="enrollment-success__course">${courseTitle}</p>
        <a class="button button--primary" href="list.html">Browse courses</a>
      </div>
    `;
  }

  async handleSubmit(event) {
    event.preventDefault();
    if (!this.validate()) return;

    const submitBtn = this.form.querySelector('[type="submit"]');
    const statusBox = document.querySelector('[data-status]');
    const formData = this.values();
    const courseSelect = this.form.querySelector('[name="courseId"]');
    const selectedTitle = courseSelect?.dataset.courseTitle
      ?? courseSelect?.selectedOptions?.[0]?.textContent
      ?? 'Selected course';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enrolling…';
    }
    if (statusBox) {
      statusBox.textContent = '';
      statusBox.classList.remove('form-status--error');
    }

    try {
      await this.service.createEnrollment({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        courseId: Number(formData.courseId) || formData.courseId,
        courseTitle: selectedTitle,
      });

      localStorage.removeItem(this.storageKey);
      this.renderSuccess(selectedTitle);
    } catch (error) {
      if (statusBox) {
        statusBox.textContent = error.message || 'Something went wrong. Please try again.';
        statusBox.classList.add('form-status--error');
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Complete enrollment';
      }
    }
  }
}