import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldPanel } from './field-panel';

describe('FieldPanel', () => {
  let component: FieldPanel;
  let fixture: ComponentFixture<FieldPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(FieldPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
