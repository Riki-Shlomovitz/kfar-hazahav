import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SlotJob } from './slot-job';

describe('SlotJob', () => {
  let component: SlotJob;
  let fixture: ComponentFixture<SlotJob>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlotJob],
    }).compileComponents();

    fixture = TestBed.createComponent(SlotJob);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
