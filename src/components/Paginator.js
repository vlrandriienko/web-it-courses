export class Paginator {
  constructor(root, { onChange }) {
    this.root = root;
    this.onChange = onChange;

    this.root?.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-page]');
      if (button && !button.disabled) {
        this.onChange(Number(button.dataset.page));
      }
    });
  }

  render({ page, total, limit }) {
    if (!this.root) return;

    const pages = Math.ceil(total / limit);
    if (pages <= 1) {
      this.root.innerHTML = '';
      return;
    }

    const createButton = (targetPage, label = targetPage, disabled = false) => `
      <button
        class="pagination__btn${targetPage === page ? ' pagination__btn--active' : ''}"
        type="button"
        data-page="${targetPage}"
        ${disabled ? 'disabled' : ''}
        ${targetPage === page ? 'aria-current="page"' : ''}
      >${label}</button>
    `;

    this.root.innerHTML = [
      createButton(page - 1, 'Prev', page === 1),
      ...Array.from({ length: pages }, (_, index) => createButton(index + 1)),
      createButton(page + 1, 'Next', page === pages),
    ].join('');
  }
}