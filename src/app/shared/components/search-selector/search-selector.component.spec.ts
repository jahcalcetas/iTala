import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchSelectorComponent } from './search-selector.component';

describe('SearchSelectorComponent', () => {
  let component: SearchSelectorComponent;
  let fixture: ComponentFixture<SearchSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchSelectorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchSelectorComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters options by label and keywords', () => {
    component.options = [
      { id: 'bdo', label: 'BDO', keywords: 'banco de oro' },
      { id: 'gcash', label: 'GCash', keywords: 'g cash' }
    ];

    component.updateSearch('ORO');

    expect(component.filteredOptions.map(option => option.id))
      .toEqual(['bdo']);
  });

  it('reports selected values and touch state to the form', () => {
    let value = '';
    let touched = false;

    component.registerOnChange(nextValue => value = nextValue);
    component.registerOnTouched(() => touched = true);
    component.selectOption({ id: 'gcash', label: 'GCash' });

    expect(value).toBe('gcash');
    expect(touched).toBe(true);
    expect(component.selectedId).toBe('gcash');
    expect(component.isOpen).toBe(false);
  });

  it('keeps the input disabled when the form control is enabled', () => {
    component.disabled = true;
    component.setDisabledState(false);

    expect(component.isDisabled).toBe(true);

    component.openDropdown();

    expect(component.isOpen).toBe(false);
  });
});
