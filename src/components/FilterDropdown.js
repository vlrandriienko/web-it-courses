export class FilterDropdown {
  constructor(select) {
    this.select = select;
    this.label = select.labels[0];
    this.root = document.createElement('div');
    this.root.className = 'filters__dropdown';

    if (this.label && !this.label.id) {
      this.label.id = `${select.id}-label`;
    }

    this.trigger = document.createElement('button');
    this.trigger.className = 'filters__dropdown-trigger';
    this.trigger.type = 'button';
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');

    this.value = document.createElement('span');
    this.value.id = `${select.id}-value`;
    this.trigger.append(this.value);

    const labelledBy = [this.label?.id, this.value.id].filter(Boolean).join(' ');
    if (labelledBy) {
      this.trigger.setAttribute('aria-labelledby', labelledBy);
    } else {
      this.trigger.setAttribute('aria-label', select.name || select.id);
    }

    this.listbox = document.createElement('ul');
    this.listbox.className = 'filters__dropdown-options';
    this.listbox.id = `${select.id}-options`;
    this.listbox.setAttribute('role', 'listbox');
    this.listbox.hidden = true;
    if (this.label?.id) {
      this.listbox.setAttribute('aria-labelledby', this.label.id);
    } else {
      this.listbox.setAttribute('aria-label', select.name || select.id);
    }

    this.options = [...select.options].map((option) => {
      const item = document.createElement('li');
      item.className = 'filters__dropdown-option';
      item.setAttribute('role', 'option');
      item.tabIndex = -1;
      item.dataset.value = option.value;
      item.textContent = option.textContent;
      if (option.disabled) {
        item.setAttribute('aria-disabled', 'true');
      }
      this.listbox.append(item);
      return item;
    });

    this.trigger.setAttribute('aria-controls', this.listbox.id);
    this.root.append(this.trigger, this.listbox);
    select.insertAdjacentElement('afterend', this.root);
    select.hidden = true;

    this.trigger.addEventListener('click', () => {
      if (this.listbox.hidden) {
        this.open();
      } else {
        this.close();
      }
    });
    this.trigger.addEventListener('keydown', (event) => this.handleTriggerKeydown(event));
    this.listbox.addEventListener('click', (event) => {
      const option = event.target.closest('[role="option"]');
      if (option && !option.hasAttribute('aria-disabled')) {
        this.choose(option);
      }
    });
    this.listbox.addEventListener('keydown', (event) => this.handleListboxKeydown(event));
    this.root.addEventListener('focusout', (event) => {
      if (!this.root.contains(event.relatedTarget)) {
        this.close();
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (!this.root.contains(event.target)) {
        this.close();
      }
    });
    select.addEventListener('change', () => this.sync());

    this.sync();
  }

  sync() {
    const selected = this.options.find((option) => option.dataset.value === this.select.value);
    if (!selected) return;

    this.value.textContent = selected.textContent;
    this.options.forEach((option) => {
      option.setAttribute('aria-selected', String(option === selected));
    });
  }

  open() {
    this.listbox.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.root.classList.add('filters__dropdown--open');
    const selected = this.options.find((option) => option.dataset.value === this.select.value);
    const activeOption = selected?.hasAttribute('aria-disabled')
      ? this.options.find((option) => !option.hasAttribute('aria-disabled'))
      : selected ?? this.options.find((option) => !option.hasAttribute('aria-disabled'));
    activeOption?.focus();
  }

  close(restoreFocus = false) {
    this.listbox.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.root.classList.remove('filters__dropdown--open');
    if (restoreFocus) this.trigger.focus();
  }

  choose(option) {
    this.select.value = option.dataset.value;
    this.sync();
    this.select.dispatchEvent(new Event('change', { bubbles: true }));
    this.close(true);
  }

  handleTriggerKeydown(event) {
    if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    this.open();
    if (event.key === 'ArrowUp') {
      const availableOptions = this.options.filter(
        (option) => !option.hasAttribute('aria-disabled'),
      );
      availableOptions[availableOptions.length - 1]?.focus();
    }
  }

  handleListboxKeydown(event) {
    const enabledOptions = this.options.filter((option) => !option.hasAttribute('aria-disabled'));
    const currentIndex = enabledOptions.indexOf(event.target);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown') nextIndex = Math.min(currentIndex + 1, enabledOptions.length - 1);
    else if (event.key === 'ArrowUp') nextIndex = Math.max(currentIndex - 1, 0);
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = enabledOptions.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.choose(event.target);
      return;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
      return;
    } else {
      return;
    }

    event.preventDefault();
    enabledOptions[nextIndex]?.focus();
  }
}
