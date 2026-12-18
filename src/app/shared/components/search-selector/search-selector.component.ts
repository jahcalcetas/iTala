import {
  Component,
  Input,
  forwardRef
} from '@angular/core';

import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR
} from '@angular/forms';

import { SearchOption } from '../../models/search-option.model';

@Component({
  selector: 'app-search-selector',
  standalone: true,
  imports: [],
  templateUrl: './search-selector.component.html',
  styleUrl: './search-selector.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchSelectorComponent),
      multi: true
    }
  ]
})
export class SearchSelectorComponent
  implements ControlValueAccessor {

  @Input() options: readonly SearchOption[] = [];
  @Input() placeholder = 'Search or select an item';
  @Input() inputId = 'search-selector';

  private inputDisabled = false;
  private controlDisabled = false;

  @Input()
  set disabled(disabled: boolean) {
    this.inputDisabled = disabled;

    if (this.isDisabled) {
      this.closeDropdown();
    }
  }

  get disabled(): boolean {
    return this.inputDisabled;
  }

  selectedId = '';
  search = '';
  isOpen = false;
  activeIndex = -1;

  get isDisabled(): boolean {
    return this.inputDisabled || this.controlDisabled;
  }

  private onChange = (value: string) => {};
  private onTouched = () => {};

  get selectedOption(): SearchOption | undefined {
    return this.options.find(
      option => option.id === this.selectedId
    );
  }

  get displayValue(): string {
    return this.isOpen
      ? this.search
      : this.selectedOption?.label ?? '';
  }

  get filteredOptions(): SearchOption[] {
    const query = this.search.trim().toLowerCase();

    return this.options.filter(option =>
      `${option.label} ${option.keywords ?? ''}`
        .toLowerCase()
        .includes(query)
    );
  }

  openDropdown(): void {
    if (this.isDisabled || this.isOpen) return;

    this.search = '';
    this.activeIndex = -1;
    this.isOpen = true;
  }

  closeDropdown(): void {
    this.isOpen = false;
    this.search = '';
    this.activeIndex = -1;
  }

  toggleDropdown(input: HTMLInputElement): void {
    if (this.isDisabled) return;

    if (this.isOpen) {
      this.closeDropdown();
    } else {
      input.focus();
      this.openDropdown();
    }
  }

  updateSearch(value: string): void {
    if (this.isDisabled) return;

    this.isOpen = true;
    this.search = value;
    this.activeIndex = -1;

    if (this.selectedId) {
      this.selectedId = '';
      this.onChange('');
    }
  }

  selectOption(option: SearchOption): void {
    if (this.isDisabled) return;

    this.selectedId = option.id;
    this.closeDropdown();

    this.onChange(option.id);
    this.onTouched();
  }

  handleBlur(): void {
    this.closeDropdown();
    this.onTouched();
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.isDisabled) return;

    switch (event.key) {

      case 'ArrowDown':
        event.preventDefault();
        this.openDropdown();

        this.activeIndex = Math.min(
          this.activeIndex + 1,
          this.filteredOptions.length - 1
        );
        break;

      case 'ArrowUp':
        event.preventDefault();
        this.openDropdown();

        this.activeIndex = Math.max(
          this.activeIndex - 1,
          0
        );
        break;

      case 'Enter':
        if (this.isOpen) {
          event.preventDefault();

          const option =
            this.filteredOptions[this.activeIndex];

          if (option) {
            this.selectOption(option);
          }
        }
        break;

      case 'Escape':
        if (this.isOpen) {
          event.preventDefault();
          this.closeDropdown();
        }
        break;
    }
  }

  writeValue(value: string | null): void {
    this.selectedId = value ?? '';
    this.closeDropdown();
  }

  registerOnChange(
    fn: (value: string) => void
  ): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.controlDisabled = disabled;

    if (this.isDisabled) {
      this.closeDropdown();
    }
  }
}
