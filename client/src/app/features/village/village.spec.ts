import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Village } from './village';

describe('Village', () => {
  let component: Village;
  let fixture: ComponentFixture<Village>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Village],
    }).compileComponents();

    fixture = TestBed.createComponent(Village);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
